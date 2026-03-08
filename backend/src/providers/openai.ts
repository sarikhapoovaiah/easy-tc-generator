import { IProvider, ProviderConfig, ProviderName } from '../types';

export class OpenAIProvider implements IProvider {
  name: ProviderName = 'openai';

  async generate(prompt: string, config: ProviderConfig): Promise<string> {
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error('OpenAI API key is required');

    const model = config.model || 'gpt-4';

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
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
      throw new Error(`OpenAI error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { choices: Array<{ message: { content: string } }> };
    return data.choices[0]?.message?.content || '';
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    try {
      const apiKey = config.apiKey;
      if (!apiKey) return false;

      const response = await fetch('https://api.openai.com/v1/models', {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
