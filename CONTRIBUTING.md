# Contributing to Stanford Agent

Thank you for your interest in contributing!

## Development Setup

```bash
git clone https://github.com/StanfordAgent/stanford-agent.git
cd stanford-agent
npm install
npm run build        # compile TypeScript
npm run dev          # watch mode
```

**Requirements:** Node.js ≥ 18, Git ≥ 2.38.

## Project Structure

```
packages/
  cli/
    src/
      commands/    # one file per CLI subcommand
      daemon/      # local WebSocket server + relay client
      providers/   # one file per agent provider
      utils/       # shared helpers (config, worktree, crypto, port)
      voice/       # local STT/TTS integration
    bin/           # executable entry point
```

## Making Changes

1. Fork the repo and create a branch: `feat/<description>` or `fix/<description>`
2. Make your changes — keep commits small and focused
3. Run `npm run build` and `npm test` before pushing
4. Open a pull request against `main`

## Code Style

- TypeScript strict mode — no `any`
- ESLint is enforced in CI
- Keep functions small; prefer composition

## Adding a New Provider

1. Create `packages/cli/src/providers/<name>.ts` extending `BaseProvider`
2. Register it in `packages/cli/src/providers/registry.ts`
3. Add an entry to the providers table in `README.md`
4. Add docs at `docs/providers/<name>.md`

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add Cody provider
fix: worktree path quoting on Windows
docs: add voice control setup guide
chore: bump dependencies
```

## License

By contributing, you agree your contributions will be licensed under the MIT License.
