# Walrus Audio Xero Polylooper — How-To

Dual-channel stereo looper. Up to 3 min per channel, unlimited overdubs, true relay
bypass. Official: [walrusaudio.com/products/xero-polylooper](https://www.walrusaudio.com/products/xero-polylooper)

## Controls

**Per channel (1 and 2):**
- **Vol slider** — channel output level (+3 dB of headroom)
- **Pan knob** — stereo placement (only audible in stereo / two speakers)
- **Speed button** — 0.5x / 1x / 2x (active when Speed FX is on)
- **Fwd/Rev button** — forward or reverse playback

**Universal:**
- **Mode switch** — Sync / Unsynced / Poly
- **Left footswitch** — tap: Record / Play (and overdub); hold: Undo
- **Right footswitch** — tap: Stop; hold: activate Speed FX
- **Both footswitches, double-press** — switch active channel (1 ↔ 2)
- **Both footswitches, double-hold** — full stop / full erase
- Multicolor LEDs show state and which channel is active.

## LED color key

Each channel has its own multicolor LED, and the footswitch LED blinks once per loop
cycle during playback. Colors change depending on whether **Speed FX** is active.

**Speed FX off (normal):**
| Color | Meaning |
| --- | --- |
| Red | Recording |
| Green | Playing back |
| White | Loop(s) recorded but stopped, waiting to play |
| Off | Empty channel — nothing recorded |

**Speed FX on (hold the Right footswitch to toggle):**
| Color | Meaning |
| --- | --- |
| Yellow | Speed FX active, no loops recorded |
| Pink | Recording, with Speed FX active |
| Cyan | Playing back, with Speed FX active |
| Blue | Speed FX active, loop recorded, playback stopped |

Dedicated **red channel-select LEDs** show which channel (1 or 2) is currently active.

> **Seeing purple/pink?** That's the **Pink** state = *recording with Speed FX active*
> (blue can also read as purple-ish = Speed FX on, stopped). Either way it means **Speed
> FX is engaged**. Hold the **Right footswitch** to turn Speed FX off — the LED returns
> to the normal red/green/white set.

## Modes
- **Sync** — all loops time-aligned to the first recorded loop (use this for bass + rhythm that must stay locked).
- **Unsynced** — each channel records fully independent lengths (drifts — great for ambient pads).
- **Poly** — different lengths that stay rhythmically synced via shared divisions (3:4, 5:7…); supports MIDI clock.

## Recipe: bass on Channel 1, rhythm on Channel 2
1. **Mode → Sync.**
2. Confirm **Channel 1** is active (LED; double-press both to toggle).
3. **Bass:** POG octave-down → tap **Left** (record) → tap **Left** (play/close loop). Hold Left = undo.
4. **Switch channels:** double-press both footswitches (Ch 1 keeps playing).
5. **Rhythm:** POG off (normal) → tap **Left** (record) → tap **Left** (play). Locks to the bass length in Sync mode.
6. **Balance:** Vol 1 (bass) vs Vol 2 (rhythm) sliders — pull the bass down slightly so the guitar cuts through.
7. **Stop:** tap **Right**. **Erase everything:** double-hold both.

## Notes for this rig
- **Mono speaker (FRFR-GO):** keep Pan 1/Pan 2 centered — panning only separates loops in stereo. Adding a second speaker would let you hard-pan bass vs. rhythm for real clarity.
- **Speed FX:** hold Right to enable, then the per-channel Speed / Fwd-Rev buttons take effect; in Sync/Poly the change quantizes to loop start.
- **MIDI:** 1/8" MIDI In/Thru (Type A), clock sync + full CC mapping — controllable from the MC8 (see the MC8 project).
- **No onboard loop storage:** loops aren't saved to memory/presets, so they don't persist after power-off.
