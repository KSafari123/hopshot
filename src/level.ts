export type Rect = { x: number; y: number; w: number; h: number };

export type LevelData = {
  width: number;
  height: number;
  spawn: { x: number; y: number };
  platforms: Rect[];
  walls: Rect[];
  stars: { x: number; y: number }[];
  shootBlocks: Rect[];
  enemies: { x: number; y: number; minX: number; maxX: number }[];
  checkpoints: { x: number; y: number }[];
  goal: { x: number; y: number };
  pits: Rect[];
  signs: { x: number; y: number; text: string }[];
};

const U = 48;

export const level: LevelData = {
  width: 92 * U,
  height: 18 * U,
  spawn: { x: 2.5 * U, y: 13 * U },
  platforms: [
    { x: 0, y: 15 * U, w: 14 * U, h: 3 * U },
    { x: 18 * U, y: 15 * U, w: 10 * U, h: 3 * U },
    { x: 32 * U, y: 15 * U, w: 8 * U, h: 3 * U },
    { x: 40 * U, y: 12 * U, w: 4 * U, h: U },
    { x: 46 * U, y: 9 * U, w: 3 * U, h: U },
    { x: 52 * U, y: 15 * U, w: 40 * U, h: 3 * U },
    { x: 62 * U, y: 11 * U, w: 3 * U, h: U },
    { x: 72 * U, y: 12 * U, w: 4 * U, h: U },
    { x: 80 * U, y: 10 * U, w: 5 * U, h: U },
  ],
  walls: [
    { x: 35 * U, y: 6 * U, w: U, h: 9 * U },
    { x: 42 * U, y: 3 * U, w: U, h: 9 * U },
  ],
  stars: [
    { x: 6 * U, y: 13.2 * U },
    { x: 11 * U, y: 13.2 * U },
    { x: 21 * U, y: 13.2 * U },
    { x: 37 * U, y: 8 * U },
    { x: 43.5 * U, y: 10.5 * U },
    { x: 47.5 * U, y: 7.2 * U },
    { x: 64 * U, y: 9.2 * U },
    { x: 74 * U, y: 10.2 * U },
    { x: 82 * U, y: 8.2 * U },
  ],
  shootBlocks: [{ x: 56 * U, y: 12 * U, w: 2 * U, h: 3 * U }],
  enemies: [
    { x: 66 * U, y: 14 * U, minX: 58 * U, maxX: 70 * U },
    { x: 78 * U, y: 14 * U, minX: 74 * U, maxX: 86 * U },
  ],
  checkpoints: [
    { x: 2.5 * U, y: 13 * U },
    { x: 33 * U, y: 13 * U },
    { x: 54 * U, y: 13 * U },
  ],
  goal: { x: 88 * U, y: 13.2 * U },
  pits: [
    { x: 14 * U, y: 17 * U, w: 4 * U, h: U },
    { x: 28 * U, y: 17 * U, w: 4 * U, h: U },
    { x: 40 * U, y: 17 * U, w: 12 * U, h: U },
  ],
  signs: [
    { x: 4 * U, y: 12.2 * U, text: "Arrows / A D  ·  Space jump" },
    { x: 19 * U, y: 12.2 * U, text: "Space again in the air = double jump" },
    { x: 33.2 * U, y: 12.2 * U, text: "Slide on a wall, then Space" },
    { x: 53 * U, y: 12.2 * U, text: "Press F to shoot the block" },
    { x: 64 * U, y: 12.2 * U, text: "Stomp or shoot the walker" },
  ],
};
