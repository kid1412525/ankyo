// STAGE 01 地下管理棟の間取り（x -18..18、z -22..22、床 y=0、北 = -z）。書き方は kit.mjs の頭の説明。
// 部屋は「まとまり」ごとに分けて持つ。
//  LAYOUT … 事務所のまとまり。STAGE 05 は shift(LAYOUT, 0, 4, 0, 階) で、同じ間取りを y+4 で使う（ここを変えると 05 も変わる）
//  EXTRA  … STAGE 01 だけの部屋（給気機械室・保管庫・宿直室・更衣室・発電機室）
//  FULL   … STAGE 01 の全体 = LAYOUT に 01 だけの扉を付け、EXTRA を足した物。ゲーム・焼き・試験はこれを使う
// points（開始・盤・カメラ・出口など）は計算と Blender が読む点。shift() は points を動かさないので、使い回す側で足すこと。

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
  { x: -12, z: -16, w: 2.2, h: 2.3, door: 'bulkhead' }, // 隔壁
  ...WINDOWS,
];
// 窓の縦格子。これが無いと、下端 1.0m の窓を乗り越えられる（間隔 0.6m < 体の幅 0.68m）
const mullions = WINDOWS.flatMap(o => [-0.9, -0.3, 0.3, 0.9].map(d => ({ x: o.x + d, z: o.z, w: 0.08, d: 0.08, h: o.h, y: o.y, kind: 'mullion' })));

const low = (x, z, w, d, kind, h = 1.1, mat = 'wood') => ({ x, z, w, d, h, cover: 'low', mat, kind });
const high = (x, z, w, d, kind, h = 2.0, mat = 'metal') => ({ x, z, w, d, h, cover: 'high', mat, kind });

export const POINTS = {
  start: { x: -14.5, y: 0, z: 19.5, yaw: -1.2 },
  /** 南廊下の半開きのシャッター。下端 1.52m（立つと当たり、しゃがむと通れる。敵と経路の升には当たらない高さ） */
  shutter: { x: 1, y: 1.52, z: 16.8 },
  camPanel: { at: { x: 6, y: 1.3, z: 5.72 }, stand: { x: 6, z: 5.05 } },
  console: { at: { x: 1.5, y: 1.15, z: -17.3 }, stand: { x: 1.5, z: -16.6 } },
  bulkhead: { at: { x: -12, y: 1.3, z: -16 }, stand: { x: -11.1, z: -16 } },
  hatch: { x: -15.6, y: 1.0, z: -19.5 },
  /** 監視カメラ。yaw は首振りの中心の向き（0=北）。sweep は左右への振れ（ラジアン） */
  cameras: [
    { x: 16.2, y: 2.55, z: -13.7, yaw: Math.PI, sweep: 0.52, phase: 0 },        // 東廊下の北の端から南を見る
    { x: -13.2, y: 2.55, z: 5.7, yaw: 0, sweep: 0.52, phase: 2.6 },             // 西廊下の南の端から北を見る
    { x: -11.65, y: 3.6, z: -4.35, yaw: -Math.PI / 4, sweep: 0.52, phase: 4.1 }, // 中央管理室の南西の角から
  ],
};

export const BOXES = [
  // シャッター
  { x: POINTS.shutter.x, z: POINTS.shutter.z, w: 0.14, d: 2.2, y: POINTS.shutter.y, h: 2.8 - POINTS.shutter.y, kind: 'shutter' },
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
  { x: POINTS.console.at.x, z: -17.55, w: 2.4, d: 0.6, h: 1.1, kind: 'console' },
  // 監視カメラ（撃つと壊れる）
  ...POINTS.cameras.map((c, i) => ({ x: c.x, z: c.z, w: 0.3, d: 0.3, y: c.y - 0.13, h: 0.26, kind: 'camera', id: `camera${i + 1}` })),
];

