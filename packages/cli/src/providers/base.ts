export interface SpawnArgs {
  task: string;
  worktreePath: string;
  env?: Record<string, string>;
}

export interface Provider {
  /** Unique provider identifier (e.g. "claude", "codex") */
  readonly id: string;
  /** Human-readable label */
  readonly label: string;
  /** Cluster / node identifier shown in CLI output */
  readonly clusterId: string;
  /** Minimum required CLI binary name */
  readonly binaryName: string;
  /** Build the argv array for spawning the agent process */
  buildArgv(args: SpawnArgs): string[];
}

export abstract class BaseProvider implements Provider {
  abstract readonly id: string;
  abstract readonly label: string;
  abstract readonly binaryName: string;
  readonly clusterId = 'arena-cluster-1';

  abstract buildArgv(args: SpawnArgs): string[];
}
