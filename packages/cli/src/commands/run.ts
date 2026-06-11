import chalk from 'chalk';
import ora from 'ora';
import { nanoid } from 'nanoid';
import { resolve } from 'node:path';
import { getDaemonClient } from '../daemon/client.js';
import { resolveProvider } from '../providers/registry.js';
import { createWorktree, slugifyBranch } from '../utils/worktree.js';
import { reservePort } from '../utils/port.js';
import type { RunOptions } from '../types.js';

export async function runCommand(task: string, options: RunOptions): Promise<void> {
  const client = await getDaemonClient();
  const provider = resolveProvider(options.provider ?? 'claude');

  const branch = options.branch ?? slugifyBranch(task);
  const id = nanoid(6);
  const port = await reservePort();
  const previewUrl = `web.${branch.replace(/\//g, '-')}.localhost:${port}`;

  const spinner = ora({ text: chalk.dim('Connecting to daemon…'), color: 'yellow' }).start();

  try {
    const worktreePath = options.worktree !== false
      ? await createWorktree(branch)
      : resolve(process.cwd());

    spinner.text = `${chalk.hex('#FF6B35')('🤖')} Spawning agent on ${provider.clusterId}…`;

    const agent = await client.spawn({
      id,
      task,
      provider: provider.id,
      branch,
      worktreePath,
      port,
    });

    spinner.stop();

    console.log(chalk.hex('#FF6B35')('🤖') + `  Spawning agent on ${chalk.bold(provider.clusterId)}…`);
    console.log(chalk.hex('#FF8C5A')('📦') + `  Worktree: ${chalk.cyan(branch)}`);
    console.log(chalk.hex('#FF8C5A')('🔗') + `  Preview: ${chalk.underline.cyan(previewUrl)}`);
    console.log();
    console.log(chalk.dim(`Agent ID: ${agent.id} · provider: ${provider.id}`));
    console.log(chalk.dim(`Run ${chalk.white(`sagent attach ${agent.id}`)} to stream its output.`));
  } catch (err) {
    spinner.fail(chalk.red((err as Error).message));
    process.exit(1);
  }
}
