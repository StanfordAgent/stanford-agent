import chalk from 'chalk';
import { getDaemonClient } from '../daemon/client.js';
import type { Agent } from '../types.js';

const STATUS_ICON: Record<string, string> = {
  running: chalk.green('●'),
  paused:  chalk.yellow('⏸'),
  stopped: chalk.dim('○'),
  error:   chalk.red('✖'),
};

export async function lsCommand(options: { json?: boolean }): Promise<void> {
  const client = await getDaemonClient();
  const agents: Agent[] = await client.listAgents();

  if (options.json) {
    console.log(JSON.stringify(agents, null, 2));
    return;
  }

  if (agents.length === 0) {
    console.log(chalk.dim('No agents running. Start one with: sagent run "<task>"'));
    return;
  }

  const idW = 8;
  const branchW = 26;
  const statusW = 10;
  const providerW = 12;

  const header = [
    'ID'.padEnd(idW),
    'BRANCH'.padEnd(branchW),
    'STATUS'.padEnd(statusW),
    'PROVIDER'.padEnd(providerW),
    'UPTIME',
  ].join('  ');

  console.log(chalk.dim(header));
  console.log(chalk.dim('─'.repeat(header.length)));

  for (const a of agents) {
    const icon = STATUS_ICON[a.status] ?? chalk.dim('?');
    const uptime = formatUptime(a.startedAt);

    const row = [
      chalk.cyan(a.id.padEnd(idW)),
      a.branch.slice(0, branchW).padEnd(branchW),
      (icon + ' ' + a.status).padEnd(statusW + 2),
      chalk.hex('#FF6B35')(a.provider.padEnd(providerW)),
      chalk.dim(uptime),
    ].join('  ');

    console.log(row);
  }

  console.log();
  console.log(chalk.dim(`${agents.length} agent${agents.length !== 1 ? 's' : ''} total`));
}

function formatUptime(startedAt: number): string {
  const secs = Math.floor((Date.now() - startedAt) / 1000);
  if (secs < 60) return `${secs}s`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m`;
  return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`;
}
