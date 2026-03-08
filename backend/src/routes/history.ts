import { Router, Request, Response } from 'express';
import { HistorySession, GenerateResponse } from '../types';
import fs from 'fs';
import path from 'path';

export const historyRouter = Router();

const HISTORY_DIR = path.join(__dirname, '..', '..', 'data', 'history');

function ensureHistoryDir() {
  if (!fs.existsSync(HISTORY_DIR)) {
    fs.mkdirSync(HISTORY_DIR, { recursive: true });
  }
}

// GET /api/history — list all sessions
historyRouter.get('/', (_req: Request, res: Response) => {
  try {
    ensureHistoryDir();
    const files = fs.readdirSync(HISTORY_DIR).filter(f => f.endsWith('.json'));
    const sessions: HistorySession[] = files.map(f => {
      const raw = fs.readFileSync(path.join(HISTORY_DIR, f), 'utf-8');
      const data: GenerateResponse = JSON.parse(raw);
      return {
        id: data.sessionId,
        requirement: data.requirement.substring(0, 100),
        provider: data.provider,
        testCaseCount: data.testCases.length,
        createdAt: data.createdAt,
      };
    });
    sessions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(sessions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/history/:id — get a specific session
historyRouter.get('/:id', (req: Request, res: Response) => {
  try {
    ensureHistoryDir();
    const filePath = path.join(HISTORY_DIR, `${req.params.id}.json`);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    res.json(JSON.parse(raw));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export function saveSession(session: GenerateResponse) {
  ensureHistoryDir();
  const filePath = path.join(HISTORY_DIR, `${session.sessionId}.json`);
  fs.writeFileSync(filePath, JSON.stringify(session, null, 2), 'utf-8');
}
