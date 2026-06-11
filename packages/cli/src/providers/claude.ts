import { BaseProvider } from './base.js';
import type { SpawnArgs } from './base.js';

export class ClaudeProvider extends BaseProvider {
  readonly id = 'claude';
  readonly label = 'Claude Code';
  readonly binaryName = 'claude';

  buildArgv({ task, worktreePath }: SpawnArgs): string[] {
    return ['claude', '--dangerously-skip-permissions', task];
  }
}
