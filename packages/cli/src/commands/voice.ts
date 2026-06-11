import chalk from 'chalk';
import ora from 'ora';
import { loadConfig } from '../utils/config.js';
import { getDaemonClient } from '../daemon/client.js';
import type { VoiceOptions } from '../types.js';

export async function voiceCommand(options: VoiceOptions): Promise<void> {
  const cfg = await loadConfig();
  const sttEngine = options.stt ?? cfg.voice?.stt ?? 'whisper.cpp';
  const ttsEngine = options.tts ?? cfg.voice?.tts ?? 'piper';
  const useCloud  = options.cloud ?? cfg.voice?.cloud ?? false;

  console.log();
  console.log(chalk.hex('#FF6B35').bold('  Stanford Agent') + chalk.dim(' — Voice Control'));
  console.log(chalk.dim(`  STT: ${sttEngine}${useCloud ? ' (cloud)' : ' (local)'}  ·  TTS: ${ttsEngine}${useCloud ? ' (cloud)' : ' (local)'}`));
  console.log();

  const spinner = ora({ text: 'Loading voice models…', color: 'yellow' }).start();

  try {
    const { VoiceController } = await import('../voice/controller.js');
    const client = await getDaemonClient();

    const voice = new VoiceController({ sttEngine, ttsEngine, useCloud });
    await voice.init();

    spinner.succeed(chalk.green('Voice models ready'));
    console.log(chalk.dim('\n  Speak a command. Say "stop" to exit voice mode.\n'));

    await voice.listen(async (transcript: string) => {
      if (/^stop$/i.test(transcript.trim())) {
        console.log(chalk.dim('\n  Exiting voice mode…'));
        voice.destroy();
        process.exit(0);
      }

      console.log(chalk.dim('▸ ') + chalk.italic(transcript));
      const agents = await client.listAgents();

      if (agents.length === 0) {
        const reply = 'No agents are running. Use sagent run to start one.';
        console.log(chalk.hex('#FF6B35')('ARIA: ') + reply);
        await voice.speak(reply);
        return;
      }

      // Route voice instruction to the most recently active agent
      const target = agents[0];
      await client.sendInstruction(target.id, transcript);
      const ack = `Sent to agent ${target.id}.`;
      console.log(chalk.hex('#FF6B35')('ARIA: ') + ack);
      await voice.speak(ack);
    });
  } catch (err) {
    spinner.fail(chalk.red((err as Error).message));
    console.log(chalk.dim('\n  Install whisper.cpp: https://github.com/ggerganov/whisper.cpp'));
    process.exit(1);
  }
}
