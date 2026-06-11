import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import chalk from 'chalk';

const CONFIG_DIR  = join(homedir(), '.config', 'stanford-agent');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

export interface SAgentConfig {
  daemon?: { port?: number };
  relay?:  { enabled?: boolean; token?: string };
  voice?:  { stt?: string; tts?: string; cloud?: boolean };
  log?:    { level?: 'debug' | 'info' | 'warn' | 'error' };
}

const DEFAULTS: SAgentConfig = {
  daemon: { port: 7171 },
  relay:  { enabled: false },
  voice:  { stt: 'whisper.cpp', tts: 'piper', cloud: false },
  log:    { level: 'info' },
};

export async function loadConfig(): Promise<SAgentConfig> {
  if (!existsSync(CONFIG_FILE)) return { ...DEFAULTS };
  try {
    const raw = readFileSync(CONFIG_FILE, 'utf8');
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

export async function setConfig(dotPath: string, value: unknown): Promise<void> {
  const cfg = await loadConfig();
  setNestedValue(cfg, dotPath, value);
  writeConfig(cfg);
}

export async function resetConfig(dotPath: string): Promise<void> {
  const cfg = await loadConfig();
  const defaultValue = getNestedValue(DEFAULTS as Record<string, unknown>, dotPath);
  setNestedValue(cfg, dotPath, defaultValue);
  writeConfig(cfg);
}

export function printConfig(cfg: SAgentConfig): void {
  function print(obj: Record<string, unknown>, prefix = ''): void {
    for (const [k, v] of Object.entries(obj)) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        print(v as Record<string, unknown>, key);
      } else {
        console.log(`${chalk.dim(key)} = ${chalk.cyan(JSON.stringify(v))}`);
      }
    }
  }
  print(cfg as Record<string, unknown>);
}

function writeConfig(cfg: SAgentConfig): void {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
}

function setNestedValue(obj: Record<string, unknown>, dotPath: string, value: unknown): void {
  const keys = dotPath.split('.');
  let cur: Record<string, unknown> = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (!cur[keys[i]] || typeof cur[keys[i]] !== 'object') cur[keys[i]] = {};
    cur = cur[keys[i]] as Record<string, unknown>;
  }
  cur[keys[keys.length - 1]] = value;
}

function getNestedValue(obj: Record<string, unknown>, dotPath: string): unknown {
  return dotPath.split('.').reduce<unknown>((cur, k) => {
    if (cur && typeof cur === 'object') return (cur as Record<string, unknown>)[k];
    return undefined;
  }, obj);
}
