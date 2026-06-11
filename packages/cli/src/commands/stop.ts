import chalk from 'chalk';
import ora from 'ora';
import { getDaemonClient } from '../daemon/client.js';

export async function stopCommand(id: string, options: { force?: boolean }): Promise<void> {
  const client = await getDaemonClient();
  const spinner = ora({ text: `Stopping agent ${chalk.cyan(id)}…`, color: 'yellow' }).start();

  try {
    await client.stopAgent(id, { force: options.force ?? false });
    spinner.succeed(chalk.green(`Agent ${chalk.cyan(id)} stopped.`));
  } catch (err) {
    spinner.fail(chalk.red((err as Error).message));
    process.exit(1);
  }
}
