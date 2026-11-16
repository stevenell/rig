/**
 * Which pedal settings the MC8 plan sends itself, derived from BANKS in
 * mc8.ts. Anything listed here overrides what is saved on the pedal: tweak
 * and save it on the pedal and the next scene press puts the MC8's value back.
 */
import { BANKS, type PlanMsg } from './mc8.ts';
import { gearById } from './gear.ts';
import { keyShort } from '../lib/mc8-keys.ts';

export interface Override {
  device: string;
  /** "CC 89" or "PC". */
  what: string;
  param: string;
  values: string[];
  /** "1 HOME p1 A", "31 METAL on enter" … */
  where: string[];
  /** Sent by scene presets / bank enter (true) or only by toggles (false). */
  scene: boolean;
  why?: string;
}

/** What each re-sent setting means for saving on the pedal. Keyed `device:CCn` or `device:PC`. */
const WHY: Record<string, string> = {
  'acs1:PC': 'Every scene selects an ACS1 slot. Save amp/cab/EQ changes into that slot (hold Bypass + Boost) and they stick.',
  'acs1:CC31': 'Boost is forced on/off by every scene. Saving boost into an ACS1 preset has no effect; change the scene instead.',
  'acs1:CC89': 'Gate threshold is forced by every scene (93 ≈ 7.3 by default, 127 ≈ 10.0 in METAL, HARDCORE and SWEDEATH, 0 off). A threshold saved on the ACS1 is overwritten.',
  'acs1:CC30': 'ACS1 bypass is set by the BASS bank scenes.',
  'nightsky:CC60': 'MIDI expression is switched on at bank enter, whatever the preset saved.',
  'nightsky:CC63': 'Respond to MIDI clock is switched on at bank enter, whatever the preset saved.',
  'nightsky:CC102': 'Scenes force the NightSky on or bypassed.',
  'lvx:PC': 'Scenes pick LVX presets 82–96 (PC = preset number; PC 0 would bypass it, so the plan never sends it). Edits saved into those presets stick.',
  'lvx:CC14': 'Scenes bypass the LVX (CC14 = 0) unless they load a preset, then engage it (127).',
  'lvx:CC119': 'Half speed is switched on/off by bank 3, page 3, switch B (HALF SPD) and bank 29, page 1, switch G (HALF SPD); a preset load may reset it (unverified).',
  'nightsky:PC': 'Scenes pick onboard presets 1–5 (PC 0–4); knob tweaks saved into those presets stick.',
  'pog3:CC79': 'Scenes bypass the POG3 unless they load a preset.',
  'pog3:CC81': 'Scenes load POG3 presets by number (CC81 = preset − 1) and turn it on; tweaks saved into those presets stick.',
  'pog3:CC111': 'FAKE BASS forces DRY = 0: the dry level saved in preset 93 is overwritten.',
  'pog3:CC112': 'FAKE BASS forces −2 oct = 0.',
  'pog3:CC113': 'FAKE BASS forces −1 oct = 127 (full).',
  'pog3:CC114': 'FAKE BASS forces the fifth = 0.',
  'pog3:CC115': 'FAKE BASS forces +1 oct = 0.',
  'pog3:CC116': 'FAKE BASS forces +2 oct = 0.',
  'pog3:CC73': 'WARP (bank 3 TEXTURE, page 2, switch G) turns POG3 expression on; it stays on until a preset load resets it.',
  'ridge:CC28': 'Every scene sends bypass first; scenes that use the Ridge then send a PC (which turns it on).',
  'ridge:PC': 'Scenes recall Ridge MIDI slots; save knob tweaks into the slot (ON/OFF hold, slow blue blink, then the PC).',
  'moho:CC28': 'Every scene sends bypass first.',
  'moho:PC': 'Scenes recall Moho MIDI slots.',
  'elipse:CC28': 'Every scene sends bypass first.',
  'elipse:PC': 'Scenes recall Elipse factory presets 4 (chorus) and 8 (vibe): overwriting those slots changes every scene that uses them.',
  'tensor:CC88': 'Every scene sends bypass first; AMBIENT/GLITCH turn it on.',
  'tensor:PC': 'AMBIENT and GLITCH recall Tensor presets 1 and 2 (PC 0/1).',
  'rc505:PC': 'Song banks recall an RC-505 memory on enter.',
};

const key = (m: PlanMsg) => `${m.device}:${m.type === 'PC' ? 'PC' : `CC${m.n}`}`;

function paramName(device: string, n: number | undefined): string {
  const ccs = gearById(device)?.midi?.ccs ?? [];
  const hit = ccs.find((c) => String(c.cc) === String(n) || String(c.cc).split(/\s*\/\s*/).map(Number).includes(n!));
  return hit?.param ?? '';
}

function collect(): Override[] {
  const map = new Map<string, Override>();
  for (const b of BANKS) {
    const msgs: { m: PlanMsg; where: string; scene: boolean }[] = [
      ...(b.onEnter ?? []).map((m) => ({ m, where: `${b.n} ${b.name} on enter`, scene: true })),
      ...b.presets.flatMap((p) =>
        p.msgs.map((m) => ({ m, where: `${b.n} ${b.name} ${keyShort(p.key)}`, scene: !p.toggle && m.action !== 'Release' })),
      ),
    ];
    for (const { m, where, scene } of msgs) {
      if (!m.device || (m.type !== 'CC' && m.type !== 'PC')) continue;
      const k = key(m);
      const o =
        map.get(k) ??
        ({
          device: m.device,
          what: m.type === 'PC' ? 'PC' : `CC ${m.n}`,
          param: m.type === 'PC' ? 'Preset select' : paramName(m.device, m.n),
          values: [],
          where: [],
          scene: false,
          why: WHY[k],
        } as Override);
      const v = m.type === 'PC' ? String(m.n) : String(m.v);
      if (!o.values.includes(v)) o.values.push(v);
      if (!o.where.includes(where)) o.where.push(where);
      o.scene ||= scene;
      map.set(k, o);
    }
  }
  return [...map.values()];
}

export const OVERRIDES: Override[] = collect();

/** Settings re-sent by scene presets or bank enter: these beat anything saved on the pedal. */
export const SCENE_OVERRIDES = OVERRIDES.filter((o) => o.scene);

export const overridesFor = (device: string) => OVERRIDES.filter((o) => o.device === device && o.scene);

/** Expression targets and ranges per bank: the MC8 sends these CCs as the pedal moves. */
export const EXP_RANGES = BANKS.flatMap((b) =>
  (b.exp ?? []).flatMap((e) =>
    e.targets.map((t) => ({
      bank: `${b.n} ${b.name}`,
      port: e.port,
      pedal: e.pedal,
      name: e.name,
      device: t.device,
      cc: t.cc,
      range: `${t.min}–${t.max}`,
      note: t.note,
    })),
  ),
);
