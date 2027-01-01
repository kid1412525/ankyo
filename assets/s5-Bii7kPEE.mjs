// STAGE 05 緊急脱出の間取り（床 y=0 → 地上 y=20。北 = -z）。書き方は kit.mjs の頭の説明。
//  y=0  連絡通路（3×40、z -82..-42）→ 横の配管室（8×14）→ 防水扉 → 沈砂室（8×12）→ 連絡通路の南の端 → 斜路 20m（0→4）
//  y=4  管理棟（s5_office.mjs = 01 の形の写しを y+4 で）。前室の北から上がり、階段室の西の壁から折り返し階段へ。05 だけの部屋: 更衣室（装備室の西）
//  y4→20 折り返し階段（2m ずつ8本）。5本目（y 12→14）は落ちる → 南の換気機械室（y=12、20×16、高さ 6.8、足場 y=16）を回って、y=16 の踊り場へ戻る → 鉄の扉 → 地上の門
// 管理棟から外す物: 監視カメラ・隔壁の扉（穴だけ残す）。窓の縦格子は残す（窓から抜けて分かれ道を飛ばせないように）
import { shift, merge } from './kit.mjs';
import { LAYOUT as OFFICE } from './s5_office.mjs';

/** 05 で動かす・外す物: 装備室の西のロッカー1つ（破れる壁の前）、階段室の瓦礫（更衣室から出る口の前を空ける） */
const moved = b => b.kind === 'locker' && b.x === -7.6 && b.z === 12.4 || b.kind === 'rubble' && b.x === -13.2 ? [] : b.kind === 'rubble' && b.x === -15 ? [{ ...b, x: -16.1, w: 3.4 }] : [b];
const office = shift({ ...OFFICE, boxes: OFFICE.boxes.flatMap(moved) }, 0, 4, 0, 1);

/** 折り返し階段の寸法。k 本目は、k が偶数なら西の列を北へ、奇数なら東の列を南へ 2m 上がる。fall = 落ちる1本 */
export const STAIR = { n: 8, rise: 2, base: 4, west: -22.8, east: -19.7, w: 2.6, zN: 15.2, zS: 19.8, x0: -24.4, x1: -18, z0: 13, z1: 22, fall: 4 };
const stairs = Array.from({ length: STAIR.n }, (_, k) => { const x = k % 2 ? STAIR.east : STAIR.west, a = k % 2 ? STAIR.zN : STAIR.zS, b = k % 2 ? STAIR.zS : STAIR.zN; return { x0: x, z0: a, y0: STAIR.base + k * STAIR.rise, x1: x, z1: b, y1: STAIR.base + (k + 1) * STAIR.rise, w: STAIR.w, ...(k === STAIR.fall ? { id: 'flight', mover: 'flight' } : {}) }; });
/** 踊り場（1=北の y6 … 8=南の y20） */
const landings = Array.from({ length: STAIR.n }, (_, i) => { const k = i + 1; return { id: `land${k}`, x0: STAIR.x0, x1: STAIR.x1, z0: k % 2 ? STAIR.z0 : STAIR.zS, z1: k % 2 ? STAIR.zN : STAIR.z1, y: STAIR.base + k * STAIR.rise, rails: '', nav: false }; });

