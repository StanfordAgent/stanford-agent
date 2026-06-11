# Getting Started

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | ≥ 18.0.0 |
| npm | ≥ 9 |
| Git | ≥ 2.38 (for worktree support) |
| An AI provider | at least one API key |

## Install

```bash
npm install -g @stanford-agent/cli
```

Verify:

```bash
sagent --version
# 0.9.4
```

## Start the Daemon

Running `sagent` with no arguments starts the daemon and opens the interactive TUI:

```bash
sagent
```

Or start headlessly (useful in CI or scripts):

```bash
sagent daemon
```

The daemon listens on `ws://127.0.0.1:7171` by default. Change the port with:

```bash
sagent daemon --port 7172
# or persist it:
sagent config daemon.port 7172
```

## Spawn Your First Agent

```bash
sagent run "scaffold a TypeScript Express API with JWT auth"
```

Stanford Agent will:
1. Create a new git worktree (`feat/scaffold-a-typescript-express-api-with-jwt-auth`)
2. Spawn the selected provider (default: Claude Code) inside that worktree
3. Auto-assign a preview URL (`web.<branch>.localhost:<port>`)
4. Print the agent ID for use in `attach`, `stop`, and `logs`

## Monitor Agents

```bash
# List all agents
sagent ls

# Stream output of a specific agent
sagent attach abc123

# Tail historical logs
sagent logs abc123 --follow
```

## Optional: arena.ai Encrypted Relay

The relay lets you reach your local agents from anywhere — your phone, a remote machine, or the Stanford Agent web dashboard at [stanfordagent.cloud](https://stanfordagent.cloud).

1. Get your relay token at [stanfordagent.cloud](https://stanfordagent.cloud)
2. Configure:

```bash
sagent config relay.enabled true
sagent config relay.token YOUR_TOKEN_HERE
```

3. Restart the daemon — it will print your public relay endpoint:

```
✓ arena.ai relay connected · endpoint: https://abc123.relay.arena.ai
```

All traffic is **end-to-end encrypted**. arena.ai infrastructure sees only ciphertext.

## Voice Control

Stanford Agent supports fully local voice control via [whisper.cpp](https://github.com/ggerganov/whisper.cpp) and [Piper TTS](https://github.com/rhasspy/piper). See [voice-control.md](voice-control.md) for setup instructions.

```bash
sagent voice
```

## Next Steps

- [CLI Reference](cli-reference.md) — full command documentation
- [Providers](providers/) — per-provider setup guides
- [Voice Control](voice-control.md) — local STT/TTS setup
