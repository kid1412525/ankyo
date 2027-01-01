// STAGE 05 の管理棟（y=4）の元の形。STAGE 01 の間取り（2027-01-01 の形）の写し。
// 01 の側で部屋や物を足しても、05 の道・敵・焼いた絵が変わらないように、ここに分けて持つ。05 だけの変更は s5.mjs で重ねる。高さは床 0 のまま書き、s5.mjs が y+4 へ上げる。
const room = (id, x0, x1, z0, z1, h) => ({ id, x0, x1, z0, z1, h });
export const ROOMS = [
  room('stairwell', -18, -11, 14, 22, 3.2),   // 1 階段室（開始。上は瓦礫で塞がる）
  room('south', -11, 15, 15.6, 18, 2.8),      // 2 南廊下
  room('gear', -8, 0, 8, 15.6, 2.8),          // 3 装備室
  room('store', 2, 12, 8, 15.6, 2.8),         // 4 倉庫
  room('east', 15, 17.4, -14, 18, 2.8),       // 5 東廊下
  room('monitor', 3, 15, -4, 6, 3.2),         // 6 監視室
  room('electric', -12, 3, -4, 6, 3.2),       // 7 電気室
  room('west', -14.4, -12, -14, 6, 2.8),      // 8 西廊下（裏道）
  room('control', -12, 15, -18, -4, 4.2),     // 9 中央管理室
  room('lock', -18, -12, -22, -14, 3.2),      // 10 隔壁前室
];

const door = (x, z, w = 2, h = 2.2) => ({ x, z, w, h });
/** 監視室・電気室から中央管理室を見通す窓（下端 1.0m、上端 2.3m） */
export const WINDOWS = [7, 11, -7, -2].map(x => ({ x, z: -4, w: 3, y: 1.0, h: 1.3 }));
export const HOLES = [
  door(-11, 16.8), door(15, 16.8),           // 階段室→南廊下→東廊下
  door(-4, 15.6), door(7, 15.6),             // 装備室・倉庫
  door(15, 1), door(3, 1), door(-12, 1),     // 東廊下→監視室→電気室→西廊下
  door(15, -9), door(-12, -9),               // 中央管理室（正面と裏）
  { x: -12, z: -16, w: 2.2, h: 2.3 },        // 隔壁（01 で開けたまま）
  ...WINDOWS,
];
// 窓の縦格子。これが無いと、下端 1.0m の窓を乗り越えられる（間隔 0.6m < 体の幅 0.68m）
const mullions = WINDOWS.flatMap(o => [-0.9, -0.3, 0.3, 0.9].map(d => ({ x: o.x + d, z: o.z, w: 0.08, d: 0.08, h: o.h, y: o.y, kind: 'mullion' })));

const low = (x, z, w, d, kind, h = 1.1, mat = 'wood') => ({ x, z, w, d, h, cover: 'low', mat, kind });
const high = (x, z, w, d, kind, h = 2.0, mat = 'metal') => ({ x, z, w, d, h, cover: 'high', mat, kind });

