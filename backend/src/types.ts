// Shared types for Easy TC Generator

export interface ProviderConfig {
  name: ProviderName;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  enabled: boolean;
}

export type ProviderName = 'ollama' | 'lmstudio' | 'grok' | 'openai' | 'claude' | 'gemini';

export interface GenerateRequest {
  requirement: string;
  provider: ProviderName;
  testType: 'functional' | 'non-functional' | 'both';
}

export interface TestCase {
  id: string;
  summary: string;
  preconditions: string;
  steps: string;
  expectedResult: string;
  type: 'Functional' | 'Non-Functional';
  priority: 'High' | 'Medium' | 'Low';
}

export interface GenerateResponse {
  sessionId: string;
  requirement: string;
  provider: ProviderName;
  testCases: TestCase[];
  rawOutput: string;
  createdAt: string;
}

export interface HistorySession {
  id: string;
  requirement: string;
  provider: ProviderName;
  testCaseCount: number;
  createdAt: string;
}

export interface AppSettings {
  providers: ProviderConfig[];
  activeProvider: ProviderName;
}

export interface IProvider {
  name: ProviderName;
  generate(prompt: string, config: ProviderConfig): Promise<string>;
  testConnection(config: ProviderConfig): Promise<boolean>;
}
