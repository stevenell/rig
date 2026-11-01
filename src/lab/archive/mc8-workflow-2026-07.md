# Project: MC8 + a "gig-ready" workflow

## The real problem
Solo experimentation is fun, but it leaves the rig in a deep, weird state. Getting
back to a usable tone to **jam with a friend** takes ~20 minutes. Root cause: there's
no fast way to **recall a known-good state**. Primary use case: **casual jamming / improv**.

## Guiding principle
The pain is "too much time to usable." Every decision here should *reduce* friction,
not add it — favor recall and simplicity over more features.

---

## Part 1 — MC8: where it pays off (do this first)

Ranked benefits:
1. **A HOME / recall button** — one press snaps the MIDI pedals back to a saved base tone. Directly kills the 20-minute reset.
2. **Taming the Lost + Found** — replace "flipping switches blindly" with **named, saved presets** recalled (and labeled) on the MC8.
3. **Expression control** — route the M-Audio expression pedal through an MC8 omniport to sweep an L+F parameter.

### MIDI reality check (what the MC8 can actually recall)
The MC8 only talks MIDI, so it can only recall/bypass pedals that *have* MIDI:

| Pedal | MIDI? | Recall via MC8 |
| --- | --- | --- |
| Chase Bliss Lost + Found | ✅ PC/CC/clock, 4 internal + 122 MIDI presets | Yes |
| Walrus ACS1 (Mako) | ✅ MIDI + 128 presets *(verify on this unit)* | Yes |
| Strymon Flint (compact) | ❌ | No |
| Kernom Ridge / Moho | ❌ | No |
| EQD Rainbow Machine | ❌ | No |
| "Soul POG" (Soul Food + POG2) | ❌ | No |
| EHX Attack Decay | ❌ | No |
| Walrus Qi Etherealizer | ❓ verify | ? |
| Walrus Xero Polylooper | ✅ MIDI In/Thru (Type A), clock + full CC | Yes (control/sync, but no loop storage) |

**Key point:** the two biggest tone-definers — the **amp sim (ACS1)** and the **wildest
pedal (Lost + Found)** — are the MIDI ones. A HOME press resets *both* together, which
gets ~80% of the way to a usable base. Analog pedals reset by hand (see step 7).

### Two paths — the trade-off you're deciding between

**Path A — MIDI-only (recommended starting point)**
- **What:** MC8 recalls L+F (+ ACS1) presets; expression via omniport.
- **Gear:** MC8 (owned) + MIDI cabling. Likely need TRS↔DIN adapters or a small MIDI
  box, since the pedals use 1/8" TRS MIDI and the MC8's main port is 5-pin DIN
  (MC8 omniports can also output TRS MIDI) — *verify connectors*.
- **Cost:** low. **Complexity:** moderate (learn MIDI, save presets).
- **Payoff:** ~80% — both key tone-definers snap home; analog pedals reset by hand.

**Path B — add an audio loop-switcher** (e.g. Morningstar ML10X, Boss ES-8, GigRig)
- **What:** every pedal sits in a loop; one press recalls which pedals are on/off, their
  order, *and* MIDI presets = true one-button whole-rig snapshots.
- **Cost:** high ($300–500+), full board rewire. **Complexity:** high to set up,
  simplest to use afterward.
- **When:** only if manual analog reset still bugs you after living with Path A.

**Recommendation:** Start with **Path A**. It's low-regret, teaches you the MIDI you'll
need either way, and targets the biggest wins. Graduate to Path B only if needed.

### Concrete first steps
1. Read the Lost + Found **field guide + MIDI manual**; learn the 12 modes so switch-flipping becomes intentional.
2. Save 3–4 L+F presets: **HOME/clean**, ambient wash, lead, and a "wild" one.
3. Confirm ACS1 MIDI; save amp presets (clean, driven).
4. Sort out MC8 → pedal MIDI wiring (adapters / MIDI box).
5. Build an MC8 bank: a **HOME** button (PC to L+F + ACS1) plus a few scene buttons — labeled.
6. Assign the M-Audio expression pedal to an L+F parameter via an omniport.
7. Write known-good **analog** knob settings into `presets/` tone recipes so manual reset is fast.

---

## Part 2 — Looper decision (Xero vs. bigger)

Main driver = **saving loops/tracks** (plus some want for more tracks / song sections;
the rest is GAS). Use case is casual jamming.

- **Answered:** the **Walrus Xero has no onboard loop storage** — loops don't persist
  after power-off. So if "saving loops to recall later" is the goal, the Xero can't do
  it, and that's the real gap. (It *does* have MIDI clock sync + CC, just no saved loops.)
- If saving loops is the deciding feature, you do **not** need the RC-600's complexity
  (which would likely *add* the friction you're trying to remove). Simpler options that
  save loops + a couple tracks + MIDI clock sync:
  - **Boss RC-5** — compact, 99 memories, 1 track
  - **Boss RC-500** — 2 tracks, 99 memories
  - **Pigtronix Infinity 3** — 2 tracks, presets, MIDI clock (pairs great with the MC8)
  - **Boss RC-600** — only if you genuinely want 6 tracks + deep routing (and accept the menus)
- For casual jamming, the sweet spot is **loop memory + MIDI clock sync** → Infinity 3 or RC-500.

---

## Open questions / to verify
- [ ] ACS1 MIDI + preset behavior on this unit
- [ ] L+F & ACS1 MIDI connector type → what adapters / MIDI box is needed
- [x] Xero: has MIDI (clock + CC), but **no saved-loop storage**
- [ ] Qi Etherealizer MIDI?
