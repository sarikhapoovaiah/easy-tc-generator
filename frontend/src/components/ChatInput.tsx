import { useState, useRef, useEffect } from 'react';

interface Props {
  onGenerate: (requirement: string, provider: string, testType: string) => void;
  isGenerating: boolean;
}

const PROVIDERS = [
  { value: 'ollama', label: 'Ollama (Local)' },
  { value: 'lmstudio', label: 'LM Studio (Local)' },
  { value: 'grok', label: 'Grok' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'claude', label: 'Claude' },
  { value: 'gemini', label: 'Gemini' },
];

export function ChatInput({ onGenerate, isGenerating }: Props) {
  const [requirement, setRequirement] = useState('');
  const [provider, setProvider] = useState('ollama');
  const [testType, setTestType] = useState('both');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px';
    }
  }, [requirement]);

  function handleSubmit() {
    if (!requirement.trim() || isGenerating) return;
    onGenerate(requirement.trim(), provider, testType);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="chat-input-area">
      <div className="chat-input-controls">
        <select
          className="provider-select"
          value={provider}
          onChange={e => setProvider(e.target.value)}
        >
          {PROVIDERS.map(p => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        <select
          className="test-type-select"
          value={testType}
          onChange={e => setTestType(e.target.value)}
        >
          <option value="both">Both (Functional + Non-Functional)</option>
          <option value="functional">Functional Only</option>
          <option value="non-functional">Non-Functional Only</option>
        </select>
      </div>
      <div className="chat-input-wrapper">
        <textarea
          ref={textareaRef}
          className="chat-textarea"
          value={requirement}
          onChange={e => setRequirement(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste your Jira requirement here... (Enter to send, Shift+Enter for new line)"
          disabled={isGenerating}
        />
        <button
          className="send-btn"
          onClick={handleSubmit}
          disabled={!requirement.trim() || isGenerating}
        >
          {isGenerating ? '⏳ Generating...' : '🚀 Generate'}
        </button>
      </div>
    </div>
  );
}
