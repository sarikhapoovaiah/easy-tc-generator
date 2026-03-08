import { IProvider, ProviderConfig, ProviderName } from '../types';

export class LMStudioProvider implements IProvider {
  name: ProviderName = 'lmstudio';

  async generate(prompt: string, config: ProviderConfig): Promise<string> {
    const baseUrl = config.baseUrl || 'http://localhost:1234';
    const model = config.model || 'default';

    // LM Studio exposes an OpenAI-compatible API
    const response = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`LM Studio error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { choices: Array<{ message: { content: string } }> };
    return data.choices[0]?.message?.content || '';
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    try {
      const baseUrl = config.baseUrl || 'http://localhost:1234';
      const response = await fetch(`${baseUrl}/v1/models`);
      return response.ok;
    } catch {
      return false;
    }
  }
}
