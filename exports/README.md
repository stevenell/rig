# exports

Backup and preset files from the laptop editors (see `/editors` on the rig site). Plain preset data, no secrets.

| Folder | What goes in it | From |
| --- | --- | --- |
| `kernom/` | Preset Studio library files (Ridge, Moho, Elipse). The app is the master: it cannot read the pedals. | Kernom Preset Studio |
| `mc8/backups/` | The current known-good MC8 Pro All Banks backup (~11 MB; overwrite it rather than adding more) | Morningstar Editor → Controller Backup |
| `pog3/` | EHXport preset backups | EHXport |
| `acs1/` | User cab IR WAVs (24-bit 48 kHz mono) plus `slots.md` saying which IR is in which slot | walrusaudio.io IR Manager |
| `rc505/` | The `ROLAND` folder from the RC-505mkII drive (memories, system). Keep loop audio out if it gets big. | USB storage mode |
| `keystep/` | MIDI Control Center templates (`.keystep`) and device settings (`.keystep_ds`) | Arturia MIDI Control Center |

`exports/mc8/*.json` (the generated plan bank files from `npm run mc8:export`) stay out of git.
