import { Router, Request, Response } from 'express';
import { GenerateRequest, GenerateResponse, TestCase, AppSettings } from '../types';
import { generateWithProvider } from '../providers';
import { buildTestCasePrompt } from '../prompts/testCasePrompt';
import { saveSession } from './history';
import fs from 'fs';
import path from 'path';

export const generateRouter = Router();

const SETTINGS_FILE = path.join(__dirname, '..', '..', 'data', 'settings.json');

function loadProviderConfig(providerName: string) {
  if (fs.existsSync(SETTINGS_FILE)) {
    const settings: AppSettings = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8'));
    return settings.providers.find(p => p.name === providerName);
  }
  return undefined;
}

function generateId(): string {
  // Simple unique ID generator
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

function parseTestCases(rawOutput: string): TestCase[] {
  try {
    // Try to extract JSON array from the response
    const jsonMatch = rawOutput.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (Array.isArray(parsed)) {
        return parsed.map((tc: any, index: number) => ({
          id: tc.id || `TC-${String(index + 1).padStart(3, '0')}`,
          summary: tc.summary || '',
          preconditions: tc.preconditions || 'None',
          steps: tc.steps || '',
          expectedResult: tc.expectedResult || tc.expected_result || '',
          type: tc.type === 'Non-Functional' ? 'Non-Functional' : 'Functional',
          priority: ['High', 'Medium', 'Low'].includes(tc.priority) ? tc.priority : 'Medium',
        }));
      }
    }
  } catch (e) {
    // If JSON parsing fails, return raw output as a single test case
  }

  return [{
    id: 'TC-001',
    summary: 'Raw LLM Output (could not parse structured format)',
    preconditions: 'N/A',
    steps: rawOutput,
    expectedResult: 'Review manually',
    type: 'Functional',
    priority: 'Medium',
  }];
}

generateRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { requirement, provider, testType }: GenerateRequest = req.body;

    if (!requirement || !provider) {
      res.status(400).json({ error: 'requirement and provider are required' });
      return;
    }

    // Load provider config from saved settings
    const providerConfig = loadProviderConfig(provider);
    if (!providerConfig) {
      res.status(400).json({ error: `Provider "${provider}" not configured. Please set it up in Settings.` });
      return;
    }

    // Build the prompt
    const prompt = buildTestCasePrompt(requirement, testType || 'both');

    // Generate using the selected provider
    const rawOutput = await generateWithProvider(provider, prompt, providerConfig);

    // Parse the output into structured test cases
    const testCases = parseTestCases(rawOutput);

    const sessionId = generateId();
    const response: GenerateResponse = {
      sessionId,
      requirement,
      provider,
      testCases,
      rawOutput,
      createdAt: new Date().toISOString(),
    };

    // Save to history
    saveSession(response);

    res.json(response);
  } catch (error: any) {
    console.error('Generate error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate test cases' });
  }
});
