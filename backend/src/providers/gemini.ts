import { IProvider, ProviderConfig, ProviderName } from '../types';

export class GeminiProvider implements IProvider {
  name: ProviderName = 'gemini';

  async generate(prompt: string, config: ProviderConfig): Promise<string> {
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error('Gemini API key is required');

    const model = config.model || 'gemini-pro';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text: string }> } }> };
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    try {
      const apiKey = config.apiKey;
      if (!apiKey) return false;

      const model = config.model || 'gemini-pro';
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}?key=${apiKey}`
      );
      return response.ok;
    } catch {
      return false;
    }
  }
}
