import Phaser from "phaser";
import { palette } from "./palette";

export function ensureTextures(scene: Phaser.Scene): void {
  makeRoundRect(
    scene,
    "platform",
    48,
    48,
    palette.platform,
    palette.platformDark,
  );
  makeRoundRect(scene, "ground", 48, 48, palette.ground, palette.groundDark);
  makeRoundRect(scene, "wall", 48, 48, palette.wall, 0x4a6a78);
  makeRoundRect(scene, "block", 48, 48, 0x9b5de5, 0x6a4c93);
  makePlayer(scene);
  makeEnemy(scene);
  makeStar(scene);
  makeShot(scene);
  makeGoal(scene);
}

function makeRoundRect(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  fill: number,
  stroke: number,
): void {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(fill, 1);
  g.fillRoundedRect(0, 0, w, h, 10);
  g.lineStyle(4, stroke, 1);
  g.strokeRoundedRect(2, 2, w - 4, h - 4, 8);
  g.generateTexture(key, w, h);
  g.destroy();
}

function makePlayer(scene: Phaser.Scene): void {
  if (scene.textures.exists("player")) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(palette.player, 1);
  g.fillCircle(20, 20, 18);
  g.lineStyle(3, 0xe9c46a, 1);
  g.strokeCircle(20, 20, 18);
  g.fillStyle(palette.playerEye, 1);
  g.fillCircle(14, 17, 3);
  g.fillCircle(24, 17, 3);
  g.lineStyle(2, palette.playerEye, 1);
  g.strokeCircle(19, 24, 4);
  g.generateTexture("player", 40, 40);
  g.destroy();
}

function makeEnemy(scene: Phaser.Scene): void {
  if (scene.textures.exists("enemy")) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(palette.enemy, 1);
  g.fillRoundedRect(2, 8, 40, 28, 10);
  g.fillStyle(palette.enemyDark, 1);
  g.fillCircle(12, 36, 6);
  g.fillCircle(32, 36, 6);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(14, 20, 6);
  g.fillCircle(30, 20, 6);
  g.fillStyle(0x2b2d42, 1);
  g.fillCircle(16, 21, 3);
  g.fillCircle(32, 21, 3);
  g.generateTexture("enemy", 44, 44);
  g.destroy();
}

function makeStar(scene: Phaser.Scene): void {
  if (scene.textures.exists("star")) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(palette.star, 1);
  g.fillCircle(14, 14, 12);
  g.fillStyle(0xfff3b0, 1);
  g.fillCircle(14, 14, 6);
  g.generateTexture("star", 28, 28);
  g.destroy();
}

function makeShot(scene: Phaser.Scene): void {
  if (scene.textures.exists("shot")) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(palette.shot, 1);
  g.fillCircle(12, 12, 10);
  g.fillStyle(0xffffff, 0.7);
  g.fillCircle(9, 9, 4);
  g.generateTexture("shot", 24, 24);
  g.destroy();
}

function makeGoal(scene: Phaser.Scene): void {
  if (scene.textures.exists("goal")) return;
  const g = scene.make.graphics({ x: 0, y: 0 });
  g.fillStyle(palette.goal, 1);
  g.fillRoundedRect(8, 4, 20, 52, 8);
  g.fillStyle(0x048a6e, 1);
  g.fillRect(16, 56, 6, 12);
  g.generateTexture("goal", 36, 72);
  g.destroy();
}
