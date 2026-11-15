/**
 * Minimal wrangler D1 runner for the lesson scripts. Calls wrangler's own JS
 * entry with node (no shell), so SQL never goes through PowerShell quoting.
 * Remote by default; --local targets the local dev database.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const DB = 'dustandstars';
const require = createRequire(import.meta.url);
const wranglerBin = join(dirname(require.resolve('wrangler/package.json')), 'bin', 'wrangler.js');

export function wrangler(args: string[]): string {
  const r = spawnSync(process.execPath, [wranglerBin, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`wrangler ${args.slice(0, 3).join(' ')} failed:\n${r.stderr || r.stdout}`);
  return r.stdout;
}

export function d1(local: boolean) {
  const where = local ? '--local' : '--remote';
  return {
    async query(sql: string): Promise<Record<string, unknown>[]> {
      const out = wrangler(['d1', 'execute', DB, where, '--json', '--command', sql]);
      const start = out.indexOf('[');
      const parsed = JSON.parse(out.slice(start)) as { results: Record<string, unknown>[] }[];
      return parsed.flatMap((p) => p.results ?? []);
    },
    async exec(sql: string): Promise<void> {
      const dir = mkdtempSync(join(tmpdir(), 'rig-lessons-'));
      const file = join(dir, 'import.sql');
      try {
        writeFileSync(file, sql + '\n');
        wrangler(['d1', 'execute', DB, where, '--file', file, '--yes']);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
  };
}
