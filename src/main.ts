import Phaser from "phaser";
import { GameScene } from "./scenes/GameScene";
import { TitleScene } from "./scenes/TitleScene";
import { WinScene } from "./scenes/WinScene";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 960,
  height: 540,
  backgroundColor: "#7ec8f5",
  pixelArt: false,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [TitleScene, GameScene, WinScene],
};

const game = new Phaser.Game(config);
(window as unknown as { hopshot: Phaser.Game }).hopshot = game;
game.events.once(Phaser.Core.Events.READY, () => {
  game.canvas.setAttribute("tabindex", "0");
  game.canvas.focus();
});
