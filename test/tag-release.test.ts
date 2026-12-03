/**
 * @jest-environment node
 */
/// <reference types="node" />
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPO_ROOT = join(__dirname, '..');
const BOT = 'github-actions[bot]';

interface TagRepo {
  dir: string;
  work: string;
  origin: string;
  git: (cwd: string, ...args: string[]) => string;
  tagRelease: (...args: string[]) => SpawnSyncReturns<string>;
  commit: (subject: string) => void;
  remoteTag: (tag: string) => string;
}

/**
 * A temporary bare `origin` and a clone `work` on `main`, with package.json at
 * `version` and the tag script committed and pushed. Git reads an empty global
 * config and no system config, so the host git config is never used or changed.
 */
function makeRepo(version: string): TagRepo {
  const dir = mkdtempSync(join(tmpdir(), 'cufflink-tag-release-'));
  const globalConfig = join(dir, 'gitconfig');
  writeFileSync(globalConfig, '');
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    GIT_CONFIG_GLOBAL: globalConfig,
    GIT_CONFIG_NOSYSTEM: '1',
  };
  for (const name of [
    'GIT_AUTHOR_NAME',
    'GIT_AUTHOR_EMAIL',
    'GIT_COMMITTER_NAME',
    'GIT_COMMITTER_EMAIL',
    'GIT_DIR',
    'GIT_WORK_TREE',
  ]) {
    delete env[name];
  }
  // The test's own commits name a test author; the script's tag must not inherit it.
  const authorEnv: NodeJS.ProcessEnv = {
    ...env,
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test@example.com',
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: 'test@example.com',
  };
  const origin = join(dir, 'origin.git');
  const work = join(dir, 'work');

  const git = (cwd: string, ...args: string[]): string => {
    const result = spawnSync('git', args, { cwd, env: authorEnv, encoding: 'utf8' });
    if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr}`);
    return result.stdout.trim();
  };

  git(dir, 'init', '-q', '--bare', '-b', 'main', origin);
  git(dir, 'init', '-q', '-b', 'main', work);
  mkdirSync(join(work, 'scripts'));
  copyFileSync(
    join(REPO_ROOT, 'scripts', 'tag-release.sh'),
    join(work, 'scripts', 'tag-release.sh'),
  );
  writeFileSync(
    join(work, 'package.json'),
    `${JSON.stringify({ name: 'demo', version }, null, 2)}\n`,
  );
  git(work, 'add', '.');
  git(work, 'commit', '-q', '-m', 'feat: first');
  git(work, 'remote', 'add', 'origin', origin);
  git(work, 'push', '-q', 'origin', 'main');

  return {
    dir,
    work,
    origin,
    git,
    tagRelease: (...args) =>
      spawnSync('bash', ['scripts/tag-release.sh', ...args], { cwd: work, env, encoding: 'utf8' }),
    commit: (subject) => {
      writeFileSync(join(work, 'change.txt'), `${subject}\n`);
      git(work, 'add', 'change.txt');
      git(work, 'commit', '-q', '-m', subject);
    },
    remoteTag: (tag) => {
      const result = spawnSync(
        'git',
        ['rev-parse', '-q', '--verify', `refs/tags/${tag}^{commit}`],
        { cwd: origin, env, encoding: 'utf8' },
      );
      return result.status === 0 ? result.stdout.trim() : '';
    },
  };
}

describe('scripts/tag-release.sh', () => {
  const repos: TagRepo[] = [];
  const repo = (version = '1.4.0'): TagRepo => {
    const made = makeRepo(version);
    repos.push(made);
    return made;
  };

  afterAll(() => {
    for (const made of repos) rmSync(made.dir, { recursive: true, force: true });
  });

  it('tags the package.json version on the first run, as the bot, and pushes only the tag', () => {
    const r = repo();
    const head = r.git(r.work, 'rev-parse', 'HEAD');

    const result = r.tagRelease();

    expect(result.status).toBe(0);
    expect(result.stdout).toBe('1.4.0\n');
    expect(r.git(r.work, 'cat-file', '-t', 'v1.4.0')).toBe('tag');
    expect(r.git(r.work, 'tag', '-l', '--format=%(taggername)|%(contents:subject)', 'v1.4.0')).toBe(
      `${BOT}|v1.4.0`,
    );
    expect(r.remoteTag('v1.4.0')).toBe(head);
    expect(r.git(r.origin, 'rev-parse', 'main')).toBe(head);
    // The bot identity is passed per command; the clone's own config stays without a user.
    expect(
      spawnSync('git', ['config', '--local', '--get-regexp', '^user\\.'], {
        cwd: r.work,
        encoding: 'utf8',
      }).stdout,
    ).toBe('');
  });

  it('bumps the patch past every taken tag and never commits', () => {
    const r = repo();
    expect(r.tagRelease().stdout).toBe('1.4.0\n');
    r.commit('feat: second');
    expect(r.tagRelease().stdout).toBe('1.4.1\n');
    r.commit('fix: third');
    const head = r.git(r.work, 'rev-parse', 'HEAD');

    const result = r.tagRelease();

    expect(result.stdout).toBe('1.4.2\n');
    expect(r.git(r.work, 'rev-parse', 'HEAD')).toBe(head);
    expect(r.git(r.work, 'log', '-1', '--pretty=%s')).toBe('fix: third');
    expect(r.remoteTag('v1.4.2')).toBe(head);
  });

  it('releases a raised package.json version when its tag is free', () => {
    const r = repo();
    expect(r.tagRelease().stdout).toBe('1.4.0\n');
    writeFileSync(
      join(r.work, 'package.json'),
      `${JSON.stringify({ name: 'demo', version: '1.5.0' }, null, 2)}\n`,
    );
    r.git(r.work, 'commit', '-q', '-am', 'chore(release): v1.5.0');

    expect(r.tagRelease().stdout).toBe('1.5.0\n');
  });

  it('skips a HEAD that already has a v tag', () => {
    const r = repo();
    expect(r.tagRelease().stdout).toBe('1.4.0\n');

    const result = r.tagRelease();

    expect(result.status).toBe(0);
    expect(result.stdout).toBe('');
    expect(result.stderr).toMatch(/skip: HEAD is already tagged v1\.4\.0/);
    expect(r.git(r.work, 'tag', '--list')).toBe('v1.4.0');
  });

  it('skips over a tag that is taken only on origin', () => {
    const r = repo();
    r.git(r.work, 'checkout', '-q', '-b', 'side');
    r.commit('feat: side');
    const side = r.git(r.work, 'rev-parse', 'HEAD');
    r.git(r.work, 'tag', '-a', 'v1.4.0', '-m', 'v1.4.0');
    r.git(r.work, 'push', '-q', 'origin', 'v1.4.0');
    r.git(r.work, 'checkout', '-q', 'main');
    r.git(r.work, 'branch', '-q', '-D', 'side');
    r.git(r.work, 'tag', '-d', 'v1.4.0');

    const result = r.tagRelease();

    expect(result.stdout).toBe('1.4.1\n');
    expect(result.stderr).toMatch(/tag v1\.4\.0 is taken/);
    expect(r.remoteTag('v1.4.0')).toBe(side);
  });

  it('keeps the tag local with --no-push', () => {
    const r = repo();

    const result = r.tagRelease('--no-push');

    expect(result.stdout).toBe('1.4.0\n');
    expect(r.git(r.work, 'tag', '--list')).toBe('v1.4.0');
    expect(r.remoteTag('v1.4.0')).toBe('');
  });

  it('refuses an unknown argument and a version that is not X.Y.Z', () => {
    const bad = repo('1.4');
    const unknown = repo().tagRelease('--push');
    const notSemver = bad.tagRelease();

    expect(unknown.status).toBe(2);
    expect(unknown.stderr).toMatch(/usage: scripts\/tag-release\.sh \[--no-push\]/);
    expect(notSemver.status).toBe(1);
    expect(notSemver.stderr).toMatch(/package\.json version is not X\.Y\.Z: 1\.4/);
    expect(bad.git(bad.work, 'tag', '--list')).toBe('');
  });
});
