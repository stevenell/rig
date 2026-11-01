# guitar.dustandstars.space → rig /lab

`guitar.dustandstars.space` used to serve the separate `guitar-lab` site
(`C:\Users\Steven\cursor\guitar-lab`, github.com/stevenell/guitar-lab). Its
content now lives in the rig hub under `/lab`, so this folder holds a tiny
redirect-only Worker deployed **under the old Worker name `guitar-lab`**. The
custom domain was attached to that Worker in the dashboard, so it stayed put.

Do not attach `guitar.dustandstars.space` to the `rig` Worker: the rig Access
application only covers `rig.dustandstars.space`, so that would publish rig
content. Visitors following a redirect hit the Access login like anyone else.

## Path mapping (301)

Matching ignores case, trailing slashes, `.md`/`.html` and `index`/`README`.
Query strings are dropped.

| Old path on guitar.* | New URL |
| --- | --- |
| `/` | `https://rig.dustandstars.space/lab` |
| `/reference`, `/projects`, `/archive` | `/lab/archive` |
| `/reference/pedalboard` | `/lab/archive/pedalboard-2026-07` |
| `/reference/xero-looper` | `/lab/archive/xero-looper` |
| `/reference/other-gear` | `/lab/archive/other-gear-2026-07` |
| `/projects/mc8-and-workflow` | `/lab/archive/mc8-workflow-2026-07` |
| anything else | `/lab` |

The old site only ever served `/` (the songwriting sandbox, now `/lab`); the
doc paths mirror the guitar-lab repo layout in case anyone linked them.

## Deploy

Run from this folder. `-c` is required: rig's Astro build leaves
`../../.wrangler/deploy/config.json`, which otherwise confuses wrangler.

```
npx wrangler deploy -c .\wrangler.jsonc
```

Redirects use 301 with `Cache-Control: public, max-age=3600`. To trial a
change, set `STATUS = 302` in `worker.js` first.

## Roll back to the old guitar-lab site

Version history of the `guitar-lab` Worker at cut-over (2026-10-31):

- `ab9764e4-ff83-4714-bda4-ba17352eb859`: the old Astro static site (deployed 2026-07-19)
- `e2530f6d-4047-4576-a0ae-156a8b76d30b`: redirect, 302 trial
- `69b04332-57f6-4e9d-8a6c-b740601c2490`: redirect, 301 (current)

Either:

```
# fastest: point the Worker back at the old version
npx wrangler rollback ab9764e4-ff83-4714-bda4-ba17352eb859 --name guitar-lab -c .\wrangler.jsonc

# or rebuild and redeploy from source (its wrangler.jsonc runs the build)
cd C:\Users\Steven\cursor\guitar-lab
npx wrangler deploy
```

Browsers that saw the 301 may keep redirecting from cache for up to an hour.

Heads-up: if Workers Builds is connected to the guitar-lab GitHub repo, any
push to its `main` will redeploy the old site over this redirect. Disconnect
it in the dashboard (Workers → guitar-lab → Settings → Build), or just don't
push there.
