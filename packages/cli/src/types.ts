export type AgentStatus = 'running' | 'paused' | 'stopped' | 'error';

export interface Agent {
  id: string;
  task: string;
  provider: string;
  branch: string;
  worktreePath: string;
  port: number;
  status: AgentStatus;
  startedAt: number;
}

export interface SpawnOptions {
  id: string;
  task: string;
  provider: string;
  branch: string;
  worktreePath: string;
  port: number;
}

export interface RunOptions {
  provider?: string;
  branch?: string;
  worktree?: boolean;
  env?: string;
}

export interface DaemonOptions {
  port?: string;
  relay?: boolean;
}

export interface VoiceOptions {
  stt?: string;
  tts?: string;
  cloud?: boolean;
}
