import Phaser from "phaser";
import { Walker } from "../enemy";
import { InputController } from "../input";
import { level, type Rect } from "../level";
import { palette } from "../palette";
import { Player } from "../player";
import { ensureTextures } from "../textures";
import { addHudText, addKeyLegend } from "../ui";

export class GameScene extends Phaser.Scene {
  private player!: Player;
  inputCtl!: InputController;
  private solids!: Phaser.Physics.Arcade.StaticGroup;
  private shots!: Phaser.Physics.Arcade.Group;
  private stars!: Phaser.Physics.Arcade.StaticGroup;
  private blocks!: Phaser.Physics.Arcade.StaticGroup;
  private enemies!: Phaser.Physics.Arcade.Group;
  private walkers: Walker[] = [];
  private goal!: Phaser.Physics.Arcade.Sprite;
  private lives = 3;
  private score = 0;
  private checkpoint = { x: level.spawn.x, y: level.spawn.y };
  private livesText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private paused = false;
  private pauseLayer?: Phaser.GameObjects.Container;
  private invulnUntil = 0;
  private leaving = false;
  private dying = false;

  constructor() {
    super("game");
  }

  create(): void {
    this.lives = 3;
    this.score = 0;
    this.paused = false;
    this.leaving = false;
    this.dying = false;
    this.walkers = [];
    this.checkpoint = { x: level.spawn.x, y: level.spawn.y };
    this.physics.world.isPaused = false;
    this.physics.world.drawDebug = false;

    ensureTextures(this);
    this.cameras.main.setBackgroundColor(palette.skyTop);
    this.drawSky();

    this.physics.world.setBounds(0, 0, level.width, level.height);
    this.cameras.main.setBounds(0, 0, level.width, level.height);

    this.solids = this.physics.add.staticGroup();
    this.blocks = this.physics.add.staticGroup();
    this.stars = this.physics.add.staticGroup();
    this.shots = this.physics.add.group({
      defaultKey: "shot",
      maxSize: 8,
      allowGravity: false,
      createCallback: (obj) => {
        const body = (obj as Phaser.Physics.Arcade.Sprite)
          .body as Phaser.Physics.Arcade.Body | null;
        if (body) body.allowGravity = false;
      },
    });
    this.enemies = this.physics.add.group();

    this.stampPlatforms(level.platforms, "ground");
    this.stampPlatforms(level.walls, "wall");
    this.stampPlatforms(level.shootBlocks, "block", this.blocks);

    for (const s of level.stars) {
      const star = this.stars.create(
        s.x,
        s.y,
        "star",
      ) as Phaser.Physics.Arcade.Sprite;
      star.refreshBody();
    }

    for (const e of level.enemies) {
      const w = new Walker(this, e.x, e.y, e.minX, e.maxX);
      this.walkers.push(w);
      this.enemies.add(w.sprite);
    }

    this.goal = this.physics.add.staticSprite(
      level.goal.x,
      level.goal.y,
      "goal",
    );

    for (const sign of level.signs) {
      this.add
        .text(sign.x, sign.y, sign.text, {
          fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
          fontSize: "16px",
          color: palette.textLight,
          backgroundColor: "#1d355799",
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0, 1);
    }

    this.player = new Player(this, level.spawn.x, level.spawn.y, this.shots);
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(80, 40);

    this.physics.add.collider(this.player.sprite, this.solids);
    this.physics.add.collider(this.player.sprite, this.blocks);
    this.physics.add.collider(this.enemies, this.solids);
    this.physics.add.collider(this.enemies, this.blocks);

    this.physics.add.overlap(
      this.player.sprite,
      this.stars,
      (_p, star) => this.collectStar(star as Phaser.Physics.Arcade.Sprite),
      (_p, star) => (star as Phaser.Physics.Arcade.Sprite).active,
    );

    this.physics.add.overlap(
      this.shots,
      this.blocks,
      (shot, block) =>
        this.hitShootBlock(
          shot as Phaser.Physics.Arcade.Sprite,
          block as Phaser.Physics.Arcade.Sprite,
        ),
      (shot, block) =>
        this.bodiesLive(
          shot as Phaser.Physics.Arcade.Sprite,
          block as Phaser.Physics.Arcade.Sprite,
        ),
    );

    this.physics.add.overlap(
      this.shots,
      this.enemies,
      (shot, enemy) =>
        this.hitEnemyShot(
          shot as Phaser.Physics.Arcade.Sprite,
          enemy as Phaser.Physics.Arcade.Sprite,
        ),
      (shot, enemy) =>
        this.bodiesLive(
          shot as Phaser.Physics.Arcade.Sprite,
          enemy as Phaser.Physics.Arcade.Sprite,
        ),
    );

    this.physics.add.overlap(
      this.player.sprite,
      this.enemies,
      (_p, enemy) => this.onEnemyHit(enemy as Phaser.Physics.Arcade.Sprite),
      (_p, enemy) => (enemy as Phaser.Physics.Arcade.Sprite).active,
    );

    this.physics.add.overlap(
      this.player.sprite,
      this.goal,
      () => this.reachGoal(),
      () => !this.leaving,
    );

    this.inputCtl = new InputController(this);
    addKeyLegend(this);
    this.livesText = addHudText(this, 20, 48, "Lives  3");
    this.scoreText = addHudText(this, this.scale.width - 20, 48, "Stars  0", 1);
  }

  update(time: number, delta: number): void {
    if (this.leaving || !this.sys.isActive() || !this.inputCtl) return;

    const input = this.inputCtl.read();
    if (input.pausePressed) {
      this.togglePause();
      return;
    }
    if (this.paused) return;

    this.player.update(input, time, delta);
    for (const w of this.walkers) w.update();

    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    if (py > level.height - 20) {
      this.die();
      return;
    }

    for (const cp of level.checkpoints) {
      if (
        px > cp.x - 30 &&
        Math.abs(py - cp.y) < 120 &&
        cp.x >= this.checkpoint.x
      ) {
        this.checkpoint = { x: cp.x, y: cp.y };
      }
    }

    const leftover = this.shots.getChildren() as Phaser.Physics.Arcade.Sprite[];
    for (const s of leftover) {
      if (
        s.active &&
        (s.x < this.cameras.main.scrollX - 40 ||
          s.x > this.cameras.main.scrollX + this.scale.width + 40)
      ) {
        this.killShot(s);
      }
    }
  }

  private drawSky(): void {
    const g = this.add.graphics();
    g.fillGradientStyle(
      palette.skyTop,
      palette.skyTop,
      palette.skyBottom,
      palette.skyBottom,
      1,
    );
    g.fillRect(0, 0, level.width, level.height);
    g.setScrollFactor(0.15);
    for (let i = 0; i < 8; i++) {
      const c = this.add.circle(
        180 + i * 520,
        90 + (i % 3) * 40,
        50 + (i % 2) * 20,
        0xffffff,
        0.35,
      );
      c.setScrollFactor(0.2);
    }
  }

  private stampPlatforms(
    rects: Rect[],
    key: string,
    group: Phaser.Physics.Arcade.StaticGroup = this.solids,
  ): void {
    for (const r of rects) {
      const sprite = this.add.tileSprite(
        r.x + r.w / 2,
        r.y + r.h / 2,
        r.w,
        r.h,
        key,
      );
      group.add(sprite);
      const body = sprite.body as Phaser.Physics.Arcade.StaticBody | null;
      body?.updateFromGameObject();
    }
  }

  private bodiesLive(
    a: Phaser.Physics.Arcade.Sprite,
    b: Phaser.Physics.Arcade.Sprite,
  ): boolean {
    return a.active && b.active && !!a.body?.enable && !!b.body?.enable;
  }

  private sleepBody(obj: Phaser.Physics.Arcade.Sprite): void {
    obj.setActive(false).setVisible(false);
    if (obj.body) obj.body.enable = false;
  }

  private killShot(shot: Phaser.Physics.Arcade.Sprite): void {
    shot.setVelocity(0, 0);
    this.sleepBody(shot);
  }

  private collectStar(star: Phaser.Physics.Arcade.Sprite): void {
    this.sleepBody(star);
    this.score += 1;
    this.scoreText.setText(`Stars  ${this.score}`);
  }

  private hitShootBlock(
    shot: Phaser.Physics.Arcade.Sprite,
    block: Phaser.Physics.Arcade.Sprite,
  ): void {
    this.killShot(shot);
    this.sleepBody(block);
  }

  private hitEnemyShot(
    shot: Phaser.Physics.Arcade.Sprite,
    enemy: Phaser.Physics.Arcade.Sprite,
  ): void {
    this.killShot(shot);
    this.defeatEnemy(enemy);
  }

  private defeatEnemy(enemy: Phaser.Physics.Arcade.Sprite): void {
    this.sleepBody(enemy);
    this.score += 1;
    this.scoreText.setText(`Stars  ${this.score}`);
  }

  private onEnemyHit(enemy: Phaser.Physics.Arcade.Sprite): void {
    if (!enemy.active || !enemy.body?.enable) return;
    if (this.time.now < this.invulnUntil || this.dying || this.leaving) return;
    const pBody = this.player.sprite.body as Phaser.Physics.Arcade.Body;
    const eBody = enemy.body as Phaser.Physics.Arcade.Body;
    const stomping =
      pBody.velocity.y > 80 && pBody.bottom <= eBody.center.y + 8;
    if (stomping) {
      this.defeatEnemy(enemy);
      this.player.sprite.setVelocityY(-420);
      return;
    }
    this.die();
  }

  private reachGoal(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.time.delayedCall(0, () => {
      if (this.sys.isActive()) this.scene.start("win", { score: this.score });
    });
  }

  private die(): void {
    if (this.dying || this.leaving) return;
    this.dying = true;
    this.lives -= 1;
    this.livesText.setText(`Lives  ${this.lives}`);
    if (this.lives <= 0) {
      this.leaving = true;
      this.time.delayedCall(0, () => {
        if (this.sys.isActive()) this.scene.start("title");
      });
      return;
    }
    this.player.resetTo(this.checkpoint.x, this.checkpoint.y);
    this.invulnUntil = this.time.now + 800;
    this.player.sprite.setAlpha(0.5);
    this.time.delayedCall(0, () => {
      this.dying = false;
    });
    this.time.delayedCall(800, () => {
      if (this.sys.isActive()) this.player.sprite.setAlpha(1);
    });
  }

  private togglePause(): void {
    this.paused = !this.paused;
    this.physics.world.isPaused = this.paused;
    if (this.paused) {
      this.pauseLayer = this.add
        .container(0, 0)
        .setScrollFactor(0)
        .setDepth(2000);
      const dim = this.add.rectangle(
        this.scale.width / 2,
        this.scale.height / 2,
        this.scale.width,
        this.scale.height,
        palette.overlay,
        0.55,
      );
      const label = this.add
        .text(
          this.scale.width / 2,
          this.scale.height / 2,
          "Paused\nEsc to resume",
          {
            fontFamily: "Trebuchet MS, Segoe UI, sans-serif",
            fontSize: "36px",
            color: palette.textLight,
            align: "center",
          },
        )
        .setOrigin(0.5);
      this.pauseLayer.add([dim, label]);
    } else {
      this.pauseLayer?.destroy(true);
      this.pauseLayer = undefined;
    }
  }
}
