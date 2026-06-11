import chalk from 'chalk';
import { getDaemonClient } from '../daemon/client.js';

export async function logsCommand(
  id: string,
  options: { follow?: boolean; lines?: string },
): Promise<void> {
  const client = await getDaemonClient();
  const tailLines = parseInt(options.lines ?? '80', 10);

  const tail = await client.getLogs(id, { tail: tailLines });
  if (tail === null) {
    console.error(chalk.red(`No log found for agent "${id}"`));
    process.exit(1);
  }

  process.stdout.write(tail);

  if (options.follow) {
    process.stdout.write(chalk.dim(`\n[following — Ctrl+C to quit]\n`));
    const stream = await client.attachStream(id);
    stream?.on('data', (c: Buffer) => process.stdout.write(c));
    stream?.on('close', () => process.exit(0));
  }
}
