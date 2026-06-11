# CLI Reference

All commands are available via `sagent` (or the alias `stanford-agent`).

## `sagent` / `sagent daemon`

Start the Stanford Agent daemon.

```
sagent [daemon] [options]
```

| Option | Default | Description |
|---|---|---|
| `--port <n>` | `7171` | WebSocket port for local connections |
| `--no-relay` | — | Disable arena.ai relay for this session |

---

## `sagent run <task>`

Spawn a new agent with the given task description.

```
sagent run <task> [options]
```

| Option | Default | Description |
|---|---|---|
| `-p, --provider <name>` | `claude` | Provider: `claude`, `codex`, `opencode`, `cursor`, `arena` |
| `-b, --branch <name>` | auto | Git branch / worktree name |
| `--no-worktree` | — | Run in current working tree |
| `--env <file>` | — | Load additional env vars from a `.env` file |

**Example:**

```bash
sagent run "add pagination to the users endpoint" --provider codex --branch fix/users-pagination
```

---

## `sagent ls`

List all running and paused agents.

```
sagent ls [--json]
```

| Option | Description |
|---|---|
| `--json` | Output as JSON array |

---

## `sagent attach <id>`

Stream the live output of a running agent. Press **Ctrl+D** to detach.

```
sagent attach <id> [--raw]
```

| Option | Description |
|---|---|
| `--raw` | Stream raw bytes without color formatting |

---

## `sagent stop <id>`

Gracefully stop an agent (SIGTERM → wait 5 s → SIGKILL).

```
sagent stop <id> [-f]
```

| Option | Description |
|---|---|
| `-f, --force` | Send SIGKILL immediately |

---

## `sagent logs <id>`

Print the stored log buffer for an agent.

```
sagent logs <id> [options]
```

| Option | Default | Description |
|---|---|---|
| `-f, --follow` | — | Follow log output in real time |
| `-n, --lines <n>` | `80` | Number of tail lines |

---

## `sagent voice`

Start local voice control.

```
sagent voice [options]
```

| Option | Default | Description |
|---|---|---|
| `--stt <engine>` | `whisper.cpp` | STT engine: `whisper.cpp`, `faster-whisper` |
| `--tts <engine>` | `piper` | TTS engine: `piper`, `coqui` |
| `--cloud` | false | Use cloud STT/TTS (OpenAI Whisper + TTS API) |

---

## `sagent config [key] [value]`

Read or write persistent configuration.

```bash
sagent config              # print all config
sagent config relay.token  # print one value
sagent config relay.enabled true  # set a value
sagent config --reset relay.enabled  # reset to default
```

### Config keys

| Key | Default | Description |
|---|---|---|
| `daemon.port` | `7171` | Daemon WebSocket port |
| `relay.enabled` | `false` | Enable arena.ai relay |
| `relay.token` | — | Your arena.ai relay token |
| `voice.stt` | `whisper.cpp` | Default STT engine |
| `voice.tts` | `piper` | Default TTS engine |
| `voice.cloud` | `false` | Use cloud voice by default |
| `log.level` | `info` | Log verbosity: `debug`, `info`, `warn`, `error` |

Config is stored at `~/.config/stanford-agent/config.json`.

---

## Environment Variables

| Variable | Description |
|---|---|
| `SAGENT_PORT` | Override daemon port (same as `--port`) |
| `SAGENT_DEBUG` | Set to `1` for verbose debug output |
| `SAGENT_NO_COLOR` | Disable color output |
