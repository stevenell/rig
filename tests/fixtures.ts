/**
 * Synthetic MC8 backups shaped like real editor exports (field names from a
 * real MC8 All Banks dump). Replace/extend with a real backup once available.
 */
const emptyMsg = (i: number) => ({ msgNum: i, data1: 0, data2: 0, data3: 0, data4: 0, channel: 1, type: 0, action: 0, toggle: 0, msgInfo: '' });

const v1Msgs = (msgs: object[]) => Array.from({ length: 16 }, (_, i) => ({ ...emptyMsg(i), ...(msgs[i] ?? {}) }));

const preset = (bank: number, i: number, shortName: string, msgs: object[] = []) => ({
  presetNum: i,
  bankNum: bank,
  isExp: false,
  shortName,
  toggleName: '',
  longName: '',
  toToggle: false,
  toBlink: false,
  toMsgScroll: false,
  toggleGroup: 0,
  msgArray: v1Msgs(msgs),
});

export function backupV1(variant: 'a' | 'b') {
  const homeMsgs = [
    { data1: 28, data2: 0, channel: 1, type: 2, action: 1 },
    { data1: 0, channel: 7, type: 1, action: 1 },
    ...(variant === 'b' ? [{ data1: 102, data2: 127, channel: 6, type: 2, action: 1 }] : []),
  ];
  const bank0 = {
    bankNumber: 0,
    bankName: variant === 'a' ? 'HOME' : 'HOME v2',
    bankClearToggle: false,
    bankMsgArray: v1Msgs([]),
    presetArray: Array.from({ length: 22 }, (_, i) =>
      i === 0
        ? preset(0, 0, 'HOME', homeMsgs)
        : i === 1
          ? preset(0, 1, variant === 'a' ? 'CRUNCH' : 'DRIVE', [{ data1: 1, channel: 1, type: 1, action: 1 }])
          : preset(0, i, ''),
    ),
    expPresetArray: Array.from({ length: 4 }, (_, i) => ({ ...preset(0, i, ''), isExp: true })),
  };
  const bank1 = { ...bank0, bankNumber: 1, bankName: 'LOOPER', presetArray: bank0.presetArray.map((p) => ({ ...p, msgArray: v1Msgs([]), shortName: '' })) };
  return {
    schemaVersion: 1,
    dumpType: 'allBanks',
    deviceModel: 4,
    downloadDate: '2026-10-31T12:00:00.000Z',
    hash: 123456,
    data: { bankArray: [bank0, bank1] },
  };
}

export const backupV2Bank = {
  dumpType: 'bank',
  data: {
    bankNumber: 2,
    bankName: 'TEXTURE',
    bankMsgArray: [],
    presetArray: [
      { presetNum: 0, shortName: 'HOLD', msgArray: [{ d1: 80, d2: 127, d3: 0, d4: 0, m: 0, c: 5, t: 2, a: 1, tg: 0, mi: '' }] },
    ],
    expPresetArray: [],
  },
};

export const backupV3 = {
  dumpType: 'allBanks',
  deviceModel: 4,
  data: {
    bankArray: [
      {
        bankName: 'X',
        presetArray: [
          { presetNum: 0, shortName: 'T', msgArray: [{ data: [35, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], m: 0, c: 6, t: 2, a: 2, tg: 0, mi: '' }] },
        ],
      },
    ],
  },
};
