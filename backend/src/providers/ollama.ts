import { IProvider, ProviderConfig, ProviderName } from '../types';

export class OllamaProvider implements IProvider {
  name: ProviderName = 'ollama';

  async generate(prompt: string, config: ProviderConfig): Promise<string> {
    const baseUrl = config.baseUrl || 'http://localhost:11434';
    const model = config.model || 'llama3';

    const response = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      let errorDetail = response.statusText;
      try {
        const errorData = await response.json() as { error?: string };
        if (errorData.error) {
          errorDetail = errorData.error;
        }
      } catch (e) {
        // Ignore JSON parse errors if the response body isn't JSON
      }
      throw new Error(`Ollama error: ${response.status} - ${errorDetail}`);
    }

    const data = await response.json() as { response: string };
    return data.response;
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    try {
      const baseUrl = config.baseUrl || 'http://localhost:11434';
      const response = await fetch(`${baseUrl}/api/tags`);
      return response.ok;
    } catch {
      return false;
    }
  }
}