// 飾りで置いた物の当たり（寸法は blender/stages/s1.py）。椅子・作業灯・手すりは体だけを止める
const S = (x, z, w, d, h, o) => ({ x, z, w, d, h, ...o }), wood = { mat: 'wood' }, soft = { rail: true };
const chair = (x, z, y = 0) => S(x, z, 0.4, 0.4, 0.9, { y, rail: true }), lamp = (x, z, y = 0) => S(x, z, 0.4, 0.4, 1.4, { y, rail: true }), drum = (x, z, y = 0) => ({ x, z, r: 0.29, h: 0.88, y });
export const SOLIDS = [
  // 壁ぎわの棚・戸棚・ロッカー
  S(-5.6, -17.62, 2.4, 0.42, 1.9), S(-9.2, -17.62, 2.0, 0.42, 1.8), S(10.4, -17.62, 1.8, 0.42, 1.8), S(-0.36, 11.2, 0.45, 2.4, 1.9), S(-0.36, 14.2, 0.5, 1.2, 1.8), S(11.7, 10.7, 0.45, 2.0, 1.9), S(14.72, 4.6, 0.45, 1.4, 1.8),
  // 段ボール・ドラム缶・瓦礫のはみ出し
  S(-11.75, 21.4, 0.8, 0.6, 0.9, wood), S(13.9, 15.98, 1.3, 0.55, 0.62, wood), S(-6.9, 8.6, 1.0, 0.7, 1.1, { ...wood, rot: 0.2 }), S(7.0, 8.55, 1.5, 0.7, 1.2, wood), S(2.55, 13.9, 0.6, 1.2, 0.9, wood), S(2.2, -3.4, 0.9, 0.6, 0.6, wood),
  drum(2.55, 8.6), drum(3.25, 8.55), drum(2.6, 9.3), S(-14.9, 15.75, 2.2, 0.6, 0.8, { mat: 'concrete' }),
  // 作業灯、昇降口の開いたふたと手すり
  lamp(-16.9, 17.9), lamp(-5.4, 14.6), lamp(-9.9, -16.6), lamp(-16.9, -21.3), S(-15.6, -20.3, 1.0, 0.2, 1.0), S(-15.62, -18.88, 0.46, 0.2, 1.1, soft),
  // 椅子、ロッカーの半開きの扉
  ...[[-7.1, -8.15], [-5.8, -8.3], [-1.5, -8.6], [-0.3, -8.4], [6.9, -8.4], [8.2, -8.2], [-4.1, -12.2], [-2.9, -12.0], [4.9, -12.0], [6.2, -11.8], [-9.6, 17.35], [9.2, 4.75], [11.2, 4.75], [10.3, 0.05]].map(([x, z]) => chair(x, z)), S(-7.12, 9.63, 0.36, 0.2, 1.8, soft),
];

export const LAYOUT = { rooms: ROOMS, holes: HOLES, boxes: BOXES, solids: SOLIDS, points: POINTS };

