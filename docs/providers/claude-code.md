# Claude Code Provider

## Prerequisites

- Claude Code CLI installed: `npm install -g @anthropic-ai/claude-code`
- `ANTHROPIC_API_KEY` environment variable set, **or** `~/.claude` config directory present

## Usage

```bash
sagent run "build a GraphQL API" --provider claude
```

## Notes

Stanford Agent spawns Claude Code with `--dangerously-skip-permissions` so it can operate without interactive prompts. Review the Claude Code documentation to understand the implications.
