import chalk from 'chalk';
import ora from 'ora';
import { startDaemon } from '../daemon/server.js';
import { startRelayClient } from '../daemon/relay.js';
import { loadConfig } from '../utils/config.js';
import type { DaemonOptions } from '../types.js';

export async function daemonCommand(options: DaemonOptions): Promise<void> {
  const cfg = await loadConfig();
  const port = parseInt(options.port ?? cfg.daemon?.port ?? '7171', 10);
  const relayEnabled = options.relay !== false && (cfg.relay?.enabled ?? false);

  console.log();
  console.log(
    chalk.hex('#FF6B35').bold('  Stanford Agent') +
    chalk.dim(' v' + process.env.npm_package_version),
  );
  console.log(chalk.dim('  Backed by arena.ai · stanfordagent.cloud'));
  console.log();

  const spinner = ora({ text: 'Starting daemon…', color: 'yellow' }).start();

  try {
    const server = await startDaemon({ port });
    spinner.succeed(chalk.green(`Daemon listening on ws://localhost:${port}`));

    if (relayEnabled && cfg.relay?.token) {
      const relaySpinner = ora({ text: 'Connecting to arena.ai relay…', color: 'yellow' }).start();
      try {
        const relay = await startRelayClient({ token: cfg.relay.token, daemonPort: port });
        relaySpinner.succeed(
          chalk.green('arena.ai relay connected') +
          chalk.dim(` · endpoint: ${relay.publicEndpoint}`),
        );
      } catch (err) {
        relaySpinner.warn(chalk.yellow('Relay unavailable — running local only'));
      }
    } else if (!relayEnabled) {
      console.log(chalk.dim('  Relay disabled. Enable with: sagent config relay.enabled true'));
    }

    console.log();
    console.log(chalk.dim('  Press Ctrl+C to stop'));

    // Block until SIGINT
    await new Promise<void>((resolve) => {
      process.on('SIGINT', () => {
        console.log(chalk.dim('\n  Shutting down…'));
        server.close();
        resolve();
      });
    });
  } catch (err) {
    spinner.fail(chalk.red((err as Error).message));
    process.exit(1);
  }
}
