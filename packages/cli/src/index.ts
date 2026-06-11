#!/usr/bin/env node

import { program } from 'commander';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { runCommand } from './commands/run.js';
import { lsCommand } from './commands/ls.js';
import { attachCommand } from './commands/attach.js';
import { stopCommand } from './commands/stop.js';
import { logsCommand } from './commands/logs.js';
import { configCommand } from './commands/config.js';
import { daemonCommand } from './commands/daemon.js';
import { voiceCommand } from './commands/voice.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pkg = JSON.parse(
  readFileSync(resolve(__dirname, '../../package.json'), 'utf8')
);

program
  .name('sagent')
  .description('Stanford Agent — research-grade AI agent orchestration')
  .version(pkg.version, '-v, --version');

// Start daemon + open TUI (default when no subcommand)
program
  .command('daemon', { isDefault: false })
  .description('start the Stanford Agent daemon (headless)')
  .option('--port <number>', 'daemon WebSocket port', '7171')
  .option('--no-relay', 'disable arena.ai encrypted relay')
  .action(daemonCommand);

// When invoked with no args, start daemon + TUI
program.action(() => {
  daemonCommand({ port: '7171', relay: true });
});

program
  .command('run <task>')
  .description('spawn a new agent with the given task description')
  .option('-p, --provider <name>', 'AI provider to use (claude, codex, opencode, cursor, arena)', 'claude')
  .option('-b, --branch <name>', 'git branch / worktree name (auto-generated if omitted)')
  .option('--no-worktree', 'run in the current working tree instead of a new worktree')
  .option('--env <file>', 'load environment from a .env file')
  .action(runCommand);

program
  .command('ls')
  .alias('list')
  .description('list all running and paused agents')
  .option('--json', 'output as JSON')
  .action(lsCommand);

program
  .command('attach <id>')
  .description('stream the output of a running agent')
  .option('--raw', 'stream raw bytes without ink formatting')
  .action(attachCommand);

program
  .command('stop <id>')
  .description('gracefully stop an agent')
  .option('-f, --force', 'SIGKILL immediately')
  .action(stopCommand);

program
  .command('logs <id>')
  .description('print the stored log for an agent')
  .option('-f, --follow', 'follow output in real time')
  .option('-n, --lines <number>', 'number of tail lines', '80')
  .action(logsCommand);

program
  .command('voice')
  .description('start local voice control (STT → agent → TTS)')
  .option('--stt <engine>', 'speech-to-text engine (whisper.cpp, faster-whisper)', 'whisper.cpp')
  .option('--tts <engine>', 'text-to-speech engine (piper, coqui)', 'piper')
  .option('--cloud', 'use cloud STT/TTS for higher accuracy (OpenAI Whisper + TTS)')
  .action(voiceCommand);

program
  .command('config [key] [value]')
  .description('get or set configuration values')
  .option('--list', 'print all config values')
  .option('--reset', 'reset a key to its default')
  .action(configCommand);

program.parseAsync(process.argv).catch((err: Error) => {
  console.error(err.message);
  process.exit(1);
});
