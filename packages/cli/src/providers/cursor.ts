import { BaseProvider } from './base.js';
import type { SpawnArgs } from './base.js';

export class CursorProvider extends BaseProvider {
  readonly id = 'cursor';
  readonly label = 'Cursor';
  readonly binaryName = 'cursor';

  buildArgv({ task, worktreePath }: SpawnArgs): string[] {
    return ['cursor', '--headless', '--task', task, worktreePath];
  }
}
