// STAGE 02「地下導水路」の間取り（純粋なデータ。node でも読める。書き方は kit.mjs の頭）。北 = z-、東 = x+。
// 南の開始点 → 南トンネル36m（西に巡視員詰所） → 沈砂池18×18 → 東西の枝（分かれ道の先に弁室と行き止まりの古い弁室） → 北トンネル32m（奥に止水扉）
//  → 西の横穴（しゃがんで通る。白い丸が目印） → 配電室 → 止水扉の先の北トンネル12m、または旧水路（石積み、26m）の2つの道 → 水位調整室14×12 → 階段室（3折り、8m）
// 生きた弁は、東が北側の部屋・西が南側の部屋（左右で同じ向きにしない。水の音を聞いて選ぶ）

/** 弁。wheel=ハンドルの箱の中心, stand=回す人の立つ所, fall=水の落ちる所（生きた弁だけ） */
export const VALVES = [
  { id: 'valve_e', live: true, wheel: { x: 27.35, z: -5 }, stand: { x: 26.4, z: -5 }, fall: { x: 24, z: -8.4 } },
  { id: 'valve_w', live: true, wheel: { x: -27.35, z: 7 }, stand: { x: -26.4, z: 7 }, fall: { x: -24, z: 10.4 } },
  { id: 'dead_e', live: false, wheel: { x: 27.35, z: 7 }, stand: { x: 26.4, z: 7 } },
  { id: 'dead_w', live: false, wheel: { x: -27.35, z: -5 }, stand: { x: -26.4, z: -5 } },
];
/** 急流のトンネル（南へ押し戻す範囲） */
export const TORRENT = { x0: -2.6, x1: 2.6, z0: -52, z1: -8 };
/** 巡視日誌（詰所の机の上）/ 敵の無線機（東の死んだ弁室）/ 配電室の主幹（西の壁）/ 西へ抜ける横穴の口 / 北トンネルの止水扉 / 沈砂池の放流管の口（水の落ちる所） / 水位調整室の西の水門: ハンドルと、水の噴き出す所 */
export const POINTS = {
  log: { at: { x: -9.05, y: 0.86, z: 27.2 }, stand: { x: -8.35, z: 27.2 } },
  handset: { at: { x: 23.2, y: 1.16, z: 8.1 }, stand: { x: 22.1, z: 8.1 } },
  main: { o: [-17.5, 0, -31], stand: { x: -16.9, z: -30.9 } },
  hole: { x: -2.6, y: 0, z: -31, w: 1.3, h: 1.3 },
  sluice: { x: 0, z: -40, w: 2.6, h: 2.2 },
  pipe: { x: 7.5, y: 2.6, z: -7 },
  gate: { wheel: { x: -6.75, z: -57.6 }, stand: { x: -5.8, z: -57.6 }, out: { x: -6.2, z: -55.4 } },
};
/** 階段の下の端 → 上の端（順に上る） */
export const FLIGHTS = [
  { x0: -2, z0: -65.8, y0: 0, x1: -2, z1: -70, y1: 2.667 },
  { x0: 2, z0: -70, y0: 2.667, x1: 2, z1: -65.8, y1: 5.333 },
  { x0: 0, z0: -65.8, y0: 5.333, x1: 0, z1: -70, y1: 8 },
];

const side = s => {
  const X = (a, b) => s > 0 ? { x0: a, x1: b } : { x0: -b, x1: -a }, n = s > 0 ? 'e' : 'w';
  return [
    { id: 'branch_' + n, ...X(9, 17), z0: -0.8, z1: 2.8, h: 3.4 },
    { id: 'junction_' + n, ...X(17, 19.6), z0: -6, z1: 8, h: 3.4 },
    { id: 'room_' + n + 'n', ...X(19.6, 27.6), z0: -9, z1: -1, h: 3.6 },
    { id: 'room_' + n + 's', ...X(19.6, 27.6), z0: 3, z1: 11, h: 3.6 },
  ];
};
/** 犬走り（高さ0.5・幅1.0、トンネルの東側）。両端に低い踏み段を置き、歩いて上がれるようにする */
const walk = (z0, z1) => [
  { x: 2, z: (z0 + z1) / 2, w: 1, d: z1 - z0, h: 0.5, mat: 'concrete', kind: 'walkway' },
  { x: 2, z: z0 - 0.3, w: 1, d: 0.6, h: 0.2, mat: 'concrete', kind: 'step' },
  { x: 2, z: z1 + 0.3, w: 1, d: 0.6, h: 0.2, mat: 'concrete', kind: 'step' },
];
const low = (x, z, w, d, mat = 'wood') => ({ x, z, w, d, h: 1.1, mat, cover: 'low' });
const high = (x, z, w, d, h = 2.2, mat = 'metal') => ({ x, z, w, d, h, mat, cover: 'high' });

