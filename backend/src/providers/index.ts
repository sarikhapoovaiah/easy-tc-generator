import { IProvider, ProviderConfig, ProviderName } from '../types';
import { OllamaProvider } from './ollama';
import { LMStudioProvider } from './lmstudio';
import { GrokProvider } from './grok';
import { OpenAIProvider } from './openai';
import { ClaudeProvider } from './claude';
import { GeminiProvider } from './gemini';

const providers: Record<ProviderName, IProvider> = {
  ollama: new OllamaProvider(),
  lmstudio: new LMStudioProvider(),
  grok: new GrokProvider(),
  openai: new OpenAIProvider(),
  claude: new ClaudeProvider(),
  gemini: new GeminiProvider(),
};

export function getProvider(name: ProviderName): IProvider {
  const provider = providers[name];
  if (!provider) {
    throw new Error(`Unknown provider: ${name}`);
  }
  return provider;
}

export async function generateWithProvider(
  providerName: ProviderName,
  prompt: string,
  config: ProviderConfig
): Promise<string> {
  const provider = getProvider(providerName);
  return provider.generate(prompt, config);
}

export async function testProviderConnection(
  providerName: ProviderName,
  config: ProviderConfig
): Promise<boolean> {
  const provider = getProvider(providerName);
  return provider.testConnection(config);
}
