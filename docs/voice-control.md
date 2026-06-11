# Voice Control

Stanford Agent supports fully local voice control — no audio is sent to external servers by default.

## Requirements

### Speech-to-Text: whisper.cpp (recommended)

```bash
# macOS (Homebrew)
brew install whisper-cpp

# Linux
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp && make
# Then add the directory to your PATH or copy `whisper` to /usr/local/bin

# Download a model (base.en is fastest)
./models/download-ggml-model.sh base.en
```

### Text-to-Speech: Piper (recommended)

```bash
# macOS
brew install piper

# Linux (pre-built binary)
curl -LO https://github.com/rhasspy/piper/releases/latest/download/piper_linux_x86_64.tar.gz
tar xf piper_linux_x86_64.tar.gz
sudo mv piper /usr/local/bin/

# Download a voice model
piper --download-dir ~/.local/share/piper-voices en_US-lessac-medium
```

## Start Voice Mode

```bash
sagent voice
```

Stanford Agent will open a microphone stream, transcribe your speech, and route the instruction to the most recently active agent. Say **"stop"** to exit voice mode.

## Cloud Voice (Optional)

For higher transcription accuracy, you can use OpenAI's Whisper API and TTS:

```bash
sagent config voice.cloud true
# Requires OPENAI_API_KEY in your environment
```

## Selecting a Specific Agent

By default, instructions are routed to the most recently spawned agent. To direct voice to a specific agent:

```bash
sagent voice   # then say:
# "send to agent abc123: refactor the auth module to use refresh tokens"
```

## Supported Languages

whisper.cpp supports 99 languages. Set the STT model language:

```bash
sagent config voice.stt.model base        # multilingual
sagent config voice.stt.model base.en     # English only (faster)
```
