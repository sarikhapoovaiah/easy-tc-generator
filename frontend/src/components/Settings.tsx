import { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:3001/api';

interface ProviderConfig {
  name: string;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  enabled: boolean;
}

interface AppSettings {
  providers: ProviderConfig[];
  activeProvider: string;
}

const PROVIDER_LABELS: Record<string, string> = {
  ollama: '🟢 Ollama (Local)',
  lmstudio: '🔵 LM Studio (Local)',
  grok: '🟠 Grok (xAI)',
  openai: '🟣 OpenAI',
  claude: '🔴 Claude (Anthropic)',
  gemini: '🟡 Gemini (Google)',
};

// Which fields each provider needs
const PROVIDER_FIELDS: Record<string, { needsUrl: boolean; needsKey: boolean; urlDefault?: string }> = {
  ollama: { needsUrl: true, needsKey: false, urlDefault: 'http://localhost:11434' },
  lmstudio: { needsUrl: true, needsKey: false, urlDefault: 'http://localhost:1234' },
  grok: { needsUrl: false, needsKey: true },
  openai: { needsUrl: false, needsKey: true },
  claude: { needsUrl: false, needsKey: true },
  gemini: { needsUrl: false, needsKey: true },
};

export function Settings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [testingProvider, setTestingProvider] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const res = await fetch(`${API_BASE}/settings`);
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (e) {
      console.error('Failed to load settings:', e);
    }
  }

  async function handleSave() {
    if (!settings) return;
    try {
      const res = await fetch(`${API_BASE}/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        alert('Settings saved successfully!');
        setStatus({ type: 'success', message: 'Settings saved successfully!' });
      } else {
        throw new Error('Failed to save settings to backend');
      }
    } catch (e: any) {
      alert(`Save Failed!\n\nReason: ${e.message || 'Failed to save settings'}`);
      setStatus({ type: 'error', message: e.message || 'Failed to save settings' });
    }
    setTimeout(() => setStatus(null), 3000);
  }

  async function handleTestConnection(providerConfig: ProviderConfig) {
    setTestingProvider(providerConfig.name);
    try {
      const res = await fetch(`${API_BASE}/test-connection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providerConfig),
      });
      const data = await res.json();
      
      if (data.success) {
        alert(`Test Connection Successful!\n\n${data.message || 'Connected successfully.'}`);
      } else {
        alert(`Test Connection Failed!\n\nReason: ${data.message || 'Connection failed. Please check your settings.'}`);
      }

      setStatus({
        type: data.success ? 'success' : 'error',
        message: data.message || (data.success ? 'Connected!' : 'Connection failed'),
      });
    } catch (e: any) {
      alert(`Test Connection Failed!\n\nReason: ${e.message}`);
      setStatus({ type: 'error', message: `Connection test failed: ${e.message}` });
    }
    setTestingProvider(null);
    setTimeout(() => setStatus(null), 4000);
  }

  function updateProvider(name: string, field: string, value: any) {
    if (!settings) return;
    setSettings({
      ...settings,
      providers: settings.providers.map(p =>
        p.name === name ? { ...p, [field]: value } : p
      ),
    });
  }

  if (!settings) {
    return (
      <div className="settings-page">
        <div className="generating-indicator">
          <span className="loading-spinner"></span>
          Loading settings...
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <h2>⚙ LLM Provider Settings</h2>

      {settings.providers.map(provider => {
        const fields = PROVIDER_FIELDS[provider.name] || { needsUrl: false, needsKey: true };

        return (
          <div key={provider.name} className="provider-card">
            <div className="provider-card-header">
              <h3>{PROVIDER_LABELS[provider.name] || provider.name}</h3>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={provider.enabled}
                  onChange={e => updateProvider(provider.name, 'enabled', e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            {fields.needsUrl && (
              <div className="form-group">
                <label>Base URL</label>
                <input
                  className="form-input"
                  type="text"
                  value={provider.baseUrl || ''}
                  onChange={e => updateProvider(provider.name, 'baseUrl', e.target.value)}
                  placeholder={fields.urlDefault || 'http://localhost:...'}
                />
              </div>
            )}

            {fields.needsKey && (
              <div className="form-group">
                <label>API Key</label>
                <input
                  className="form-input"
                  type="password"
                  value={provider.apiKey || ''}
                  onChange={e => updateProvider(provider.name, 'apiKey', e.target.value)}
                  placeholder="Enter your API key..."
                />
              </div>
            )}

            <div className="form-group">
              <label>Model</label>
              <input
                className="form-input"
                type="text"
                value={provider.model || ''}
                onChange={e => updateProvider(provider.name, 'model', e.target.value)}
                placeholder="e.g. llama3, gpt-4, claude-3-sonnet..."
              />
            </div>

            <button
              className="btn btn-secondary"
              onClick={() => handleTestConnection(provider)}
              disabled={testingProvider === provider.name}
              style={{ marginTop: '8px' }}
            >
              {testingProvider === provider.name ? (
                <><span className="loading-spinner"></span> Testing...</>
              ) : (
                '🔌 Test Connection'
              )}
            </button>
          </div>
        );
      })}

      <div className="settings-actions">
        <button className="btn btn-primary" onClick={handleSave}>
          💾 Save Settings
        </button>
      </div>

      {status && (
        <div className={`status-msg ${status.type}`}>
          {status.message}
        </div>
      )}
    </div>
  );
}
