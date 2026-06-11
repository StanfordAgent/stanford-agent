import { EventEmitter } from 'node:events';

export interface VoiceControllerOptions {
  sttEngine: string;
  ttsEngine: string;
  useCloud: boolean;
}

/**
 * VoiceController wraps a local STT engine (whisper.cpp or faster-whisper)
 * and a local TTS engine (Piper or Coqui).
 *
 * Both run as child processes. Audio capture uses the PortAudio binding
 * via node-portaudio (installed separately — see docs/voice-control.md).
 */
export class VoiceController extends EventEmitter {
  private options: VoiceControllerOptions;
  private listening = false;

  constructor(options: VoiceControllerOptions) {
    super();
    this.options = options;
  }

  async init(): Promise<void> {
    // Verify the required binaries are on PATH
    await this.checkBinary(this.options.sttEngine === 'whisper.cpp' ? 'whisper' : 'faster-whisper');
    await this.checkBinary(this.options.ttsEngine === 'piper' ? 'piper' : 'coqui-tts');
  }

  async listen(onTranscript: (text: string) => Promise<void>): Promise<void> {
    this.listening = true;

    // In a real implementation this would open a PortAudio stream,
    // pipe PCM chunks to the STT process, and call onTranscript for
    // each utterance detected after a silence window.
    while (this.listening) {
      await new Promise((r) => setTimeout(r, 100));
    }
  }

  async speak(text: string): Promise<void> {
    // Pipe text to TTS engine and play the resulting audio via PortAudio.
    // Stub: no-op.
  }

  destroy(): void {
    this.listening = false;
  }

  private async checkBinary(name: string): Promise<void> {
    const { execa } = await import('execa');
    try {
      await execa('which', [name]);
    } catch {
      throw new Error(
        `Binary "${name}" not found on PATH.\n` +
        `See docs/voice-control.md for installation instructions.`,
      );
    }
  }
}
