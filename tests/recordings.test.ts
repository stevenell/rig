import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RECORDING_MAX_BYTES, audioMime, checkUpload, extFor, fmtBytes, fmtDuration, isRecordingId, newRecordingId } from '../src/lib/recordings.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');

test('recording ids: 16 hex characters, chosen by the browser so a retry is the same take', () => {
  const ids = new Set(Array.from({ length: 200 }, newRecordingId));
  assert.equal(ids.size, 200);
  for (const id of ids) assert.ok(isRecordingId(id), id);
  for (const bad of ['', 'abc', '0123456789abcdeg', '0123456789ABCDEF', '0123456789abcdef0', '../../etc/passwd', 'recordings/x.webm', null, 5]) assert.ok(!isRecordingId(bad), String(bad));
});

test('audioMime: what the phone and the PC really send', () => {
  // Android Chrome / desktop Chrome MediaRecorder, Safari, Firefox.
  assert.equal(audioMime('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(audioMime('audio/mp4;codecs=mp4a.40.2'), 'audio/mp4');
  assert.equal(audioMime('audio/ogg; codecs=opus'), 'audio/ogg');
  assert.equal(audioMime('AUDIO/WEBM'), 'audio/webm');
  // Chrome labels some recordings video/webm; a phone's voice memo can be video/mp4 or video/3gpp.
  assert.equal(audioMime('video/webm'), 'video/webm');
  // Android file pickers often give no type, or a generic one: the name decides.
  assert.equal(audioMime('', 'Voice 001.m4a'), 'audio/mp4');
  assert.equal(audioMime('application/octet-stream', 'riff.MP3'), 'audio/mpeg');
  assert.equal(audioMime(null, 'memo.amr'), 'audio/amr');
  assert.equal(audioMime(undefined, 'memo.3gp'), 'audio/3gpp');
  assert.equal(audioMime('', 'take.opus'), 'audio/ogg');
  // Not audio.
  assert.equal(audioMime('', 'notes.txt'), null);
  assert.equal(audioMime('', ''), null);
  assert.equal(audioMime('', null), null);
  assert.equal(audioMime('text/html', 'page.mp3'), null, 'a real non-audio type is not overruled by the name');
  assert.equal(audioMime('application/json', 'backup.json'), null);
});

test('extFor: the stored file gets the extension of what it is', () => {
  const want: Record<string, string> = {
    'audio/webm': 'webm',
    'video/webm': 'webm',
    'audio/mp4': 'm4a',
    'audio/x-m4a': 'm4a',
    'audio/aac': 'aac',
    'audio/ogg': 'ogg',
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
    'audio/flac': 'flac',
    'audio/amr': 'amr',
    'audio/3gpp': '3gp',
    'audio/aiff': 'aiff',
    'audio/something-new': 'webm',
  };
  for (const [mime, ext] of Object.entries(want)) assert.equal(extFor(mime), ext, mime);
  assert.match(extFor('anything'), /^[a-z0-9]+$/, 'always a plain extension: it becomes part of the storage key');
});

test('checkUpload: empty, too large and non-audio uploads are refused with a reason', () => {
  assert.deepEqual(checkUpload({ size: 48_000, type: 'audio/webm;codecs=opus', name: 'idea.webm' }), { ok: true, mime: 'audio/webm' });
  assert.deepEqual(checkUpload({ size: 1, type: '', name: 'memo.m4a' }), { ok: true, mime: 'audio/mp4' });
  assert.deepEqual(checkUpload({ size: RECORDING_MAX_BYTES, type: 'audio/wav' }), { ok: true, mime: 'audio/wav' });

  const no = (f: Parameters<typeof checkUpload>[0]) => {
    const r = checkUpload(f);
    assert.ok(!r.ok);
    return r;
  };
  assert.equal(no(null).status, 400);
  assert.match(no({ size: 0, type: 'audio/webm' }).error, /empty/);
  assert.equal(no({ size: RECORDING_MAX_BYTES + 1, type: 'audio/webm' }).status, 413);
  assert.equal(no({ size: 10, type: 'image/png', name: 'x.png' }).status, 415);
  assert.equal(no({ size: 10, type: '', name: 'x' }).status, 415);
  assert.equal(RECORDING_MAX_BYTES, 50 * 1024 * 1024);
});

test('fmtDuration and fmtBytes', () => {
  assert.equal(fmtDuration(0), '');
  assert.equal(fmtDuration(null), '');
  assert.equal(fmtDuration(999), '0:00');
  assert.equal(fmtDuration(61_500), '1:01');
  assert.equal(fmtDuration(59_999), '0:59', 'never "0:60"');
  assert.equal(fmtDuration(600_000), '10:00');
  assert.equal(fmtBytes(300), '1 kB');
  assert.equal(fmtBytes(48_400), '48 kB');
  assert.equal(fmtBytes(2_340_000), '2.3 MB');
});

test('the upload endpoint only says saved once the audio and its row are both there', () => {
  const api = read('../src/pages/api/recordings/index.ts');
  assert.match(api, /checkUpload\(/);
  assert.match(api, /isRecordingId\(given\)/);
  // A retry of a take that already arrived is answered as saved, not stored twice.
  assert.match(api, /duplicate: true/);
  assert.match(api, /409/);
  // The storage write is checked, the row is read back, and every failure is JSON the page can show.
  assert.match(api, /stored\.size !== file\.size/);
  assert.match(api, /const row = await getRecording\(env\.DB, id\);/);
  assert.match(api, /catch \(e: any\) \{[\s\S]*could not save the recording/);
  assert.doesNotMatch(api, /\.delete\(|deleteRecording/, 'the upload path never deletes anything');
  assert.match(api, /`recordings\/\$\{id\}\.\$\{extFor\(mime\)\}`/);

  // Naming a take after it was saved must not wipe its song and ref.
  const edit = read('../src/pages/api/recordings/[id].ts');
  assert.match(edit, /has\('song_id'\) \? .* : rec\.song_id/);
  assert.match(edit, /has\('ref'\) \? .* : rec\.ref/);
});

test('/ideas: a take is kept on the device and sent by itself; nothing waits for a second button', () => {
  const page = read('../src/pages/ideas.astro');
  // The old flow: STOP, then a separate "Save idea" press; until then the take was only in the page's memory.
  assert.doesNotMatch(page, /Save idea|id="save-form"|id="discard"/);
  assert.match(page, /recorder\.onstop = \(\) => void finish\(\);/);
  assert.match(page, /await keep\(take\);/);
  // Written to the device while recording, and before the upload starts.
  assert.match(page, /store\?\.addChunk\(take\.id, seq\+\+, e\.data\)/);
  assert.match(page, /recorder\.start\(1000\)/);
  const keep = page.slice(page.indexOf('async function keep('), page.indexOf('/** Takes left on this device'));
  assert.ok(keep.indexOf('store?.put(t)') < keep.indexOf('enqueue(t.id)'), 'stored on the device first, then uploaded');
  // Removed from the device only after the rig confirmed the same take and size.
  const pump = page.slice(page.indexOf('async function pump('), page.indexOf('/** Back online'));
  assert.ok(pump.indexOf('await upload(t)') < pump.indexOf('store?.remove(id)'));
  assert.match(page, /out\.ok !== true \|\| out\.id !== t\.id \|\| out\.bytes !== t\.bytes/);
  // Each take shows its state; a failed one stays with Retry, a sign-in link and a way to keep a copy.
  for (const s of ["'Saving…'", "'Saved ✓'", "'Not saved'", "'Retry'", "'Sign in again'", "'Download a copy'"]) assert.ok(page.includes(s), s);
  assert.match(page, /await recover\(\);/);
  assert.match(page, /window\.addEventListener\('online', retryAll\)/);
  // A list that could not be read is not shown as "No ideas yet".
  assert.doesNotMatch(page, /listRecordings\(env\.DB\)\.catch/);
  assert.match(page, /listError &&/);
  assert.doesNotMatch(page, /location\.reload\(\)/, 'nothing reloads the page while a take may be unsent');

  const store = read('../src/lib/takes-store.ts');
  assert.match(store, /indexedDB\.open\(DB_NAME, 1\)/);
  assert.match(store, /if \(typeof indexedDB === 'undefined'\) return null;/);
});
