import Phaser from "phaser";
import { palette } from "./palette";

export const KEY_LEGEND =
  "Move  ← →  or  A D     Jump  Space     Wall jump  Space on wall     Shoot  F     Pause  Esc";

export function addKeyLegend(
  scene: Phaser.Scene,
  y = 16,
): Phaser.GameObjects.Text {
  return scene.add
    .text(scene.scale.width / 2, y, KEY_LEGEND, {
      fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
      fontSize: "15px",
      color: palette.textLight,
      backgroundColor: "#1d3557cc",
      padding: { x: 12, y: 8 },
    })
    .setOrigin(0.5, 0)
    .setScrollFactor(0)
    .setDepth(1000);
}

export function addHudText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  content: string,
  originX = 0,
): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, content, {
      fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
      fontSize: "22px",
      color: palette.textLight,
      fontStyle: "bold",
    })
    .setOrigin(originX, 0)
    .setScrollFactor(0)
    .setDepth(1000);
}
