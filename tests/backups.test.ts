import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BACKUPS, RESTORE, backupById, backupHref } from '../src/data/backups.ts';

test('backup manifest: unique ids, keys under backups/<device>/<file>, known restore steps, real hashes', () => {
  assert.equal(new Set(BACKUPS.map((b) => b.id)).size, BACKUPS.length, 'ids unique');
  assert.equal(new Set(BACKUPS.map((b) => b.key)).size, BACKUPS.length, 'keys unique');
  for (const b of BACKUPS) {
    assert.match(b.id, /^[a-z0-9-]+$/, b.id);
    assert.equal(b.key, `backups/${b.device}/${b.file}`, b.id);
    assert.match(b.file, /^[\w .()+-]+$/, b.id);
    assert.ok(b.restore in RESTORE, `${b.id}: restore ${b.restore}`);
    assert.match(b.date, /^\d{4}-\d{2}-\d{2}$/, b.id);
    assert.match(b.sha256, /^[0-9a-f]{64}$/, b.id);
    assert.ok(b.bytes > 0 && b.what.length > 10, b.id);
    assert.equal(backupById(b.id), b);
    assert.equal(backupHref(b), `/api/backups/${b.id}`);
  }
});

test('backups on the site: the MC8 restore point, current plan, RC-505 template and Kernom presets', () => {
  const ids = new Set(BACKUPS.map((b) => b.id));
  for (const id of ['mc8-all-banks-20261108', 'mc8-plan-v10', 'rc505-template-done-full', 'rc505-memory001a', 'rc505-memory001b', 'kernom-rig-plan-presets'])
    assert.ok(ids.has(id), id);
  for (const b of BACKUPS.filter((x) => x.restore === 'mc8-plan' || x.restore === 'mc8-all-banks'))
    assert.match(RESTORE[b.restore].warning ?? '', /controller settings/, `${b.id} warns about controller settings`);
});
