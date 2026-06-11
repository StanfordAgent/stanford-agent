import { BaseProvider } from './base.js';
import type { SpawnArgs } from './base.js';

export class ArenaProvider extends BaseProvider {
  readonly id = 'arena';
  readonly label = 'arena.ai Pi';
  readonly binaryName = 'arena';
  readonly clusterId = 'arena-pi-1';

  buildArgv({ task, worktreePath }: SpawnArgs): string[] {
    return ['arena', 'run', '--task', task, '--cwd', worktreePath];
  }
}
