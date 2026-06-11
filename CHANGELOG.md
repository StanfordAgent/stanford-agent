# Changelog

All notable changes to Stanford Agent are documented here.

---

## [0.9.4] — 2026-06-08

### Added
- `sagent voice` command: fully local STT/TTS via whisper.cpp + Piper (#112)
- `sagent logs <id> --follow` for real-time log streaming (#108)
- arena.ai relay reconnection logic with exponential back-off (#105)
- `--no-worktree` flag on `sagent run` to skip git worktree creation (#101)

### Fixed
- Daemon WebSocket server would occasionally drop the first `spawn` message on Windows (#110)
- Port reservation race condition when running many agents simultaneously (#107)
- `sagent ls --json` would omit `startedAt` field (#103)

### Changed
- Config file moved from `~/.sagent.json` to `~/.config/stanford-agent/config.json`  
  Old path is still read as a fallback during this release cycle.
- `sagent attach` now colors ✓ lines green and ✖ lines red by default

---

## [0.9.3] — 2026-05-21

### Added
- OpenCode provider support (`sagent run --provider opencode`) (#97)
- arena.ai Pi provider (`sagent run --provider arena`) (#94)
- `SAGENT_DEBUG=1` env var for verbose daemon logging (#91)

### Fixed
- Worktree paths with spaces were not properly quoted when passed to providers (#95)
- Claude Code provider failed when `ANTHROPIC_API_KEY` was unset but `~/.claude` config existed (#89)

---

## [0.9.2] — 2026-05-03

### Added
- GitHub Copilot provider (requires `gh copilot` extension ≥ 1.3) (#84)
- Branch slug auto-generation from task string (#80)
- `sagent config --list` to print all current values (#77)

### Fixed
- Daemon failed to bind on systems where port 7171 was already in use — now auto-increments (#82)
- `sagent stop --force` sent SIGTERM instead of SIGKILL (#79)

---

## [0.9.1] — 2026-04-14

### Added
- Cursor provider support (#71)
- Preview URL auto-generation (`web.<branch>.localhost:<port>`) (#68)

### Changed
- Binary renamed from `stanford-agent` to `sagent` (old name still works as alias) (#65)

---

## [0.9.0] — 2026-04-01

### Initial public research preview

- Daemon + CLI foundation
- Claude Code and OpenAI Codex providers
- `run`, `ls`, `attach`, `stop` commands
- arena.ai E2E encrypted relay (optional)
- Git worktree integration
