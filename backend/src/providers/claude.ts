import { IProvider, ProviderConfig, ProviderName } from '../types';

export class ClaudeProvider implements IProvider {
  name: ProviderName = 'claude';

  async generate(prompt: string, config: ProviderConfig): Promise<string> {
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error('Claude API key is required');

    const model = config.model || 'claude-3-sonnet-20240229';

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Claude error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { content?: Array<{ type: string; text: string }> };
    // Anthropic returns content as an array of blocks
    const textBlocks = data.content?.filter((b) => b.type === 'text') || [];
    return textBlocks.map((b) => b.text).join('') || '';
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    try {
      const apiKey = config.apiKey;
      if (!apiKey) return false;

      // Send a minimal request to verify the API key works
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: config.model || 'claude-3-sonnet-20240229',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Hi' }],
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
