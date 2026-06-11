import { BaseProvider } from './base.js';
import type { SpawnArgs } from './base.js';

export class OpenCodeProvider extends BaseProvider {
  readonly id = 'opencode';
  readonly label = 'OpenCode';
  readonly binaryName = 'opencode';

  buildArgv({ task, worktreePath }: SpawnArgs): string[] {
    return ['opencode', '--cwd', worktreePath, '--task', task];
  }
}
