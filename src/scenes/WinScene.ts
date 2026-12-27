import Phaser from "phaser";
import { palette } from "../palette";

export class WinScene extends Phaser.Scene {
  constructor() {
    super("win");
  }

  init(data: { score?: number } = {}): void {
    this.registry.set("lastScore", data.score ?? 0);
  }

  create(): void {
    const { width, height } = this.scale;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x06d6a0, 0x06d6a0, palette.skyTop, palette.skyTop, 1);
    bg.fillRect(0, 0, width, height);

    const score = this.registry.get("lastScore") as number;
    this.add
      .text(width / 2, 180, "You made it!", {
        fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
        fontSize: "56px",
        color: palette.textLight,
        fontStyle: "bold",
        stroke: "#1d3557",
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 260, `Stars  ${score}`, {
        fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
        fontSize: "32px",
        color: palette.text,
      })
      .setOrigin(0.5);

    const again = this.add
      .text(width / 2, 380, "Play again", {
        fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
        fontSize: "32px",
        color: palette.textLight,
        backgroundColor: "#1d3557",
        padding: { x: 28, y: 10 },
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    again.on("pointerdown", () => this.scene.start("game"));
    this.input.keyboard?.once("keydown-SPACE", () => this.scene.start("game"));
    this.input.keyboard?.once("keydown-ENTER", () => this.scene.start("title"));

    this.add
      .text(width / 2, 450, "Space = play again   ·   Enter = title", {
        fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
        fontSize: "16px",
        color: palette.text,
      })
      .setOrigin(0.5);
  }
}