export const BOXES = [
  ...mullions,
  // 1 階段室: 北側は崩れた階段の瓦礫
  { x: -15, z: 14.85, w: 5.6, d: 1.3, h: 1.7, mat: 'concrete', kind: 'rubble' }, { x: -16.9, z: 16.1, w: 1.8, d: 1.2, h: 0.9, mat: 'concrete', kind: 'rubble' }, { x: -13.2, z: 15.9, w: 1.2, d: 0.8, h: 0.5, mat: 'concrete', kind: 'rubble' },
  // 3 装備室
  high(-7.6, 10, 0.6, 1.6, 'locker'), high(-7.6, 12.4, 0.6, 1.6, 'locker'), low(-4.2, 10.6, 2, 0.9, 'table', 1.0),
  // 4 倉庫
  high(4.6, 11.4, 0.7, 3, 'shelf', 2.2), high(9.2, 11.4, 0.7, 3, 'shelf', 2.2), low(11, 14, 1.2, 1.2, 'crate'),
  // 5 東廊下（壁際の棚）
  low(17.05, -2.5, 0.45, 1.4, 'cabinet', 1.1, 'metal'),
  // 6 監視室
  { x: 6, z: 5.8, w: 1.1, d: 0.2, h: 1.8, kind: 'camPanel' }, low(10.4, 5.5, 4, 0.6, 'monitorDesk', 1.0, 'metal'), high(6.4, 3.1, 2.6, 0.6, 'rack'), low(10, -0.8, 1.8, 0.8, 'desk'), high(13.9, -3.3, 1.6, 0.7, 'locker'),
  // 7 電気室
  high(-7.5, 0.4, 0.8, 4, 'switchboard', 2.1), high(-2.5, 2.8, 4, 0.8, 'switchboard', 2.1), low(-2.2, -1.6, 1.2, 1.2, 'transformer', 1.1, 'metal'), high(-10.9, 4.9, 1.4, 1.2, 'switchboard'),
  // 8 西廊下
  low(-14.1, -3.5, 0.45, 1.4, 'cabinet', 1.1, 'metal'),
  // 9 中央管理室
  low(-6.5, -9.2, 2.4, 0.9, 'desk'), low(-1, -9.6, 2.4, 0.9, 'desk'), low(7.5, -9.4, 2.4, 0.9, 'desk'), low(-3.5, -13.2, 2.4, 0.9, 'desk'), low(5.5, -13, 2.4, 0.9, 'desk'),
  high(-9, -12.8, 1, 1, 'cabinet'), high(11.2, -11.8, 1, 1.8, 'cabinet'), high(2.2, -7, 1.4, 0.7, 'cabinet'),
  { x: 1.5, z: -17.55, w: 2.4, d: 0.6, h: 1.1, kind: 'console' },
];

// 飾りで置いた物の当たり（寸法は blender/stages/s5_office.py）。椅子・作業灯・手すりは体だけを止める
const S = (x, z, w, d, h, o) => ({ x, z, w, d, h, ...o }), wood = { mat: 'wood' }, soft = { rail: true };
const chair = (x, z, y = 0) => S(x, z, 0.4, 0.4, 0.9, { y, rail: true }), lamp = (x, z, y = 0) => S(x, z, 0.4, 0.4, 1.4, { y, rail: true }), drum = (x, z, y = 0) => ({ x, z, r: 0.29, h: 0.88, y });
export const SOLIDS = [
  S(-5.6, -17.62, 2.4, 0.42, 1.9), S(-9.2, -17.62, 2.0, 0.42, 1.8), S(10.4, -17.62, 1.8, 0.42, 1.8), S(14.72, 4.6, 0.45, 1.4, 1.8),
  S(-11.75, 21.4, 0.8, 0.6, 0.9, wood), S(13.9, 15.98, 1.3, 0.55, 0.62, wood), S(-6.9, 8.6, 1.0, 0.7, 1.1, { ...wood, rot: 0.2 }), S(7.0, 8.55, 1.5, 0.7, 1.2, wood), S(2.55, 13.9, 0.6, 1.2, 0.9, wood), drum(2.55, 8.6), drum(3.25, 8.55), drum(2.6, 9.3),
  S(-15.6, -20.3, 1.0, 0.2, 1.0), S(-15.62, -18.88, 0.46, 0.2, 1.1, soft), S(4.3, -5.75, 0.7, 0.8, 0.6, { mat: 'concrete' }), ...[[-7.1, -8.15], [-1.5, -8.6], [6.9, -8.4], [-4.1, -12.2], [4.9, -12.0], [11.2, 4.75], [-9.6, 17.35]].map(([x, z]) => chair(x, z)),
];

export const LAYOUT = { rooms: ROOMS, holes: HOLES, boxes: BOXES, solids: SOLIDS };