export const POINTS = {
  start: { x: -15, y: 0, z: -80, yaw: Math.PI },
  /** J1: 天井が落ちる所と、落ち始める時の位置 */
  fall: { x: -15, z: -63, trigger: -73 },
  /** 配管室: 噴き出す水を止める弁、水の当たる範囲、防水扉 */
  valve: { x: -24.1, z: -59 }, jet: { x0: -22.4, x1: -16.5, z0: -58.3, z1: -56 }, bulk: { x: -19.2, z: -56 },
  sumpDoor: { x: -16.5, z: -47 },
  rampBottom: { x: -15, z: -42.6 }, rampTop: { x: -15, z: -20.5 },
  /** J2: 中央管理室の東の扉（沈んだ時は塞がる） */
  eastDoor: { x: 15, z: -9 },
  /** J2b の、垂れ下がった配線（電気室→監視室の扉。下端 1.52m: しゃがんで抜ける） */
  rack: { x: 3, z: 1 },
  /** 監視室の主幹（01 で切った物を、もう一度入れる）と、南廊下のシャッター */
  main: { x: 6, z: 5.7 }, shutter: { x: 1, z: 16.8 },
  /** J3: 南廊下の天井が落ちる所と、落ち始める時の位置。装備室の破れる壁 */
  south: { x: -7.6, z: 16.8, trigger: -0.6 }, plug: { x: -8, z: 12.4 },
  stairDoor: { x: -18, z: 20.7 },
  /** 換気機械室（y=12）: 入口、手押しの油圧ポンプ、上げるシャッター、足場へ上がる階段、足場から階段へ戻る口（y=16） */
  ventDoor: { x: -23.3, z: 22 }, jack: { x: -17.5, z: 30.8 }, ventShut: { x: -17, z: 34 }, ventStair: { x: -9.2, z0: 36.4, z1: 28.4 }, ventOut: { x: -21.6, z: 22 },
  topDoor: { x: STAIR.east, z: 22 },
  gate: { x: -14, z: 38 }, exit: { x: -14, y: 20, z: 42 },
};
const P = POINTS, V = 12, C = 16; // V=換気機械室の床 C=その足場

