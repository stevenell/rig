/**
 * Device backups kept off the laptop: files live in the private R2 bucket
 * under `backups/<device>/<file>` and are served behind Access by
 * /api/backups/<id>. docs/backups/manifest.json lists them; it is written by
 * `npm run backups:upload` (see docs/backups.md). The files are not in git.
 */
import manifest from '../../docs/backups/manifest.json' with { type: 'json' };

export type RestoreId = 'mc8-all-banks' | 'mc8-plan' | 'mc8-settings' | 'rc505-full' | 'rc505-memory01' | 'rc505-memory01-template' | 'rc505-memories' | 'rc505-readme' | 'kernom-presets';

export interface BackupEntry {
  id: string;
  device: string;
  /** Display name. */
  name: string;
  /** File name as downloaded (and the last part of the R2 key). */
  file: string;
  /** R2 key, `backups/<device>/<file>`. */
  key: string;
  /** When the backup was taken (YYYY-MM-DD), not when it was uploaded. */
  date: string;
  what: string;
  restore: RestoreId;
  bytes: number;
  sha256: string;
  uploaded: string;
}

export const BACKUPS: BackupEntry[] = (manifest as { entries: BackupEntry[] }).entries;

export const backupById = (id: string) => BACKUPS.find((b) => b.id === id);
export const backupHref = (b: BackupEntry) => `/api/backups/${encodeURIComponent(b.id)}`;

export const DEVICE_LABEL: Record<string, string> = {
  mc8: 'Morningstar MC8 Pro',
  rc505: 'Boss RC-505mkII',
  kernom: 'Kernom Ridge / Moho / Elipse',
};

const MC8_SETTINGS_WARNING =
  'Restoring an All Banks file also replaces the controller settings (Omniport modes, MIDI channel, clock, USB pass-through) with the ones inside the file. Plan files carry the settings of the backup they were built from (shown in the description). If you changed settings on the MC8 since then, take a fresh All Banks backup and rebuild the plan from it on /mc8 instead.';

export const RESTORE: Record<RestoreId, { steps: string[]; warning?: string }> = {
  'mc8-all-banks': {
    steps: [
      'Back up first: desktop editor (editor.morningstar.io/mcgen2, not the mobile one) → Controller Backup → All Banks.',
      'Controller Backup → Restore your data → Choose backup file → pick this file → Ready to upload. Stay on the page until it finishes.',
      'Import the file under MC8 → History if it is not there yet.',
    ],
    warning: MC8_SETTINGS_WARNING,
  },
  'mc8-plan': {
    steps: [
      'Back up first: desktop editor → Controller Backup → All Banks.',
      'Controller Backup → Restore your data → Choose backup file → pick this file → Ready to upload.',
      'Then press bank 1, page 1, switch A (HOME) and check the pedals answer.',
    ],
    warning: MC8_SETTINGS_WARNING,
  },
  'mc8-settings': {
    steps: [
      'The controller_settings block of the All Banks backup from the same day (identical data). Restoring that All Banks file restores these settings too.',
      'Keep it as the reference for Controller Settings (Omniports, channel 15, clock ports, USB pass-through) when setting them by hand.',
    ],
  },
  'rc505-full': {
    steps: [
      'Unzip it on the laptop: it holds the ROLAND folder (DATA + WAVE) and a README.',
      'RC-505mkII: connect USB, MENU → USB → STORAGE.',
      'Copy the ROLAND\\DATA and ROLAND\\WAVE folders onto the RC-505 drive\u2019s ROLAND folder, replacing what is there.',
      'Leave storage mode (eject the drive first), then power-cycle the RC-505.',
    ],
    warning: 'A full restore replaces every memory and its recorded phrases. To bring back only the memory 01 ASSIGN template, use the MEMORY001A/B files instead.',
  },
  'rc505-memory01': {
    steps: [
      'Download both MEMORY001A.RC0 and MEMORY001B.RC0.',
      'RC-505mkII: connect USB, MENU → USB → STORAGE.',
      'Copy both files into ROLAND\\DATA on the RC-505 drive (replace). Nothing else.',
      'Leave storage mode, then power-cycle. Memory 01 with the old ASSIGN map (before MC8 plan v12) is back.',
    ],
  },
  'rc505-memories': {
    steps: [
      'Every step with ticks and checks is on /gear/rc505/memories. In short:',
      'Back up first: MENU → USB → STORAGE, copy the whole ROLAND folder to a new folder on the laptop.',
      'Extract this ZIP. Copy the ten files in its ROLAND\\DATA (MEMORY002A … MEMORY006B, A and B of each) into ROLAND\\DATA on the RC-505 drive → Replace the files in the destination. Nothing else: no SYSTEM files.',
      'Eject the drive, [EXIT] out of storage mode, then power-cycle the RC-505.',
    ],
    warning: 'Replaces memories 02–06 (empty factory memories before this). Memory 01 is not in the ZIP (it has its own, MC8 TEMPLATE). MC8 bank 2, from page 2, switch A to page 2, switch F, and page 3 act on the current track in these memories (see the page).',
  },
  'rc505-memory01-template': {
    steps: [
      'Every step, with the MC8 plan v12 that goes with it, is on /mc8/v12. In short:',
      'Extract this ZIP. RC-505mkII: connect USB, MENU → USB → STORAGE.',
      'Copy the two files in its ROLAND\\DATA (MEMORY001A.RC0 and MEMORY001B.RC0) into ROLAND\\DATA on the RC-505 drive → Replace the files in the destination. Nothing else.',
      'Eject the drive, [EXIT] out of storage mode, then power-cycle the RC-505. Memory 01 shows 01 MC8 TEMPLATE.',
    ],
    warning: 'Replaces memory 01 with the Option A template, the same settings as 02 TEMPLATE. The old ASSIGN map (TAP TEMPO, TRK1–5 CLEAR, CUR.TRK STOP on ASSIGN 8–14) is gone from 01; the Nov 8 MEMORY001A/B files above bring it back.',
  },
  'rc505-readme': {
    steps: ['What the backup holds: the ASSIGN table and how the A/B files work. Also inside the full zip.'],
  },
  'kernom-presets': {
    steps: [
      'Unzip it: inside the top folder is one folder per pedal, <Pedal>\\MyPresets\\Rig Plan\\*.json.',
      'Copy each pedal folder into Documents\\Kernom\\Kernom Preset Studio\\Presets\\ (merge; the Rig Plan folder lands under that pedal\u2019s MyPresets).',
      'Restart Kernom Preset Studio: the presets show under My Presets → Rig Plan. Send them to the pedal as on /editors.',
    ],
  },
};

export const fmtSize = (n: number) =>
  n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : n >= 1024 ? `${Math.round(n / 1024)} KB` : `${n} B`;
