# Rig

Private, phone-first hub for the guitar rig: signal chain, gear MIDI reference, MC8 programming plan,
MC8 backup history with diffs, expression/clock plan, notes, songs, rough idea recordings, and the
**Lab** — the songwriting sandbox and old notes that used to be the separate guitar-lab site.

Astro 6 SSR on Cloudflare Workers. D1 (`dustandstars`, `rig_*` tables only), private R2 bucket
`dustandstars-rig` (MC8 raw JSON + recordings + the manuals library), Cloudflare Access in front of the whole hostname.
Steven and Emily can log in (`STEVEN_EMAIL`, `EMILY_EMAIL`, optional `RIG_EXTRA_EMAILS`).

Rig decisions baked into the data: the **MC8 is the clock master**; the amp sim is the **Walrus ACS1 MkII**
(CC map verified against Walrus's MkII manual).

## Run locally

```powershell
npm install
npm run db:local   # creates rig_* tables in the local D1 copy
npm run dev        # http://localhost:4321 — you are "local dev", no Access needed
npm test           # MC8 parser/diff/export tests + gear/power/override consistency
npm run mc8:export # MC8 bank files from the plan → exports/mc8/
```

### Manuals library

`/manuals` lists every stored manual, MIDI chart, quick start and spec sheet, plus what could not be found and
why. The files (~210 MB) are not in git: they live in R2 under `manuals/<device-id>/…` and are served by
`/api/manuals/<device-id>/<file>` (manifest-listed files only, behind Access). `docs/manuals/manifest.json`
is the index (title, source URL, retrieved date, version, size); `docs/manuals/research/` holds the notes the
quick references were written from. To add one: put the file in `docs/manuals/<device-id>/`, add its entry to
the manifest, then `npm run manuals:sync -- --upload` (re-measures sizes and uploads every listed file).

### MC8 bank files

`npm run mc8:export` (or **Download for MC8** on `/mc8`) writes one Morningstar bank file per planned bank
(1 HOME, 2 LOOPER, 3 TEXTURE, 4 SONG TEMPLATE, 30 SETUP, 31–36 METAL / HARDCORE / GRUNGE / DOOM / PUNK / BASS,
37–38 BUILD; 5–28 stay reserved for songs). Files are MC8 Pro format; banks 31–38 do not exist on a 30-bank MC8. Restore each with
the matching bank selected on the MC8 (Controller Backup → Restore); a bank file only replaces the selected bank.
The pedal presets those banks recall (ACS1 slots, Ridge/Moho slots, POG3 presets) are in `src/data/pedal-presets.ts`
and on `/genres`. The BUILD banks (`src/data/mc8-build.ts`) are derived from the plan: one button per recalled slot,
checklist on `/mc8/build`; `tests/mc8-build.test.ts` fails if a scene recalls a slot that has no build button.
`npm run mc8:export -- --template <All Banks backup.json>` also writes a full controller file built from that
real backup with only those banks replaced. Omniport modes, clock ports and the MIDI channel are not in the
files; set them by hand (the list is printed by the script and shown on `/mc8`).
The format comes from the editor's own serializer; see the header of `src/lib/mc8-export.ts`.

Recording needs HTTPS or localhost. To try it on a phone, use the upload fallback or a tunnel.

To test the production auth path: copy `.dev.vars.example` to `.dev.vars`, `npm run build`,
`npx wrangler dev --config dist/server/wrangler.json`, then send a `Cf-Access-Authenticated-User-Email`
header (form posts also need a same-origin `Origin` header). Requests without it get 403.

## Where things live

| What | File |
| --- | --- |
| Gear, MIDI charts, CCs, quick references, sources | `src/data/gear.ts` |
| CS11 outputs, power draws and the output plan (`/power`) | `src/data/power.ts` |
| What the MC8 re-sends on scene load (derived from the plan) | `src/data/overrides.ts` |
| Manuals index and route | `docs/manuals/manifest.json`, `src/data/manuals.ts`, `src/pages/api/manuals/[...file].ts` |
| MC8 channel plan, ports, bank plan | `src/data/mc8.ts` |
| Laptop editors, MC8 USB pass-through, Preset Studio slots, backup folders (`/editors`, `exports/`) | `src/data/editors.ts`, `exports/README.md` |
| Pedal presets the banks recall (ACS1, Kernom, POG3, gate) | `src/data/pedal-presets.ts` |
| Device setup checklist (`/setup`) | `src/data/setup.ts` |
| Checklist ticks (`/setup`, `/mc8/build`, `/learn/rig`, `/learn/looper`, `/learn/exercises`): saved in D1 `rig_checks` so every device shows the same list; the old per-browser localStorage ticks are uploaded once (ticked wins) and kept as a fallback copy. Item ids are permanent: rename through `CHECK_ALIASES` | `src/lib/checks.ts`, `src/lib/checks-db.ts`, `src/lib/checks-client.ts`, `src/components/ChecksData.astro`, `src/pages/api/checks.ts`, `db/checks.sql` |
| Saves that cannot fail silently: every background save goes through `postSave()`, which only counts a JSON answer from the rig (an expired Cloudflare Access session answers with a redirect to the sign-in page). Plain `<form method="post" action="/api/…">` forms are sent the same way by the layout; `data-native` opts a form out | `src/lib/save.ts`, `src/lib/forms-client.ts`, `src/middleware.ts` |
| Ideas recorder (`/ideas`): a take is written to the browser (IndexedDB) while recording, uploaded by itself on STOP, and removed from the browser only when the rig confirms it; failed takes stay with Retry | `src/lib/recordings.ts`, `src/lib/takes-store.ts`, `src/pages/ideas.astro`, `src/pages/api/recordings/` |
| Genre setups, bass routes | `src/data/genres.ts`, `src/data/bass.ts` |
| Signal chain lanes, clock plan, shopping list | `src/data/chain.ts` |
| Expression jacks and placements | `src/data/expression.ts` |
| MC8 backup parser and diff | `src/lib/mc8.ts` |
| MC8 bank file generator | `src/lib/mc8-export.ts`, `scripts/mc8-export.ts` |
| Songwriting sandbox (ex guitar-lab) | `src/lab/` (engines + client app), `src/pages/lab/index.astro`, `src/styles/lab.css` |
| Lab archive (July 2026 guitar-lab docs) | `src/lab/archive/*.md`, listed in `src/data/lab.ts` |
| Auth gate | `src/lib/auth.ts`, `src/middleware.ts` |
| Tabs library (`/tabs`, URL-slug autofill, files in R2 `tabs/`) | `src/lib/tabs.ts`, `src/lib/tabs-db.ts`, `src/pages/tabs/`, `src/pages/api/tabs/`, `db/tabs.sql` |
| MC8 lab notes (`/mc8/lab`, `/mc8/lab/<bank>`, `/mc8/lab/inbox`; findings at the board for the next plan version; `npm run lab:notes` prints the open ones) | `src/lib/lab-notes.ts`, `src/lib/lab-notes-db.ts`, `src/data/mc8-lab.ts`, `src/pages/mc8/lab/`, `src/pages/api/lab-notes.ts`, `scripts/lab-notes.ts`, `db/lab.sql` |
| RC-505 calibration pass (`/gear/rc505/calibration`, short `/calibration`): the 45-step procedure with a tick per step (`rig_checks` list `rc505-cal`), typed-in values and notes (D1 `rig_form_values`), and the two backup ZIPs (R2 under `rc505-calibration/`, listed in D1 `rig_form_files`). `npm run rc505:cal` prints it all; `-- --download <dir>` fetches the ZIPs | `src/data/rc505-calibration.ts`, `src/pages/gear/rc505/calibration.astro`, `src/lib/form-values.ts`, `src/lib/form-files.ts`, `src/lib/form-specs.ts`, `src/lib/forms-db.ts`, `src/lib/form-values-client.ts`, `src/pages/api/form-values.ts`, `src/pages/api/form-files/`, `scripts/rc505-cal.ts`, `db/forms.sql` |
| Campfire (open chords, capo helper, strums, singalong songs, play mode) | `src/data/campfire.ts`, `src/lib/campfire.ts`, `src/pages/campfire.astro` |
| Schema | `db/schema.sql` |

## Deploy

Done (Oct 31 2026):

- R2 bucket `dustandstars-rig` created, r2.dev public URL disabled.
- `rig_*` tables created in `dustandstars` (additive `CREATE ... IF NOT EXISTS` only). A full export taken
  first is in `recovery/` (gitignored).

Remaining, in this order — **Access before the first deploy**, so the hostname is never open:

1. Cloudflare Access (Zero Trust → Access → Applications → Add → Self-hosted): domain
   `rig.dustandstars.space`, **no path** (whole host). Policy Allow → Include → Emails →
   `stevenwellingson@gmail.com`, `emilyaellingson@gmail.com`. Login method One-time PIN (add it under
   Integrations → Identity providers if it is not there yet). Wrangler's OAuth token has no Access scope,
   so this is a dashboard step.
2. Repo:
   ```powershell
   gh auth login
   gh repo create stevenell/rig --private --source . --push
   ```
3. Deploy, uploading the two email secrets from `.dev.vars` (gitignored) in the same step:
   ```powershell
   npm test; npm run build
   npx wrangler deploy --config dist/server/wrangler.json --secrets-file .dev.vars
   ```
   The build output claims `rig.dustandstars.space` as a custom domain and keeps `workers_dev` / preview
   URLs off. Without the secrets the app denies everyone, so a deploy can never be more open than Access.
   To match books, connect Workers Builds to the repo afterwards.
4. Check: `curl -I https://rig.dustandstars.space` should be a 302 to `*.cloudflareaccess.com`.
