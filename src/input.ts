import Phaser from "phaser";

export type GameInput = {
  left: boolean;
  right: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  shootPressed: boolean;
  pausePressed: boolean;
};

export class InputController {
  readonly left: Phaser.Input.Keyboard.Key;
  readonly right: Phaser.Input.Keyboard.Key;
  readonly a: Phaser.Input.Keyboard.Key;
  readonly d: Phaser.Input.Keyboard.Key;
  readonly space: Phaser.Input.Keyboard.Key;
  readonly f: Phaser.Input.Keyboard.Key;
  readonly esc: Phaser.Input.Keyboard.Key;

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard;
    if (!kb) {
      throw new Error("Keyboard plugin missing");
    }
    this.left = kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT, false);
    this.right = kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT, false);
    this.a = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A, false);
    this.d = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D, false);
    this.space = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, false);
    this.f = kb.addKey(Phaser.Input.Keyboard.KeyCodes.F, false);
    this.esc = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC, false);
  }

  read(): GameInput {
    return {
      left: this.left.isDown || this.a.isDown,
      right: this.right.isDown || this.d.isDown,
      jumpPressed: Phaser.Input.Keyboard.JustDown(this.space),
      jumpHeld: this.space.isDown,
      shootPressed: Phaser.Input.Keyboard.JustDown(this.f),
      pausePressed: Phaser.Input.Keyboard.JustDown(this.esc),
    };
  }
}