const own = {
  rooms: [
    { id: 'tunnel', x0: -16.5, x1: -13.5, z0: -82, z1: -42, h: 3.2, walls: 'nwe' },
    { id: 'pipes', x0: -24.5, x1: -16.5, z0: -70, z1: -56, h: 3.2 },
    { id: 'sump', x0: -24.5, x1: -16.5, z0: -56, z1: -44, h: 4.2 },
    { id: 'ramp', x0: -16.5, x1: -13.5, z0: -42, z1: -22, h: 7.4, walls: 'we', nav: false },
    { id: 'change', x0: -14.4, x1: -8, z0: 8, z1: 14, y: 4, lv: 1, h: 2.8 },   // 更衣室
    { id: 'shaft', x0: STAIR.x0, x1: STAIR.x1, z0: STAIR.z0, z1: STAIR.z1, y: 4, lv: 1, h: 19, ceil: false, nav: false },
    { id: 'vent', x0: -28, x1: -17, z0: 22, z1: 38, y: V, lv: 2, h: 6.8 }, { id: 'vent2', x0: -17, x1: -8, z0: 22, z1: 38, y: V, lv: 2, h: 6.8 },
    { id: 'yard', x0: -28, x1: -4, z0: 22, z1: 38, y: 20, lv: 3, h: 2.2, ceil: false },
    { id: 'road', x0: -18, x1: -10, z0: 38, z1: 46, y: 20, lv: 3, h: 2.2, ceil: false, walls: 'swe' },
  ],
  holes: [
    { x: -16.5, z: -68, w: 2, h: 2.4 }, { x: P.bulk.x, z: P.bulk.z, w: 2.2, h: 2.3, door: 's5_bulk' }, { x: -16.5, z: P.sumpDoor.z, w: 2, h: 2.4 },
    { x: -15, z: -22, w: 2.8, y: 4, h: 2.8 },
    { x: P.plug.x, z: P.plug.z, w: 2, y: 4, h: 2.2, style: 'raw' }, { x: -12.6, z: 14, w: 1.8, y: 4, h: 2.2 },
    { x: -18, z: 20.7, w: 2, y: 4, h: 2.4 },
    // 階段の南の壁: 換気機械室の入口（y=12）、足場からの戻り口（y=16）、地上の鉄の扉（y=20）。高さが違っても、横の範囲を重ねない（kit は1か所に1つだけ開ける）
    { x: P.ventDoor.x, z: 22, w: 1.6, y: V, h: 2.2 }, { x: P.ventOut.x, z: 22, w: 1.5, y: C, h: 2.2, style: 'frame' }, { x: STAIR.east, z: 22, w: 2.2, y: 20, h: 2.3, door: 's5_top' },
    { x: -17, z: P.ventShut.z, w: 2.4, y: V, h: 2.4, door: 's5_shut' }, { x: -17, z: 25.2, w: 1.5, y: C, h: 2.2, style: 'frame' },
    { x: -14, z: 38, w: 6, y: 20, h: 2.2 },
  ],
  stairs: [{ x0: -15, z0: -42, y0: 0, x1: -15, z1: -22, y1: 4, w: 2.8, mat: 'concrete', rails: false }, ...stairs, { x0: P.ventStair.x, z0: P.ventStair.z0, y0: V, x1: P.ventStair.x, z1: P.ventStair.z1, y1: C, w: 1.4 }],
  decks: [...landings,
    { id: 'catE', x0: -10.1, x1: -8.1, z0: 24.4, z1: 28.4, y: C, rails: 'nesw', gaps: [{ side: 's', a: -9.95, b: -8.45 }, { side: 'w', a: 24.4, b: 26 }], nav: false },
    { id: 'catN', x0: -17, x1: -10.1, z0: 24.4, z1: 26, y: C, rails: 'ns', nav: false },
    { id: 'catN2', x0: -22.5, x1: -17, z0: 24.4, z1: 26, y: C, rails: 'nsw', gaps: [{ side: 'n', a: -22.5, b: -20.7 }], nav: false, posts: [-20.4, -17.12] },
    { id: 'catD', x0: -22.5, x1: -20.7, z0: 22.1, z1: 24.4, y: C, rails: 'we', nav: false, posts: [] },
  ],
  boxes: [
    { x: -15, z: -42, w: 3.2, d: 0.2, y: 3.2, h: 4.2, mat: 'concrete' },   // 斜路の口の上の壁
    // 配管室
    { x: -20.5, z: -67, w: 3.2, d: 1, h: 1.1, cover: 'low', kind: 'pipes' }, { x: -20, z: -61, w: 1, d: 2.6, h: 2.1, cover: 'high', kind: 'pipes' }, { x: -23.4, z: -63.4, w: 1.2, d: 4, h: 1.2, cover: 'low', kind: 'pump' },
    { x: -24.25, z: P.valve.z, w: 0.3, d: 0.8, h: 1.6, kind: 'valve5', id: 'valvebox' },
    // 沈砂室: 沈砂槽（柵で囲った鉄の箱）、揚砂ポンプ、資材
    { x: -22.6, z: -51.4, w: 2.6, d: 4.4, h: 1.5, cover: 'high', kind: 'grit', id: 'grit' }, { x: -18.2, z: -51.2, w: 1.1, d: 1.9, h: 1.1, cover: 'low', kind: 'pump' }, { x: -19.6, z: -44.9, w: 2.2, d: 1.1, h: 1.1, cover: 'low', mat: 'wood', kind: 'crate' },
    // 台本が入れ外しする物: J1 の瓦礫、J2 の塞がる所、垂れた配線、南廊下のシャッター、J3 の瓦礫、破れる壁
    { x: P.fall.x, z: P.fall.z, w: 3, d: 1.6, h: 3.2, mat: 'concrete', kind: 'rubble', id: 'fall1' },
    { x: P.eastDoor.x, z: P.eastDoor.z, w: 0.7, d: 2.2, y: 4, h: 2.2, mat: 'concrete', kind: 'rubble', id: 'eastfall' },
    { x: P.rack.x, z: P.rack.z, w: 0.16, d: 2.2, y: 5.52, h: 0.68, kind: 'cable', id: 'rack' },
    { x: P.shutter.x, z: P.shutter.z, w: 0.14, d: 2.4, y: 4, h: 2.8, kind: 'roller', id: 'roller' },
    { x: P.south.x, z: P.south.z, w: 1.5, d: 2.4, y: 4, h: 2.8, mat: 'concrete', kind: 'rubble', id: 'southfall' },
    { x: P.plug.x, z: P.plug.z, w: 0.2, d: 2, y: 4, h: 2.2, mat: 'concrete', kind: 'plug', id: 'plug' },
    // 更衣室
    { x: -11, z: 8.5, w: 3.6, d: 0.55, y: 4, h: 1.8, cover: 'high', kind: 'locker' }, { x: -13.9, z: 11, w: 0.55, d: 2.6, y: 4, h: 1.8, cover: 'high', kind: 'locker' },
    // 換気機械室: 大きい送風機2台、盤、資材。手押しの油圧ポンプの箱
    { x: -24.6, z: 30.4, w: 3.2, d: 5, y: V, h: 3.2, cover: 'high', kind: 'blower', id: 'blower1', face: 'e' }, { x: -13.2, z: 29.6, w: 3, d: 4.6, y: V, h: 3.2, cover: 'high', kind: 'blower', id: 'blower2', face: 'e' },
    { x: -20.4, z: 27.6, w: 1.6, d: 0.9, y: V, h: 1.1, cover: 'low', mat: 'wood', kind: 'crate' }, { x: -21.6, z: 37.3, w: 3.2, d: 0.9, y: V, h: 2, cover: 'high', kind: 'switchboard' }, { x: -12.6, z: 35.6, w: 1.8, d: 0.9, y: V, h: 1.1, cover: 'low', mat: 'wood', kind: 'crate' },
    { x: -17.3, z: P.jack.z, w: 0.4, d: 0.9, y: V, h: 1.5, kind: 'jackbox', id: 'jackbox' },
    // 地上
    { x: -22, z: 31, w: 3, d: 1.2, y: 20, h: 1.1, cover: 'low', mat: 'concrete' }, { x: -8, z: 29, w: 1.2, d: 3, y: 20, h: 1.1, cover: 'low', mat: 'concrete' },
  ],
  // 飾りで置いた物の当たり（寸法は blender/stages/s5.py）
  solids: [
    ...[[-16.95, -45, 0], [-17.6, -44.5, 0], [-17, -65.6, 0], [-17.05, -64.9, 0], [-27.4, 23, V], [-27.4, 23.7, V], [-16.4, 23.1, V], [-4.55, 35.9, 20], [-4.5, 35.2, 20]].map(([x, z, y]) => ({ x, z, r: 0.29, h: 0.88, y })),
    ...[[-24, -45, 0.6, 1, 0, 0.8], [-17.1, -61.4, 0.5, 0.9, 0, 0.7], [-27.3, 36.6, 0.7, 1.3, V, 1], [-8.8, 23, 0.6, 1.1, V, 0.8], [-4.6, 33.2, 0.7, 1.4, 20, 0.9]].map(([x, z, w, d, y, h]) => ({ x, z, w, d, h, y, mat: 'wood' })),
    { x: -26.9, z: 36.6, w: 0.4, d: 0.4, h: 1.4, y: 20, rail: true }, { x: -15, z: -81.7, w: 2.3, d: 0.4, h: 2.4 },
    // 立ち管
    ...[[-18.63, -69.45, 0.45, 0.7], [-21.38, -69.55, 0.45, 0.5], [-16.9, -57.13, 0.38, 0.45], [-21.81, -56.4, 0.35, 0.35], [-21.31, -56.4, 0.35, 0.35], [-24.13, -69, 0.24, 0.24], [-24.13, -65.75, 0.24, 0.24], [-24.13, -57, 0.24, 0.24]].map(([x, z, w, d]) => ({ x, z, w, d, h: 2.4 })),
    // 足場の柱、折り返し階段の下の行き止まり（踊り場の下）
    ...[[-20.38, 26], [-20.38, 24.5], [-10, 28.25], [-13.5, 26], [-10.25, 26], [-13.5, 24.5], [-10.13, 24.5]].map(([x, z]) => ({ x, z, w: 0.2, d: 0.2, h: C - V - 0.2, y: V })),
    { x: -19.7, z: 14.7, w: 3.3, d: 3.4, h: 1.95, y: 4, rail: true },
    // 折り返し階段の、上りと下りの間の柱。地上の柱、瓦礫の山
    { x: -21.2, z: 19.85, w: 0.1, d: 0.12, h: 14, y: 4, rail: true }, { x: -21.2, z: 15.15, w: 0.1, d: 0.12, h: 10, y: 6, rail: true }, { x: -17.9, z: 37.4, w: 0.18, d: 0.18, h: 5.5, y: 20 },
    { x: -27.3, z: 24.2, w: 1, d: 0.8, h: 0.5, y: 20, mat: 'concrete' }, { x: -18.4, z: 22.95, w: 0.6, d: 0.5, h: 0.7, y: V, mat: 'concrete' },
  ],
  water: [{ x0: -28, x1: 18, z0: -82, z1: 38 }],
};

export const LAYOUT = { ...merge(own, office), points: POINTS };