// ================================================================ ここから下は STAGE 01 だけ
const EXTRA_ROOMS = [
  room('intake', -27, -18, 14, 22, 4.2),      // 給気機械室（開始。換気の縦坑の底）
  room('armory', -11.4, -8, 8, 13.4, 2.8),    // 保管庫（装備室の奥。金網の扉に南京錠）
  room('duty', 17.4, 25.4, 5, 13, 2.8),       // 宿直室
  room('change', 17.4, 25.4, -2, 5, 2.8),     // 更衣室（宿直室とつながる。東廊下へ、もう1つの口）
  room('gen', -24.4, -14.4, -6, 6, 3.6),      // 発電機室
];
/** 給気機械室から階段室への抜け口。高さ 1.3m（しゃがんだ体は 1.16m） */
const CRAWL = { x: -18, z: 19.9, w: 1.3, h: 1.3 };
/** 事務所のまとまりの穴に、01 だけの扉を付ける */
const SHUT = { '-11,16.8': { w: 2.2, door: 'stairdoor' }, '15,1': { door: 'watch' }, '15,-9': { door: 'ctrl_e' }, '-12,-9': { door: 'ctrl_w' } };
const CAM4 = { x: 14.7, y: 2.5, z: 16.0, yaw: Math.PI / 2, sweep: 0.52, phase: 1.3 }; // 南廊下の東の端から西を見る
export const POINTS01 = {
  ...POINTS, cameras: [...POINTS.cameras, CAM4],
  start: { x: -25.5, y: 0, z: 19.7, yaw: -0.588 }, // フィルターの架の北の口（進む先）を向く。送風機の方を向けると、前へ歩くだけで金網に顔をこすった
  crawl: CRAWL,
  stairdoor: { at: { x: -11, y: 1.3, z: 16.8 }, stand: { x: -11.9, z: 16.8 } },
  /** 保管庫の金網の扉と、撃って（殴って）壊す南京錠 */
  mesh: { x: -8, z: 12.4 }, lock: { x: -7.9, y: 1.12, z: 11.92 },
  ammo: { x: -9.6, y: 0, z: 9.5 },
  key: { at: { x: 25.2, y: 1.45, z: 9.4 }, stand: { x: 24.55, z: 9.4 } },
  watch: { at: { x: 15, y: 1.2, z: 1 }, stand: { x: 15.75, z: 1 } },
  fuel: { at: { x: -22.4, y: 1.1, z: -4.7 }, stand: { x: -22.3, z: -4.06 } },
  genStart: { at: { x: -23.9, y: 1.2, z: 2.2 }, stand: { x: -23.3, z: 2.1 } },
  /** 電気室の切替盤（西を向いた配電盤の面に付く） */
  xfer: { at: { x: -7.9, y: 1.2, z: 0.5 }, stand: { x: -8.54, z: 0.6 } },
};
const EXTRA_BOXES = [
  // 給気機械室: 部屋を仕切る給気フィルターの架（北の口を通る）、止まった送風機、梯子
  high(-22.5, 19.1, 0.5, 5.6, 'filter', 2.6), { x: -26.65, z: 17.2, w: 0.5, d: 2.5, y: 0, h: 2.7, mat: 'metal', cover: 'high', kind: 'fan' }, high(-19.2, 14.5, 1.8, 0.7, 'airunit', 1.7), low(-20.9, 21.45, 1.5, 0.8, 'crate', 0.9),
  // 保管庫: 西の壁の銃架と、奥の棚
  high(-11.05, 10.4, 0.5, 3.4, 'gunrack', 1.9), high(-9.6, 8.35, 2.0, 0.45, 'shelf', 1.9), low(-10.9, 12.85, 0.7, 0.7, 'crate', 0.8),
  // 宿直室: 二段ベッド2つ、食卓、流し、鍵の箱は東の壁
  high(24.2, 12.3, 2.0, 1.0, 'bunk', 1.75), high(20.9, 12.3, 2.0, 1.0, 'bunk', 1.75), low(20.6, 8.5, 1.6, 0.9, 'table', 0.75), low(24.95, 6.6, 0.65, 2.4, 'sink', 0.9, 'metal'), high(19.3, 5.45, 1.2, 0.6, 'locker', 1.8),
  // 更衣室: 部屋の真ん中のロッカーの列と、北の壁のロッカー、長椅子
  { ...high(21.3, 1.26, 3.4, 0.48, 'locker', 1.8), face: 'n' }, { ...high(21.3, 1.74, 3.4, 0.48, 'locker', 1.8), face: 's' }, high(20.0, -1.6, 3.6, 0.55, 'locker', 1.8), low(24.9, 1.9, 0.45, 1.8, 'longseat', 0.45), low(19.9, 4.62, 1.8, 0.4, 'longseat', 0.45),
  // 発電機室: 真ん中の発電機（まわりを1周できる）、燃料の小出し槽、起動盤、蓄電池
  high(-19.2, 0, 4.2, 1.5, 'genset', 1.9), high(-22.4, -5.3, 2.2, 1.2, 'daytank', 2.1), high(-24.1, 2.2, 0.4, 1.3, 'genpanel', 1.9), low(-18.4, 5.45, 2.4, 0.7, 'battery', 1.1, 'metal'), low(-16.4, -5.2, 1.2, 1.0, 'crate', 1.0), high(-19.4, -5.7, 2.4, 0.45, 'shelf', 1.9), { x: -23.6, z: 5.2, w: 1.2, d: 1.2, h: 1.0, mat: 'metal', cover: 'low', kind: 'drums' },
  // 監視カメラ（撃つと壊れる）
  { x: CAM4.x, z: CAM4.z, w: 0.3, d: 0.3, y: CAM4.y - 0.13, h: 0.26, kind: 'camera', id: 'camera4' },
];
const EXTRA_HOLES = [
  CRAWL,                                     // 給気機械室 → 階段室（しゃがんで）
  { x: -8, z: 12.4, w: 1.2, h: 2.1, door: 'mesh', net: true }, // 装備室 → 保管庫
  door(17.4, 9, 1.8, 2.1), door(17.4, 3.4, 1.8, 2.1), door(22.5, 5, 1.8, 2.1), // 東廊下 → 宿直室・更衣室、2部屋の間
  door(-14.4, -0.6, 2.2, 2.3),               // 西廊下 → 発電機室
];
const EXTRA_SOLIDS = [
  S(-26.25, 17.2, 0.3, 2.5, 2.7, soft), // 送風機の前の余白（金網に顔が付くと、羽根の中まで見えた）
  S(-26.3, 21.3, 1.0, 0.7, 1.1, { ...wood, rot: 0.2 }), S(-18.5, 16.1, 0.6, 0.8, 0.7, wood), S(-8.6, 11.0, 0.5, 0.8, 0.6, wood), S(24.7, -1.55, 0.9, 0.55, 0.8, wood), lamp(-23.6, 21.3), S(-18.2, 21.3, 0.22, 0.5, 0.8, { y: 0.85 }),
  chair(20.1, 9.35), chair(21.2, 7.6), chair(19.6, 8.3), S(24.955, 9.01, 0.52, 0.03, 0.65, { y: 1.15, rot: -0.524, rail: true }), // 鍵の箱の開いた扉
  S(23.0, 0.84, 0.2, 0.36, 1.8, soft), S(19.06, 5.93, 0.2, 0.36, 1.8, soft), S(18.31, -1.15, 0.2, 0.36, 1.8, soft), // ロッカーの半開きの扉
];
export const EXTRA = { rooms: EXTRA_ROOMS, holes: EXTRA_HOLES, boxes: EXTRA_BOXES, solids: EXTRA_SOLIDS };
export const FULL = {
  rooms: [...ROOMS, ...EXTRA_ROOMS], holes: [...HOLES.map(o => ({ ...o, ...SHUT[`${o.x},${o.z}`] })), ...EXTRA_HOLES],
  boxes: [...BOXES.filter(b => !(b.kind === 'locker' && b.x === -7.6 && b.z === 12.4)) /* 保管庫の扉の前を空ける */, ...EXTRA_BOXES], solids: [...SOLIDS, ...EXTRA_SOLIDS], points: POINTS01,
};
