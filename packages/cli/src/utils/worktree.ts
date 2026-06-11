import { execa } from 'execa';
import { resolve, join } from 'node:path';
import { homedir } from 'node:os';
import { mkdirSync, existsSync } from 'node:fs';

const WORKTREES_BASE = join(homedir(), '.stanford-agent', 'worktrees');

/**
 * Create a new git worktree for the given branch.
 * If the branch already exists the worktree is reused.
 */
export async function createWorktree(branch: string): Promise<string> {
  const root = await getRepoRoot();
  mkdirSync(WORKTREES_BASE, { recursive: true });

  const dest = resolve(WORKTREES_BASE, branch.replace(/\//g, '__'));

  if (existsSync(dest)) {
    return dest;
  }

  try {
    // Try to create worktree with a new branch
    await execa('git', ['worktree', 'add', '-b', branch, dest], { cwd: root });
  } catch {
    // Branch might already exist — add without -b
    await execa('git', ['worktree', 'add', dest, branch], { cwd: root });
  }

  return dest;
}

export async function removeWorktree(branch: string): Promise<void> {
  const root = await getRepoRoot();
  const dest = resolve(WORKTREES_BASE, branch.replace(/\//g, '__'));
  await execa('git', ['worktree', 'remove', '--force', dest], { cwd: root });
}

async function getRepoRoot(): Promise<string> {
  const { stdout } = await execa('git', ['rev-parse', '--show-toplevel']);
  return stdout.trim();
}

/**
 * Convert an arbitrary task string into a valid git branch slug.
 * e.g. "build REST API for student data" → "feat/build-rest-api-for-student-data"
 */
export function slugifyBranch(task: string): string {
  const slug = task
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 50);
  return `feat/${slug}`;
}
