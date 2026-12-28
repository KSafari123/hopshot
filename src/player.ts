import Phaser from "phaser";
import type { GameInput } from "./input";

const SPEED = 280;
const JUMP = -620;
const DOUBLE_JUMP = -540;
const GRAVITY = 1800;
const COYOTE_MS = 80;
const BUFFER_MS = 120;
const WALL_SLIDE = 90;
const WALL_JUMP_X = 320;
const WALL_JUMP_Y = -580;
const SHOOT_COOLDOWN = 350;
const SHOT_SPEED = 420;

export class Player {
  readonly sprite: Phaser.Physics.Arcade.Sprite;
  private coyote = 0;
  private buffer = 0;
  private jumpsLeft = 2;
  private facing = 1;
  private shootCd = 0;
  private wallDir = 0;
  private sparkAt = 0;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    private shots: Phaser.Physics.Arcade.Group,
  ) {
    this.sprite = scene.physics.add.sprite(x, y, "player");
    this.sprite.setCollideWorldBounds(false);
    this.sprite.setMaxVelocity(420, 900);
    this.sprite.setDragX(1400);
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(28, 32);
    body.setOffset(6, 6);
    body.setGravityY(GRAVITY);
  }

  resetTo(x: number, y: number): void {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.reset(x, y);
    this.sprite.setVelocity(0, 0);
    this.coyote = 0;
    this.buffer = 0;
    this.jumpsLeft = 2;
    this.shootCd = 0;
    this.wallDir = 0;
  }

  update(input: GameInput, time: number, delta: number): void {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;
    const onWallLeft = body.blocked.left || body.touching.left;
    const onWallRight = body.blocked.right || body.touching.right;

    if (onGround) {
      this.coyote = COYOTE_MS;
      this.jumpsLeft = 2;
      this.wallDir = 0;
    } else {
      this.coyote = Math.max(0, this.coyote - delta);
    }

    if (input.jumpPressed) {
      this.buffer = BUFFER_MS;
    } else {
      this.buffer = Math.max(0, this.buffer - delta);
    }

    if (input.left) {
      this.sprite.setVelocityX(-SPEED);
      this.facing = -1;
      this.sprite.setFlipX(true);
    } else if (input.right) {
      this.sprite.setVelocityX(SPEED);
      this.facing = 1;
      this.sprite.setFlipX(false);
    } else if (onGround) {
      this.sprite.setVelocityX(body.velocity.x * 0.7);
    }

    const sliding =
      !onGround &&
      body.velocity.y > 0 &&
      ((onWallLeft && input.left) || (onWallRight && input.right));

    if (sliding) {
      this.wallDir = onWallLeft ? -1 : 1;
      if (body.velocity.y > WALL_SLIDE) {
        this.sprite.setVelocityY(WALL_SLIDE);
      }
    }

    if (this.buffer > 0) {
      if (this.coyote > 0 || onGround) {
        this.doJump(JUMP);
        this.jumpsLeft = 1;
      } else if (this.wallDir !== 0 && sliding) {
        this.doJump(WALL_JUMP_Y);
        this.sprite.setVelocityX(-this.wallDir * WALL_JUMP_X);
        this.facing = -this.wallDir;
        this.sprite.setFlipX(this.facing < 0);
        this.jumpsLeft = 1;
        this.wallDir = 0;
      } else if (this.jumpsLeft > 0 && !onGround) {
        this.doJump(DOUBLE_JUMP);
        this.spark(time);
        this.jumpsLeft = 0;
      }
    }

    if (!input.jumpHeld && body.velocity.y < -120) {
      this.sprite.setVelocityY(body.velocity.y * 0.88);
    }

    this.shootCd = Math.max(0, this.shootCd - delta);
    if (input.shootPressed && this.shootCd <= 0) {
      this.fire();
      this.shootCd = SHOOT_COOLDOWN;
    }

    if (time > this.sparkAt) {
      this.sprite.setTint(0xffffff);
    }
  }

  private doJump(vy: number): void {
    this.sprite.setVelocityY(vy);
    this.buffer = 0;
    this.coyote = 0;
  }

  private spark(time: number): void {
    this.sprite.setTint(0xfff3b0);
    this.sparkAt = time + 120;
    const p = this.scene.add.circle(
      this.sprite.x,
      this.sprite.y + 12,
      8,
      0xffe66d,
      0.8,
    );
    this.scene.tweens.add({
      targets: p,
      alpha: 0,
      scale: 2,
      duration: 180,
      onComplete: () => p.destroy(),
    });
  }

  private fire(): void {
    const x = this.sprite.x + this.facing * 22;
    const y = this.sprite.y;
    const shot = this.shots.get(x, y, "shot") as
      Phaser.Physics.Arcade.Sprite | undefined;
    if (!shot) return;
    shot.enableBody(true, x, y, true, true);
    const body = shot.body as Phaser.Physics.Arcade.Body;
    body.enable = true;
    body.setAllowGravity(false);
    body.setSize(16, 16);
    shot.setVelocity(this.facing * SHOT_SPEED, 0);
    this.scene.time.delayedCall(1800, () => {
      if (!shot.active) return;
      shot.setVelocity(0, 0);
      shot.setActive(false).setVisible(false);
      if (shot.body) shot.body.enable = false;
    });
  }
}
