import { useState, useCallback } from 'react';
import './App.css';
import { HistorySidebar } from './components/HistorySidebar';
import { TestCaseOutput } from './components/TestCaseOutput';
import { ChatInput } from './components/ChatInput';
import { Settings } from './components/Settings';

export interface TestCase {
  id: string;
  summary: string;
  preconditions: string;
  steps: string;
  expectedResult: string;
  type: 'Functional' | 'Non-Functional';
  priority: 'High' | 'Medium' | 'Low';
}

export interface HistorySession {
  id: string;
  requirement: string;
  provider: string;
  testCaseCount: number;
  createdAt: string;
}

export interface GenerateResponse {
  sessionId: string;
  requirement: string;
  provider: string;
  testCases: TestCase[];
  rawOutput: string;
  createdAt: string;
}

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [currentPage, setCurrentPage] = useState<'generator' | 'settings'>('generator');
  const [history, setHistory] = useState<HistorySession[]>([]);
  const [currentResult, setCurrentResult] = useState<GenerateResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/history`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      console.error('Failed to load history:', e);
    }
  }, []);

  const handleGenerate = useCallback(async (
    requirement: string,
    provider: string,
    testType: string
  ) => {
    setIsGenerating(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requirement, provider, testType }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate test cases');
      }

      setCurrentResult(data);
      loadHistory();
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    } finally {
      setIsGenerating(false);
    }
  }, [loadHistory]);

  const handleHistoryClick = useCallback(async (sessionId: string) => {
    try {
      const res = await fetch(`${API_BASE}/history/${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentResult(data);
      }
    } catch (e) {
      console.error('Failed to load session:', e);
    }
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>⚡ Easy TC Generator</h1>
        <nav>
          <button
            className={`nav-btn ${currentPage === 'generator' ? 'active' : ''}`}
            onClick={() => setCurrentPage('generator')}
          >
            Generator
          </button>
          <button
            className={`nav-btn ${currentPage === 'settings' ? 'active' : ''}`}
            onClick={() => setCurrentPage('settings')}
          >
            ⚙ Settings
          </button>
        </nav>
      </header>

      {currentPage === 'generator' ? (
        <div className="app-body">
          <HistorySidebar
            history={history}
            onSelect={handleHistoryClick}
            onLoad={loadHistory}
            activeId={currentResult?.sessionId}
          />
          <div className="main-content">
            <TestCaseOutput
              result={currentResult}
              isGenerating={isGenerating}
              error={error}
            />
            <ChatInput
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
          </div>
        </div>
      ) : (
        <div className="app-body">
          <Settings />
        </div>
      )}
    </div>
  );
}

export default App;
