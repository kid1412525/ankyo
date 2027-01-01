// STAGE 05 緊急脱出の間取り（床 y=0 → 地上 y=20。北 = -z）。書き方は kit.mjs の頭の説明。
//  y=0  連絡通路（3×40、z -82..-42）と横の配管室（8×14）→ 斜路 20m（0→4）
//  y=4  01 の管理棟をそのまま（shift で y+4）。前室の北から上がり、階段室の西の壁から折り返し階段へ
//  y4→20 折り返し階段（2m ずつ8本）→ 地上の門
// 01 から外す物: 監視カメラ・シャッター（kind で外す）、隔壁の扉（穴だけ残す）。窓の縦格子は残す（窓から抜けて分かれ道を飛ばせないように）
import { shift, merge } from './kit.mjs';
import { LAYOUT as S1 } from './s1.mjs';

const office = shift({ ...S1, holes: S1.holes.map(({ door, ...o }) => o), boxes: S1.boxes.filter(b => !['camera', 'shutter'].includes(b.kind)) }, 0, 4, 0, 1);

/** 折り返し階段の寸法。k 本目は、k が偶数なら西の列を北へ、奇数なら東の列を南へ 2m 上がる */
export const STAIR = { n: 8, rise: 2, base: 4, west: -22.8, east: -19.7, w: 2.6, zN: 15.2, zS: 19.8, x0: -24.4, x1: -18, z0: 13, z1: 22 };
const stairs = Array.from({ length: STAIR.n }, (_, k) => { const x = k % 2 ? STAIR.east : STAIR.west, a = k % 2 ? STAIR.zN : STAIR.zS, b = k % 2 ? STAIR.zS : STAIR.zN; return { x0: x, z0: a, y0: STAIR.base + k * STAIR.rise, x1: x, z1: b, y1: STAIR.base + (k + 1) * STAIR.rise, w: STAIR.w }; });
/** 踊り場（1=北の y6 … 8=南の y20） */
const landings = Array.from({ length: STAIR.n }, (_, i) => { const k = i + 1; return { id: `land${k}`, x0: STAIR.x0, x1: STAIR.x1, z0: k % 2 ? STAIR.z0 : STAIR.zS, z1: k % 2 ? STAIR.zN : STAIR.z1, y: STAIR.base + k * STAIR.rise, rails: '', nav: false }; });

export const POINTS = {
  start: { x: -15, y: 0, z: -80, yaw: Math.PI },
  /** J1: 天井が落ちる所と、落ち始める時の位置 */
  fall: { x: -15, z: -63, trigger: -73 },
  rampBottom: { x: -15, z: -42.6 }, rampTop: { x: -15, z: -20.5 },
  /** J2: 中央管理室の東の扉（沈んだ時は塞がる） */
  eastDoor: { x: 15, z: -9 },
  /** J2b の、垂れ下がった配線（電気室→監視室の扉。下端 1.52m: しゃがんで抜ける） */
  rack: { x: 3, z: 1 },
  stairDoor: { x: -18, z: 20.7 },
  gate: { x: -14, z: 38 }, exit: { x: -14, y: 20, z: 42 },
};

const own = {
  rooms: [
    { id: 'tunnel', x0: -16.5, x1: -13.5, z0: -82, z1: -42, h: 3.2, walls: 'nwe' },
    { id: 'pipes', x0: -24.5, x1: -16.5, z0: -70, z1: -56, h: 3.2 },
    { id: 'ramp', x0: -16.5, x1: -13.5, z0: -42, z1: -22, h: 7.4, walls: 'we', nav: false },
    { id: 'shaft', x0: STAIR.x0, x1: STAIR.x1, z0: STAIR.z0, z1: STAIR.z1, y: 4, lv: 1, h: 19, ceil: false, nav: false },
    { id: 'yard', x0: -28, x1: -4, z0: 22, z1: 38, y: 20, lv: 2, h: 2.2, ceil: false },
    { id: 'road', x0: -18, x1: -10, z0: 38, z1: 46, y: 20, lv: 2, h: 2.2, ceil: false, walls: 'swe' },
  ],
  holes: [
    { x: -16.5, z: -68, w: 2, h: 2.4 }, { x: -16.5, z: -58, w: 2, h: 2.4 },
    { x: -15, z: -22, w: 2.8, y: 4, h: 2.8 },
    { x: -18, z: 20.7, w: 2, y: 4, h: 2.4 },
    { x: STAIR.east, z: 22, w: 2.4, y: 20, h: 2.8 },
    { x: -14, z: 38, w: 6, y: 20, h: 2.2 },
  ],
  stairs: [{ x0: -15, z0: -42, y0: 0, x1: -15, z1: -22, y1: 4, w: 2.8, mat: 'concrete', rails: false }, ...stairs],
  decks: landings,
  boxes: [
    { x: -15, z: -42, w: 3.2, d: 0.2, y: 3.2, h: 4.2, mat: 'concrete' },   // 斜路の口の上の壁
    // 配管室
    { x: -20.5, z: -67, w: 3.2, d: 1, h: 1.1, cover: 'low', kind: 'pipes' }, { x: -20, z: -59.5, w: 1, d: 3, h: 2.1, cover: 'high', kind: 'pipes' }, { x: -23.4, z: -63, w: 1.2, d: 4, h: 1.2, cover: 'low', kind: 'pump' },
    // J1 の瓦礫、J2 の塞がる所、垂れた配線（いずれも台本が入れ外しする）
    { x: -15, z: -63, w: 3, d: 1.6, h: 3.2, mat: 'concrete', kind: 'rubble', id: 'fall1' },
    { x: 15, z: -9, w: 0.7, d: 2.2, y: 4, h: 2.2, mat: 'concrete', kind: 'rubble', id: 'eastfall' },
    { x: 3, z: 1, w: 0.16, d: 2.2, y: 5.52, h: 0.68, kind: 'cable', id: 'rack' },
    // 地上
    { x: -22, z: 31, w: 3, d: 1.2, y: 20, h: 1.1, cover: 'low', mat: 'concrete' }, { x: -8, z: 29, w: 1.2, d: 3, y: 20, h: 1.1, cover: 'low', mat: 'concrete' },
  ],
  water: [{ x0: -28, x1: 18, z0: -82, z1: 38 }],
};

export const LAYOUT = { ...merge(own, office), points: POINTS };
