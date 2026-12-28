import Phaser from "phaser";
import { palette } from "../palette";

export class TitleScene extends Phaser.Scene {
  constructor() {
    super("title");
  }

  create(): void {
    const { width, height } = this.scale;
    const bg = this.add.graphics();
    bg.fillGradientStyle(
      palette.skyTop,
      palette.skyTop,
      palette.skyBottom,
      palette.skyBottom,
      1,
    );
    bg.fillRect(0, 0, width, height);

    this.add
      .circle(width * 0.2, height * 0.7, 90, palette.player, 0.35)
      .setStrokeStyle(6, 0xe9c46a);
    this.add
      .rectangle(width * 0.78, height * 0.75, 180, 70, palette.platform)
      .setStrokeStyle(6, palette.platformDark);

    this.add
      .text(width / 2, 110, "HOPSHOT", {
        fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
        fontSize: "72px",
        color: palette.textLight,
        fontStyle: "bold",
        stroke: "#1d3557",
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(
        width / 2,
        180,
        "A cute parkour-shooter you can play in the browser",
        {
          fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
          fontSize: "22px",
          color: palette.text,
        },
      )
      .setOrigin(0.5);

    const box = this.add
      .rectangle(width / 2, 300, 780, 150, 0x1d3557, 0.78)
      .setStrokeStyle(4, 0xffffff, 0.35);
    this.add
      .text(box.x, 245, "Controls", {
        fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
        fontSize: "20px",
        color: "#ffe66d",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(
        width / 2,
        312,
        "Move  ← →  or  A D\nJump  Space    Wall jump  Space while sliding a wall\nShoot  F    Pause  Esc",
        {
          fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
          fontSize: "20px",
          color: palette.textLight,
          align: "center",
          lineSpacing: 8,
        },
      )
      .setOrigin(0.5);

    const play = this.add
      .text(width / 2, 450, "PLAY", {
        fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
        fontSize: "40px",
        color: palette.textLight,
        backgroundColor: "#06d6a0",
        padding: { x: 36, y: 12 },
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    play.on("pointerover", () => play.setStyle({ backgroundColor: "#05b58a" }));
    play.on("pointerout", () => play.setStyle({ backgroundColor: "#06d6a0" }));
    play.on("pointerdown", () => this.scene.start("game"));

    this.game.canvas.setAttribute("tabindex", "0");
    this.game.canvas.focus();

    this.input.keyboard?.once("keydown-SPACE", () => this.scene.start("game"));
    this.input.keyboard?.once("keydown-ENTER", () => this.scene.start("game"));

    this.add
      .text(width / 2, 510, "Press Space or Enter  ·  keyboard only", {
        fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
        fontSize: "16px",
        color: palette.text,
      })
      .setOrigin(0.5);
  }
}
