import { BaseProvider } from './base.js';
import type { SpawnArgs } from './base.js';

export class CodexProvider extends BaseProvider {
  readonly id = 'codex';
  readonly label = 'OpenAI Codex';
  readonly binaryName = 'codex';

  buildArgv({ task }: SpawnArgs): string[] {
    return ['codex', '--full-auto', task];
  }
}
