import chalk from 'chalk';
import { getDaemonClient } from '../daemon/client.js';

export async function attachCommand(id: string, options: { raw?: boolean }): Promise<void> {
  const client = await getDaemonClient();
  const stream = await client.attachStream(id);

  if (!stream) {
    console.error(chalk.red(`No agent with ID "${id}"`));
    process.exit(1);
  }

  process.stdout.write(chalk.dim(`Attached to agent ${chalk.cyan(id)}. Press Ctrl+D to detach.\n\n`));

  stream.on('data', (chunk: Buffer | string) => {
    if (options.raw) {
      process.stdout.write(chunk);
    } else {
      const text = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      process.stdout.write(colorizeOutput(text));
    }
  });

  stream.on('close', () => {
    process.stdout.write(chalk.dim('\n[agent stream closed]\n'));
    process.exit(0);
  });

  stream.on('error', (err: Error) => {
    console.error(chalk.red(err.message));
    process.exit(1);
  });

  // Detach on Ctrl+D (EOF on stdin)
  process.stdin.resume();
  process.stdin.once('end', () => {
    stream.destroy();
    console.log(chalk.dim('\nDetached.'));
    process.exit(0);
  });
}

function colorizeOutput(text: string): string {
  return text
    .replace(/(✓[^\n]*)/g, chalk.green('$1'))
    .replace(/(✖[^\n]*)/g, chalk.red('$1'))
    .replace(/(⚠[^\n]*)/g, chalk.yellow('$1'))
    .replace(/(\d+ms|\d+s)/g, chalk.cyan('$1'));
}
