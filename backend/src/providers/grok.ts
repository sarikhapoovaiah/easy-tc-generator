import { IProvider, ProviderConfig, ProviderName } from '../types';

export class GrokProvider implements IProvider {
  name: ProviderName = 'grok';

  async generate(prompt: string, config: ProviderConfig): Promise<string> {
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error('Grok API key is required');

    const model = config.model || 'grok-1';

    // Grok uses an OpenAI-compatible API via xAI
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`Grok error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { choices: Array<{ message: { content: string } }> };
    return data.choices[0]?.message?.content || '';
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    try {
      const apiKey = config.apiKey;
      if (!apiKey) return false;

      const response = await fetch('https://api.x.ai/v1/models', {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
