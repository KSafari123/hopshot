import Phaser from "phaser";

export class Walker {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private dir = -1;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private minX: number,
    private maxX: number,
  ) {
    this.sprite = scene.physics.add.sprite(x, y, "enemy");
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(36, 32);
    body.setOffset(4, 8);
    body.setGravityY(1600);
    this.sprite.setData("walker", this);
  }

  update(): void {
    if (!this.sprite.active) return;
    if (this.sprite.x <= this.minX) this.dir = 1;
    if (this.sprite.x >= this.maxX) this.dir = -1;
    this.sprite.setVelocityX(this.dir * 70);
    this.sprite.setFlipX(this.dir > 0);
  }
}
