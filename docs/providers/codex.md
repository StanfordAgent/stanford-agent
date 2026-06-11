# OpenAI Codex Provider

## Prerequisites

- Codex CLI installed: `npm install -g @openai/codex`
- `OPENAI_API_KEY` environment variable set

## Usage

```bash
sagent run "migrate the database schema" --provider codex
```

## Notes

Codex is invoked with `--full-auto`. See the [Codex documentation](https://openai.com/codex) for details.