export const LAYOUT = {
  rooms: [
    { id: 'south', x0: -2.6, x1: 2.6, z0: 10, z1: 46, h: 4.6 },
    { id: 'basin', x0: -9, x1: 9, z0: -8, z1: 10, h: 7 },
    ...side(1), ...side(-1),
    // 巡視員詰所。トンネルの西の壁に口がある
    { id: 'hut', x0: -9.6, x1: -2.6, z0: 24, z1: 30, h: 2.9 },
    // 北トンネルは、止水扉の壁で2つに分かれる
    { id: 'north', x0: -2.6, x1: 2.6, z0: -40, z1: -8, h: 4.6 },
    { id: 'north2', x0: -2.6, x1: 2.6, z0: -52, z1: -40, h: 4.6 },
    // 横穴（敵は通れない）と配電室
    { id: 'culvert', x0: -8.6, x1: -2.6, z0: -31.75, z1: -30.25, h: 1.3, nav: false },
    { id: 'switch', x0: -17.6, x1: -8.6, z0: -35, z1: -27, h: 3.4 },
    // 旧水路（石積み）。途中の西側に、人の隠れられるくぼみ。北の端で東へ折れて、水位調整室の西の壁に出る
    { id: 'old', x0: -12.4, x1: -10, z0: -61, z1: -35, h: 2.7 },
    { id: 'nook', x0: -14.2, x1: -12.4, z0: -50, z1: -47.6, h: 2.3 },
    { id: 'oldE', x0: -10, x1: -7, z0: -61, z1: -58.6, h: 2.7 },
    { id: 'chamber', x0: -7, x1: 7, z0: -64, z1: -52, h: 9 },
    { id: 'stairwell', x0: -3, x1: 3, z0: -72, z1: -64, h: 11 },
  ],
  holes: [
    { x: 0, z: 10, w: 5.2, h: 4.6 }, { x: 0, z: -8, w: 5.2, h: 4.6 }, { x: 0, z: -52, w: 5.2, h: 4.6 },
    ...[1, -1].flatMap(s => [{ x: 9 * s, z: 1, w: 3.6, h: 3.4 }, { x: 17 * s, z: 1, w: 3.6, h: 3.4 }, { x: 19.6 * s, z: -3.5, w: 2 }, { x: 19.6 * s, z: 5.5, w: 2 }]),
    { x: 0, z: -64, w: 2.2, h: 2.4, door: 'hatch' },
    { x: -2.6, z: 27, w: 2, h: 2.05 },
    { x: POINTS.sluice.x, z: POINTS.sluice.z, w: POINTS.sluice.w, h: POINTS.sluice.h, door: 'sluice' },
    { x: POINTS.hole.x, z: POINTS.hole.z, w: POINTS.hole.w, h: POINTS.hole.h }, { x: -8.6, z: POINTS.hole.z, w: POINTS.hole.w, h: POINTS.hole.h },
    { x: -11.2, z: -35, w: 2, h: 2.1, door: 'oldgate' }, { x: -12.4, z: -48.8, w: 2, h: 2 }, { x: -10, z: -59.8, w: 2, h: 2.1 }, { x: -7, z: -59.8, w: 2, h: 2.1 },
  ],
  decks: [
    { id: 'land1', x0: -2.9, x1: 2.9, z0: -72, z1: -70, y: 2.667, rails: 's', gaps: [{ side: 's', a: -2.9, b: -1.1 }, { side: 's', a: 1.1, b: 2.9 }], nav: false },
    { id: 'land2', x0: -2.9, x1: 2.9, z0: -65.8, z1: -64.1, y: 5.333, rails: 'n', gaps: [{ side: 'n', a: -0.9, b: 0.9 }, { side: 'n', a: 1.1, b: 2.9 }], nav: false },
    { id: 'top', x0: -2.9, x1: 2.9, z0: -72, z1: -70, y: 8, rails: 's', gaps: [{ side: 's', a: -0.9, b: 0.9 }], nav: false },
  ],
  stairs: FLIGHTS.map(f => ({ ...f, w: 1.8 })),
  boxes: [
    ...walk(13, 43), ...walk(-37, -11),
    // 南トンネル・北トンネルの資材
    low(-1.8, 31, 1.3, 0.9), low(-1.8, 19, 1.3, 0.9), low(-1.8, -20, 1.3, 0.9), high(-2, -34, 1, 1.6), low(-1.8, -44, 1.3, 0.9),
    // 詰所: 机（日誌と灯り）・棚・長机。水に浸かっている
    { x: -9.1, z: 27.2, w: 0.7, d: 1.6, h: 0.74, mat: 'metal', kind: 'hutDesk' }, { x: -7.6, z: 24.4, w: 2.4, d: 0.5, h: 1.9, mat: 'metal', cover: 'high', kind: 'hutLocker' }, { x: -5.4, z: 29.2, w: 2, d: 0.7, h: 1.1, mat: 'wood', cover: 'low', kind: 'hutCrate' },
    // 配電室: 台の上の配電盤2列・変圧器・主幹（西の壁）
    { x: -14.3, z: -34.45, w: 3, d: 0.7, h: 2.2, mat: 'metal', cover: 'high', kind: 'board' }, { x: -13, z: -30.6, w: 0.8, d: 2.6, h: 2.1, mat: 'metal', cover: 'high', kind: 'board' }, { x: -10.3, z: -27.9, w: 1.8, d: 1.1, h: 1.5, mat: 'metal', cover: 'low', kind: 'trans' }, { x: -16.2, z: -27.8, w: 1.6, d: 0.8, h: 1.1, mat: 'wood', cover: 'low' },
    // 旧水路: 積み残しの石と木箱
    low(-10.6, -42.5, 0.8, 1.1), low(-11.9, -54.5, 0.7, 1.2),
    // 沈砂池の柱4本と低い資材
    ...[[-4, -3], [4, -3], [-4, 5], [4, 5]].map(([x, z]) => high(x, z, 1.2, 1.2, 7, 'concrete')),
    low(0, 1, 2.4, 0.8), low(-6.8, 1, 0.8, 2), low(6.8, -4, 0.8, 2), low(0, -5.6, 2, 0.8, 'metal'),
    // 弁室の資材
    ...[1, -1].flatMap(s => [low(23 * s, -4, 0.8, 1.8), low(23 * s, 8, 0.8, 1.8)]),
    // 水位調整室の盤と資材
    high(-4, -58.5, 0.8, 2.4), high(4, -57, 0.8, 2.4), low(-1.6, -55, 2.2, 0.8, 'metal'), low(2.4, -61, 2, 0.8, 'metal'), low(-4.6, -54.4, 1.6, 0.8),
    // 西の水門のハンドル・弁のハンドル（箱）と、階段の上の出口の扉
    { ...POINTS.gate.wheel, w: 0.3, d: 0.8, h: 1.6, mat: 'metal', kind: 's2_gate' },
    ...VALVES.map(v => ({ x: v.wheel.x, z: v.wheel.z, w: 0.3, d: 0.8, h: 1.6, mat: 'metal', kind: v.id })),
    { x: 0, z: -71.85, y: 8, w: 1.4, d: 0.1, h: 2.2, mat: 'door', kind: 'exit' },
  ],
  cyls: [],
  // 飾りで置いた物の当たり: 詰所の段ボールと椅子、水位調整室の壁の水門の枠（西・東）
  solids: [{ x: -3.35, z: 29.3, w: 0.9, d: 0.8, h: 0.9, mat: 'wood' }, { x: -7.9, z: 28.15, w: 0.4, d: 0.4, h: 0.9, rail: true }, { x: -6.75, z: -55.4, w: 0.34, d: 3.2, h: 4.9 }, { x: 6.75, z: -60.4, w: 0.34, d: 3.2, h: 4.9 }],
  water: [{ x0: -28, z0: -72, x1: 28, z1: 46 }],
};
