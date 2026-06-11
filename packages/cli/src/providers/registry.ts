import { ClaudeProvider } from './claude.js';
import { CodexProvider } from './codex.js';
import { OpenCodeProvider } from './opencode.js';
import { CursorProvider } from './cursor.js';
import { ArenaProvider } from './arena.js';
import type { Provider } from './base.js';

const REGISTRY: Record<string, () => Provider> = {
  claude:    () => new ClaudeProvider(),
  codex:     () => new CodexProvider(),
  opencode:  () => new OpenCodeProvider(),
  cursor:    () => new CursorProvider(),
  arena:     () => new ArenaProvider(),
  // aliases
  'claude-code': () => new ClaudeProvider(),
  'openai':      () => new CodexProvider(),
  'arena.ai':    () => new ArenaProvider(),
};

export function resolveProvider(name: string): Provider {
  const factory = REGISTRY[name.toLowerCase()];
  if (!factory) {
    const available = Object.keys(REGISTRY).join(', ');
    throw new Error(`Unknown provider "${name}". Available: ${available}`);
  }
  return factory();
}

export function listProviders(): string[] {
  return [...new Set(Object.keys(REGISTRY))];
}
