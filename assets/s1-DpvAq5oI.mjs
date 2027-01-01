// STAGE 01 地下管理棟の間取り（x -18..18、z -22..22、床 y=0、北 = -z）。書き方は kit.mjs の頭の説明。
// 部屋は「まとまり」ごとに分けて持つ。STAGE 05 は shift(LAYOUT, 0, 4, 0, 階) で、同じ間取りを y+4 で使う。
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

export const LAYOUT = { rooms: ROOMS, holes: HOLES, boxes: BOXES, points: POINTS };
