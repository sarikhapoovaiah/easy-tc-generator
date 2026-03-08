import { Router, Request, Response } from 'express';
import { AppSettings, ProviderConfig, ProviderName } from '../types';
import fs from 'fs';
import path from 'path';

export const settingsRouter = Router();

const SETTINGS_FILE = path.join(__dirname, '..', '..', 'data', 'settings.json');

function getDefaultSettings(): AppSettings {
  return {
    activeProvider: 'ollama',
    providers: [
      { name: 'ollama', baseUrl: 'http://localhost:11434', model: 'llama3', enabled: true },
      { name: 'lmstudio', baseUrl: 'http://localhost:1234', model: '', enabled: false },
      { name: 'grok', apiKey: '', model: 'grok-1', enabled: false },
      { name: 'openai', apiKey: '', model: 'gpt-4', enabled: false },
      { name: 'claude', apiKey: '', model: 'claude-3-sonnet-20240229', enabled: false },
      { name: 'gemini', apiKey: '', model: 'gemini-pro', enabled: false },
    ],
  };
}

function ensureDataDir() {
  const dataDir = path.dirname(SETTINGS_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function loadSettings(): AppSettings {
  ensureDataDir();
  if (fs.existsSync(SETTINGS_FILE)) {
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf-8');
    return JSON.parse(raw);
  }
  return getDefaultSettings();
}

function saveSettings(settings: AppSettings) {
  ensureDataDir();
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf-8');
}

// GET /api/settings
settingsRouter.get('/', (_req: Request, res: Response) => {
  try {
    const settings = loadSettings();
    res.json(settings);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/settings
settingsRouter.post('/', (req: Request, res: Response) => {
  try {
    const settings: AppSettings = req.body;
    saveSettings(settings);
    res.json({ message: 'Settings saved successfully', settings });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
