# Device backups on /backups

Backups are stored in the private R2 bucket `dustandstars-rig` under
`backups/<device>/<file>` and listed on [/backups](https://rig.dustandstars.space/backups),
which is behind Cloudflare Access like the rest of the site. Downloads go through
`/api/backups/<id>` (same Worker, so they need Access too). Only ids in
`docs/backups/manifest.json` can be downloaded.

The files themselves are never committed (see `.gitignore`); git keeps only the manifest.

## Add a backup

```
npm run backups:upload -- <file or folder> --device <mc8|rc505|kernom> --what "<what it is>" [options]
```

| Option | Meaning |
|---|---|
| `--restore <id>` | Restore steps shown on /backups: `mc8-all-banks`, `mc8-plan`, `mc8-settings`, `rc505-full`, `rc505-memory01`, `rc505-memories`, `rc505-readme`, `kernom-presets` (defaults: `mc8-all-banks`, `rc505-full`, `kernom-presets`). Steps live in `RESTORE` in `src/data/backups.ts`. |
| `--date YYYY-MM-DD` | When the backup was taken (default: the file's modified date). |
| `--name <text>` | Display name (default: the file name). |
| `--as <file>` | Stored file name (default: the file name; a folder becomes `<folder>.zip`). |
| `--id <id>` | Manifest id (default: `<device>-<file name>`). Re-using an id replaces that file. |
| `--dry-run` | Zip and hash only; print the entry, upload nothing. |

On Windows, `npm run` (npm.cmd) re-splits quoted values that contain spaces. If `--what` or a path has
spaces and the script prints its usage line, run it directly with the same arguments:
`node --experimental-strip-types scripts/backups-upload.ts <file or folder> --device ... --what "..."`.

A folder is zipped first (`tar.exe` on Windows, `zip` elsewhere) in a temp folder; the original is only read.
The script uploads with `wrangler r2 object put --remote` (you must be logged in to wrangler) and writes the
entry into the manifest with its size and SHA-256. Then commit `docs/backups/manifest.json` and deploy:

```
npm test && npm run build && npx wrangler deploy --config dist/server/wrangler.json
```

Examples:

```
npm run backups:upload -- "C:\Users\Steven\Downloads\Morningstar_MC8PRO_All_Banks_Backup_20261108_103512.json" --device mc8 --date 2026-11-08 --what "Full MC8 Pro backup: all 128 banks + controller settings."
npm run backups:upload -- "C:\Users\Steven\Documents\RC-505 Backups\RC505mk2_20261108_1223_template-done" --device rc505 --date 2026-11-08 --what "Full RC-505mkII storage backup with the memory 01 ASSIGN template."
npm run backups:upload -- "...\ROLAND\DATA\MEMORY001A.RC0" --device rc505 --restore rc505-memory01 --date 2026-11-08 --what "Memory 01 template, current copy."
```

Kernom: stage a copy of `Presets\<Pedal>\MyPresets\Rig Plan` per pedal in a temp folder
(`<Pedal>\MyPresets\Rig Plan\*.json`) and upload that folder with `--device kernom`.

Size: `wrangler r2 object put` takes files up to about 300 MB; the Worker streams the object from R2
and honours Range requests, so large zips download (and resume) fine.
