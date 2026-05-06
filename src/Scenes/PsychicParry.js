class PsychicParry extends Phaser.Scene {
    constructor() {
        super("psychicParry");

        this.my = { sprite: {}, text: {} };

        this.my.sprite.bullet = [];
        this.my.sprite.enemyBullet = [];
        this.my.sprite.enemies = [];

        this.maxBullets = 10;
        this.myScore = 0;
        this.wave = 1;
    }

    preload() {
        this.load.setPath("./assets/spaceShooter/PNG/Sprites/Ships");
        this.load.image("ship", "spaceShips_001.png");
        this.load.image("enemyShip", "spaceShips_007.png");
        this.load.image("parryEnemyShip", "spaceShips_009.png");
        this.load.image("bossShip", "spaceShips_005.png");
        this.load.image("chargerShip", "spaceShips_006.png");
        this.load.image("bigRhythmParryShip", "spaceShips_003.png");

        this.load.setPath("./assets/spaceShooter/PNG/Sprites/Missiles");
        this.load.image("enemyBulletSprite", "spaceMissiles_003.png");
        this.load.image("bullet", "spaceMissiles_001.png");

        this.load.setPath("./assets/spaceShooter/PNG/Sprites/Building");
        this.load.image("parryFXSprite", "spaceBuilding_015.png");

        this.load.setPath("./assets/");
        this.load.image("whitePuff00", "whitePuff00.png");
        this.load.image("whitePuff01", "whitePuff01.png");
        this.load.image("whitePuff02", "whitePuff02.png");
        this.load.image("whitePuff03", "whitePuff03.png");

        this.load.bitmapFont("rocketSquare", "KennyRocketSquare_0.png", "KennyRocketSquare.fnt");

        this.load.audio("hit", "impactMetal_light_002.ogg");
        this.load.audio("bgm", "background.mp3");
    }

    create() {
        let my = this.my;

        my.sprite.player = this.add.sprite(
            game.config.width / 2,
            game.config.height - 40,
            "ship"
        );

        my.sprite.player.setTint(0x66ccff);
        my.sprite.player.setScale(0.4);

        this.parryFX = this.add.sprite(
            my.sprite.player.x,
            my.sprite.player.y,
            "parryFXSprite"
        );

        this.parryFX.setScale(1.05);
        this.parryFX.setAlpha(0);
        this.parryFX.setTint(0x00ffff);
        this.parryFX.setBlendMode(Phaser.BlendModes.ADD);
        this.parryFX.setDepth(20);

        this.rKey = this.input.keyboard.addKey("R");

        this.livesText = this.add.text(10, 50, "Lives: 3", {
            fontSize: "16px",
            fill: "#ffffff"
        });

        this.waveText = this.add.text(10, 70, "Wave: 1", {
            fontSize: "16px",
            fill: "#ffffff"
        });

        this.bossHpText = this.add.text(500, 30, "", {
            fontSize: "20px",
            fill: "#ff4444"
        });

        this.hitSound = this.sound.add("hit");

        this.left = this.input.keyboard.addKey("A");
        this.right = this.input.keyboard.addKey("D");
        this.space = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.shift = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);

        this.mode = "attack";
        this.isParrying = false;

        this.modeText = this.add.text(10, 30, "Mode: attack", {
            fontSize: "16px",
            fill: "#ffffff"
        });

        this.playerSpeed = 300;
        this.bulletSpeed = 300;

        my.text.score = this.add.bitmapText(
            580,
            0,
            "rocketSquare",
            "Score " + this.myScore
        );

        this.anims.create({
            key: "puff",
            frames: [
                { key: "whitePuff00" },
                { key: "whitePuff01" },
                { key: "whitePuff02" },
                { key: "whitePuff03" },
            ],
            frameRate: 20,
            repeat: 0,
            hideOnComplete: true
        });

        this.sound.stopAll();

        this.bgm = this.sound.add("bgm");

        this.bgm.play({
            loop: true,
            volume: 0.3
        });

        this.init_game();

        this.enemyShootEvent = this.time.addEvent({
    delay: 650,

    callback: () => {

        if (this.gameOver) return;

        let aliveEnemies = my.sprite.enemies.filter(
            enemy => enemy.visible && !enemy.dead
        );

        if (aliveEnemies.length === 0) return;

        for (let enemy of aliveEnemies) {

            if (!enemy.visible) continue;

            if (enemy.bigRhythmParry) continue;

            if (enemy.isBoss) {
                this.bossShoot(enemy);
                continue;
            }

            if (enemy.chargerShip) {

                if (Phaser.Math.Between(1, 100) <= 18) {
                    this.enemyShoot(enemy);
                }

                continue;
            }

            if (enemy.fastShooter) {

                if (Phaser.Math.Between(1, 100) <= 70) {
                    this.enemyShoot(enemy);
                }

                continue;
            }

            if (enemy.parryOnly) {

                if (Phaser.Math.Between(1, 100) <= 12) {
                    this.enemyShoot(enemy);
                }

                continue;
            }

            if (Phaser.Math.Between(1, 100) <= 28) {
                this.enemyShoot(enemy);
            }
        }
    },

    loop: true
});
    }

    init_game() {
        let my = this.my;

        this.playerLives = 3;
        this.myScore = 0;
        this.wave = 1;

        this.gameOver = false;

        my.sprite.bullet = [];
        my.sprite.enemyBullet = [];
        my.sprite.enemies = [];

        my.sprite.player.x = game.config.width / 2;
        my.sprite.player.y = game.config.height - 40;

        this.livesText.setText("Lives: 3");

        this.updateScore();

        this.mode = "attack";
        this.isParrying = false;

        this.spawnWave();
    }

    spawnWave() {
        let my = this.my;

        my.sprite.enemies = [];

        if (this.wave % 5 == 0) {
            let bossTier = Math.floor(this.wave / 5);

            let boss = this.add.sprite(
                game.config.width / 2,
                120,
                "bossShip"
            );

            boss.setAngle(180);
            boss.setScale(1);
            boss.setTint(0xff4444);

            boss.speed = 75 + (bossTier * 25);
            boss.dir = 1;

            boss.scorePoints = 500 + (bossTier * 150);
            boss.isBoss = true;

            boss.hp = 28 + (bossTier * 18);
            boss.maxHp = boss.hp;

            boss.phase2 = false;
            boss.isParrying = false;
            boss.parryTimer = 0;
            boss.parryCooldown = 4200;
            boss.parryDuration = 1700;

            boss.parryFX = this.add.sprite(
                boss.x,
                boss.y,
                "parryFXSprite"
            );

            boss.parryFX.setScale(2.35);
            boss.parryFX.setAlpha(0);
            boss.parryFX.setTint(0x00ffff);
            boss.parryFX.setBlendMode(Phaser.BlendModes.ADD);
            boss.parryFX.setDepth(15);

            my.sprite.enemies.push(boss);

            return;
        }

        for (let i = 0; i < this.wave + 2; i++) {
            let enemyTypeRoll = Phaser.Math.Between(1, 100);

            let enemy;

            if (enemyTypeRoll <= 20) {
                enemy = this.add.sprite(
                    100 + i * 100,
                    80,
                    "chargerShip"
                );

                enemy.setAngle(180);
                enemy.setScale(0.35);
                enemy.setTint(0xffff00);

                enemy.speed = Phaser.Math.Between(240, 320);
                enemy.dir = Phaser.Math.Between(0, 1) ? 1 : -1;

                enemy.scorePoints = 80;

                enemy.fastShooter = false;
                enemy.parryOnly = false;
                enemy.isBoss = false;
                enemy.chargerShip = true;
                enemy.bigRhythmParry = false;
            }

            else if (enemyTypeRoll <= 35) {
                enemy = this.add.sprite(
                    100 + i * 100,
                    80,
                    "bigRhythmParryShip"
                );

                enemy.setAngle(180);
                enemy.setScale(0.8);

                enemy.speed = Phaser.Math.Between(35, 55);
                enemy.dir = Phaser.Math.Between(0, 1) ? 1 : -1;

                enemy.scorePoints = 175;

                enemy.fastShooter = false;
                enemy.parryOnly = false;
                enemy.isBoss = false;
                enemy.chargerShip = false;
                enemy.bigRhythmParry = true;

                enemy.hp = 3;
                enemy.isParrying = false;
                enemy.parryTimer = 0;
                enemy.parryCooldown = 1900;
                enemy.parryDuration = 1000;

                enemy.parryFX = this.add.sprite(
                    enemy.x,
                    enemy.y,
                    "parryFXSprite"
                );

                enemy.parryFX.setScale(1.45);
                enemy.parryFX.setAlpha(0);
                enemy.parryFX.setTint(0x00ffff);
                enemy.parryFX.setBlendMode(Phaser.BlendModes.ADD);
                enemy.parryFX.setDepth(14);
            }

            else {
                enemy = this.add.sprite(
                    100 + i * 100,
                    80,
                    "enemyShip"
                );

                enemy.setAngle(180);
                enemy.setScale(0.25);

                enemy.speed = Phaser.Math.Between(50, 100);
                enemy.dir = Phaser.Math.Between(0, 1) ? 1 : -1;

                enemy.scorePoints = 25;

                enemy.fastShooter = false;
                enemy.parryOnly = false;
                enemy.isBoss = false;
                enemy.chargerShip = false;
                enemy.bigRhythmParry = false;

                if (i % 3 == 0) {
                    enemy.fastShooter = true;
                    enemy.setTint(0xff8888);
                    enemy.scorePoints = 50;
                }

                if (i % 4 == 0) {
                    enemy.setTexture("parryEnemyShip");
                    enemy.setScale(0.55);

                    enemy.parryOnly = true;

                    enemy.scorePoints = 100;
                    enemy.speed *= 0.25;
                }
            }

enemy.dead = false;
enemy.verticalDir = 1;

if (true) {

enemy.path = new Phaser.Curves.Spline([

    enemy.x, -80,

    enemy.x - 180, 100,

    enemy.x + 220, 180,

    enemy.x - 220, 260,

    enemy.x + 180, 360,

    enemy.x - 140, 460,

    enemy.x, enemy.y

]);

enemy.pathT = -(i * 0.12);

enemy.pathSpeed = 0.18;

enemy.enterFormation = false;
}

my.sprite.enemies.push(enemy);
        }
    }

    update(time, delta) {
        if (this.gameOver) {
            if (Phaser.Input.Keyboard.JustDown(this.rKey)) {
                this.scene.stop();
                this.scene.start("psychicParry");
            }

            return;
        }

        let my = this.my;

        let dt = delta / 1000;

        if (Phaser.Input.Keyboard.JustDown(this.shift)) {
            this.isParrying = true;
            this.mode = "parry";

            this.time.delayedCall(700, () => {
                this.isParrying = false;
                this.mode = "attack";
            });
        }

        let currentSpeed;

        if (this.isParrying) {
            currentSpeed = this.playerSpeed * 0.35;
        } else {
            currentSpeed = this.playerSpeed;
        }

        if (this.left.isDown && my.sprite.player.x > 20) {
            my.sprite.player.x -= currentSpeed * dt;
        }

        if (this.right.isDown && my.sprite.player.x < game.config.width - 20) {
            my.sprite.player.x += currentSpeed * dt;
        }

        if (Phaser.Input.Keyboard.JustDown(this.space)) {
            if (my.sprite.bullet.length < this.maxBullets) {
                let bullet = this.add.sprite(
                    my.sprite.player.x,
                    my.sprite.player.y - 20,
                    "bullet"
                );

                bullet.damage = 1;
                bullet.vx = 0;
                bullet.vy = -this.bulletSpeed;

                my.sprite.bullet.push(bullet);
            }
        }

        this.parryFX.x = my.sprite.player.x;
        this.parryFX.y = my.sprite.player.y;

        if (this.isParrying) {
            this.parryFX.setAlpha(1);
            this.parryFX.rotation += 0.15;
            this.parryFX.setScale(1.05 + Math.sin(time * 0.02) * 0.08);
        } else {
            this.parryFX.setAlpha(0);
            this.parryFX.rotation = 0;
            this.parryFX.setScale(1.05);
        }

        this.modeText.setText("Mode: " + this.mode);
        this.waveText.setText("Wave: " + this.wave);

        let boss = my.sprite.enemies.find(e => e.isBoss && e.visible);

        if (boss) {
            this.bossHpText.setText(
                "BOSS HP: " + Math.max(0, boss.hp) + "/" + boss.maxHp
            );
        } else {
            this.bossHpText.setText("");
        }

        for (let bullet of my.sprite.bullet) {
            bullet.y -= this.bulletSpeed * dt;
        }

        for (let enemy of my.sprite.enemies) {

if (enemy.path && !enemy.enterFormation) {

    enemy.pathDelay -= delta;

    if (enemy.pathDelay > 0) {
        continue;
    }

    enemy.pathT += (enemy.pathSpeed * dt);

    enemy.pathT = Phaser.Math.Clamp(
        enemy.pathT,
        0,
        1
    );

    let point = enemy.path.getPoint(enemy.pathT);

    if (point) {

        enemy.x = point.x;
        enemy.y = point.y;
    }

    if (enemy.pathT >= 1) {

        enemy.enterFormation = true;

        enemy.rotation = Math.PI;
    }

    continue;
}

            if (!enemy.visible || enemy.dead) continue;

            if (enemy.bigRhythmParry) {
                this.updateBigRhythmParryEnemy(enemy, time, delta);
            }

            if (enemy.isBoss) {
                this.updateBoss(enemy, time, delta, dt);
                continue;
            }

if (enemy.chargerShip) {

    if (!enemy.returning) {

        enemy.y += enemy.speed * dt;

        enemy.x += Math.sin(time * 0.004 + enemy.y * 0.02) * 1.2;

        if (enemy.y > game.config.height + 60) {

            enemy.returning = true;

            enemy.alpha = 0.45;

            enemy.y = -50;

            enemy.x = Phaser.Math.Between(
                80,
                game.config.width - 80
            );

            enemy.speed *= 1.12;
        }

    } else {

        enemy.alpha = Phaser.Math.Linear(
            enemy.alpha,
            1,
            0.08
        );

        enemy.y += enemy.speed * dt;

        if (enemy.y >= 120) {
            enemy.returning = false;
        }
    }

    continue;
}

if (enemy.enterFormation) {

    enemy.x += enemy.dir * enemy.speed * dt;

    if (enemy.x < 50) {

        enemy.x = 50;

        enemy.dir = 1;

        enemy.y += 28;
    }

    if (enemy.x > game.config.width - 50) {

        enemy.x = game.config.width - 50;

        enemy.dir = -1;

        enemy.y += 28;
    }

} else {

    enemy.x += enemy.dir * enemy.speed * dt;

    enemy.y += enemy.verticalDir * 35 * dt;
}

            enemy.y += Math.sin(time * 0.002 + enemy.x * 0.01) * 0.3;

            if (enemy.x < 40) {
                enemy.x = 40;
                enemy.dir = 1;
                enemy.y += 20;
            }

            if (enemy.x > game.config.width - 40) {
                enemy.x = game.config.width - 40;
                enemy.dir = -1;
                enemy.y += 20;
            }

            if (enemy.y > game.config.height - 140) {
                enemy.y = game.config.height - 140;
                enemy.verticalDir = -1;
            }

            if (enemy.y < 80) {
                enemy.y = 80;
                enemy.verticalDir = 1;
            }
        }

        this.handlePlayerBullets();
        this.handleEnemyBullets(dt);
        this.handleEnemyTouchingPlayer();

        my.sprite.bullet = my.sprite.bullet.filter(
            b => b.active && b.y > -50
        );

        my.sprite.enemyBullet = my.sprite.enemyBullet.filter(
            b => b.active && b.y < game.config.height + 100 && b.y > -100 && b.x > -100 && b.x < game.config.width + 100
        );

        my.sprite.enemies = my.sprite.enemies.filter(
            e => e.active && e.visible && !e.dead
        );

        if (my.sprite.enemies.length === 0) {
            this.wave++;
            this.spawnWave();
        }

        if (this.playerLives <= 0 && !this.gameOver) {
            this.endGame();
        }
    }

    updateBigRhythmParryEnemy(enemy, time, delta) {
        if (enemy.parryFX) {
            enemy.parryFX.x = enemy.x;
            enemy.parryFX.y = enemy.y;
        }

        enemy.parryTimer += delta;

        if (!enemy.isParrying && enemy.parryTimer >= enemy.parryCooldown) {
            enemy.isParrying = true;
            enemy.parryTimer = 0;

            enemy.setTint(0x00ffff);
            enemy.setAlpha(0.85);

            if (enemy.parryFX) {
                enemy.parryFX.setAlpha(1);
            }
        }

        if (enemy.isParrying) {
            if (enemy.parryFX) {
                enemy.parryFX.rotation += 0.09;
                enemy.parryFX.setScale(1.45 + Math.sin(time * 0.018) * 0.08);
            }
        }

        if (enemy.isParrying && enemy.parryTimer >= enemy.parryDuration) {
            enemy.isParrying = false;
            enemy.parryTimer = 0;

            enemy.clearTint();
            enemy.setAlpha(1);

            if (enemy.parryFX) {
                enemy.parryFX.setAlpha(0);
                enemy.parryFX.rotation = 0;
                enemy.parryFX.setScale(1.45);
            }
        }
    }

    updateBoss(boss, time, delta, dt) {
        boss.x += boss.dir * boss.speed * dt;

        if (boss.x < 80) {
            boss.x = 80;
            boss.dir = 1;
        }

        if (boss.x > game.config.width - 80) {
            boss.x = game.config.width - 80;
            boss.dir = -1;
        }

        if (!boss.phase2 && boss.hp <= boss.maxHp * 0.5) {
            boss.phase2 = true;
            boss.speed *= 1.35;
            boss.setTint(0xff8800);
        }

        if (boss.parryFX) {
            boss.parryFX.x = boss.x;
            boss.parryFX.y = boss.y;
        }

        if (boss.phase2) {
            boss.parryTimer += delta;

            if (!boss.isParrying && boss.parryTimer >= boss.parryCooldown) {
                boss.isParrying = true;
                boss.parryTimer = 0;

                boss.setTint(0x00ffff);

                if (boss.parryFX) {
                    boss.parryFX.setAlpha(1);
                }
            }

            if (boss.isParrying) {
                if (boss.parryFX) {
                    boss.parryFX.rotation += 0.08;
                    boss.parryFX.setScale(2.35 + Math.sin(time * 0.015) * 0.15);
                }
            }

            if (boss.isParrying && boss.parryTimer >= boss.parryDuration) {
                boss.isParrying = false;
                boss.parryTimer = 0;

                boss.setTint(0xff8800);

                if (boss.parryFX) {
                    boss.parryFX.setAlpha(0);
                    boss.parryFX.rotation = 0;
                    boss.parryFX.setScale(2.35);
                }
            }
        }
    }

enemyShoot(enemy) {

    if (this.gameOver) return;
    if (!enemy || !enemy.visible || enemy.dead) return;

    if (enemy.fastShooter) {

        for (let i = -1; i <= 1; i++) {

            let bullet = this.add.sprite(
                enemy.x + (i * 10),
                enemy.y + 20,
                "enemyBulletSprite"
            );

            bullet.setAngle(180);
            bullet.setTint(0xff6666);

            bullet.speed = 500;
            bullet.vx = i * 60;
            bullet.vy = 500;

            bullet.isParried = false;
            bullet.isBossParried = false;

            this.my.sprite.enemyBullet.push(bullet);
        }

        return;
    }

    if (enemy.chargerShip) {

        let bullet = this.add.sprite(
            enemy.x,
            enemy.y + 20,
            "enemyBulletSprite"
        );

        bullet.setAngle(180);
        bullet.setTint(0xffff00);

        bullet.speed = 650;
        bullet.vx = 0;
        bullet.vy = 650;

        bullet.isParried = false;
        bullet.isBossParried = false;

        this.my.sprite.enemyBullet.push(bullet);

        return;
    }

    if (enemy.parryOnly) {

        for (let i = -1; i <= 1; i++) {

            let bullet = this.add.sprite(
                enemy.x,
                enemy.y + 20,
                "enemyBulletSprite"
            );

            bullet.setAngle(180);
            bullet.setTint(0x00ffff);

            bullet.speed = 280;
            bullet.vx = i * 90;
            bullet.vy = 280;

            bullet.isParried = false;
            bullet.isBossParried = false;

            this.my.sprite.enemyBullet.push(bullet);
        }

        return;
    }

    let bullet = this.add.sprite(
        enemy.x,
        enemy.y + 20,
        "enemyBulletSprite"
    );

    bullet.setAngle(180);
    bullet.setTint(0xff0000);

    bullet.speed = 350;
    bullet.vx = 0;
    bullet.vy = 350;

    bullet.isParried = false;
    bullet.isBossParried = false;

    this.my.sprite.enemyBullet.push(bullet);
}

    bossShoot(boss) {
        if (this.gameOver) return;
        if (!boss || !boss.visible || boss.dead) return;

        if (!boss.phase2) {
            for (let i = -1; i <= 1; i++) {
                this.spawnEnemyBullet(
                    boss.x + (i * 30),
                    boss.y + 20,
                    i * 45,
                    300,
                    0xff0000
                );
            }

            return;
        }

        let bossTier = Math.floor(this.wave / 5);

        let centerSpeed = 320 + (bossTier * 60);
        let sideSpeed = 260 + (bossTier * 45);
        let spread = 90 + (bossTier * 20);

        this.spawnEnemyBullet(
            boss.x,
            boss.y + 35,
            0,
            centerSpeed,
            0xff6600
        );

        this.spawnEnemyBullet(
            boss.x - 25,
            boss.y + 35,
            -spread,
            sideSpeed,
            0xff6600
        );

        this.spawnEnemyBullet(
            boss.x + 25,
            boss.y + 35,
            spread,
            sideSpeed,
            0xff6600
        );

        if (bossTier >= 2) {
            this.spawnEnemyBullet(
                boss.x - 50,
                boss.y + 35,
                -(spread + 70),
                sideSpeed - 20,
                0xffff00
            );

            this.spawnEnemyBullet(
                boss.x + 50,
                boss.y + 35,
                spread + 70,
                sideSpeed - 20,
                0xffff00
            );
        }
    }

    spawnEnemyBullet(x, y, vx, vy, tint) {
        if (this.gameOver) return;

        let bullet = this.add.sprite(
            x,
            y,
            "enemyBulletSprite"
        );

        bullet.setAngle(180);
        bullet.setTint(tint);

        bullet.speed = vy;
        bullet.vx = vx;
        bullet.vy = vy;
        bullet.isParried = false;
        bullet.isBossParried = false;
        bullet.hit = false;

        this.my.sprite.enemyBullet.push(bullet);
    }

    handlePlayerBullets() {
        let my = this.my;

        for (let bullet of [...my.sprite.bullet]) {
            if (!bullet.active) continue;

            for (let enemy of my.sprite.enemies) {
                if (!enemy.visible || enemy.dead) continue;

                let hitEnemy = this.collides(enemy, bullet);

                let hitParryFX =
                    (
                        enemy.isBoss ||
                        enemy.bigRhythmParry
                    ) &&
                    enemy.isParrying &&
                    enemy.parryFX &&
                    this.collides(enemy.parryFX, bullet);

                if (hitEnemy || hitParryFX) {
                    if (
                        (enemy.isBoss || enemy.bigRhythmParry) &&
                        enemy.isParrying
                    ) {
                        this.reflectPlayerBullet(enemy, bullet);
                        break;
                    }

                    if (enemy.parryOnly) {
                        this.spawnPuff(bullet.x, bullet.y, 0.15);
                        bullet.destroy();
                        break;
                    }

                    bullet.destroy();

                    if (enemy.isBoss) {
                        this.damageBoss(enemy, bullet.damage || 1);
                        break;
                    }

                    if (enemy.bigRhythmParry) {
                        enemy.hp -= bullet.damage || 1;

                        this.spawnPuff(enemy.x, enemy.y, 0.25);
                        this.hitSound.play();

                        if (enemy.hp <= 0) {
                            this.killEnemy(enemy, false);
                        }

                        break;
                    }

                    this.killEnemy(enemy, false);
                    break;
                }
            }
        }
    }

    reflectPlayerBullet(enemy, bullet) {
        let my = this.my;

        this.spawnPuff(bullet.x, bullet.y, 0.22);

        bullet.setTint(0x00ffff);
        bullet.setAngle(180);

        bullet.vx = (bullet.x - enemy.x) * 2.5;
        bullet.vy = 520;

        bullet.isBossParried = true;
        bullet.isParried = false;
        bullet.hit = false;

        my.sprite.enemyBullet.push(bullet);

        let index = my.sprite.bullet.indexOf(bullet);

        if (index > -1) {
            my.sprite.bullet.splice(index, 1);
        }
    }

    handleEnemyBullets(dt) {
        let my = this.my;

        for (let bullet of my.sprite.enemyBullet) {
            if (!bullet.active) continue;

            if (bullet.isParried) {
                bullet.y -= this.bulletSpeed * dt;
            } else if (bullet.isBossParried) {
                bullet.x += bullet.vx * dt;
                bullet.y += bullet.vy * dt;
            } else {
                bullet.x += (bullet.vx || 0) * dt;
                bullet.y += (bullet.vy || bullet.speed) * dt;
            }
        }

        for (let bullet of my.sprite.enemyBullet) {
            if (!bullet.active) continue;

            if (
                this.isParrying &&
                !bullet.isParried &&
                !bullet.isBossParried &&
                this.collides(this.parryFX, bullet)
            ) {
                bullet.setTint(0x00ffff);

                bullet.isParried = true;
                bullet.hit = true;

                bullet.vx = 0;
                bullet.damage = 5;

                continue;
            }

            if (
                !bullet.isParried &&
                !bullet.isBossParried &&
                this.collides(my.sprite.player, bullet)
            ) {
                bullet.destroy();

                this.playerLives--;

                this.livesText.setText(
                    "Lives: " + this.playerLives
                );

                this.hitSound.play();

                this.spawnPuff(
                    my.sprite.player.x,
                    my.sprite.player.y,
                    0.25
                );
            }

            if (
                bullet.isBossParried &&
                this.collides(my.sprite.player, bullet)
            ) {
                bullet.destroy();

                this.playerLives--;

                this.livesText.setText(
                    "Lives: " + this.playerLives
                );

                this.hitSound.play();

                this.spawnPuff(
                    my.sprite.player.x,
                    my.sprite.player.y,
                    0.35
                );
            }
        }

        for (let bullet of my.sprite.enemyBullet) {
            if (!bullet.active) continue;
            if (!bullet.isParried) continue;

            for (let enemy of my.sprite.enemies) {
                if (!enemy.visible || enemy.dead) continue;

                if (this.collides(enemy, bullet)) {
                    bullet.destroy();

                    if (enemy.isBoss) {
                        this.damageBoss(enemy, 5, true);
                        break;
                    }

                    this.killEnemy(enemy, true);
                    break;
                }
            }
        }
    }

    handleEnemyTouchingPlayer() {
        let my = this.my;

        for (let enemy of my.sprite.enemies) {
            if (!enemy.visible || enemy.dead) continue;

            if (this.collides(enemy, my.sprite.player)) {
                this.spawnPuff(enemy.x, enemy.y, enemy.isBoss ? 0.45 : 0.3);

                if (!enemy.isBoss) {
                    this.destroyEnemyObject(enemy);
                }

                if (!this.isParrying) {
                    this.playerLives--;

                    this.livesText.setText(
                        "Lives: " + this.playerLives
                    );

                    this.hitSound.play();
                }
            }
        }
    }

    damageBoss(enemy, damageAmount, parriedBonus) {
        if (!enemy || !enemy.visible || enemy.dead) return;

        if (enemy.isParrying) {
            this.spawnPuff(enemy.x, enemy.y, 0.3);
            return;
        }

        enemy.hp -= damageAmount;

        if (enemy.phase2) {
            enemy.setTint(0xff8800);
        } else {
            enemy.setTint(
                Phaser.Display.Color.GetColor(
                    255,
                    Math.max(0, enemy.hp * 6),
                    Math.max(0, enemy.hp * 6)
                )
            );
        }

        this.hitSound.play();

        this.add.sprite(
            enemy.x,
            enemy.y,
            "whitePuff03"
        ).setScale(parriedBonus ? 0.45 : 0.35).play("puff");

        if (enemy.hp <= 0) {
            this.killEnemy(enemy, parriedBonus);
        }
    }

    killEnemy(enemy, parriedBonus) {
        if (!enemy || enemy.dead) return;

        enemy.dead = true;
        enemy.visible = false;

        let puffScale = 0.25;

        if (enemy.isBoss) {
            puffScale = 0.8;
        }

        if (enemy.bigRhythmParry) {
            puffScale = 0.45;
        }

        this.puff = this.add.sprite(
            enemy.x,
            enemy.y,
            "whitePuff03"
        ).setScale(puffScale).play("puff");

        if (enemy.isBoss) {
            this.myScore += parriedBonus ? enemy.scorePoints * 2 : enemy.scorePoints;
            this.playerLives++;

            this.livesText.setText(
                "Lives: " + this.playerLives
            );
        } else {
            this.myScore += parriedBonus ? enemy.scorePoints * 2 : enemy.scorePoints;
        }

        this.updateScore();
        this.hitSound.play();

        this.puff.on(
            Phaser.Animations.Events.ANIMATION_COMPLETE,
            () => {
                this.destroyEnemyObject(enemy);
            }
        );
    }

    destroyEnemyObject(enemy) {
        if (!enemy) return;

        enemy.dead = true;
        enemy.visible = false;

        if (enemy.parryFX) {
            enemy.parryFX.destroy();
            enemy.parryFX = null;
        }

        enemy.destroy();
    }

    spawnPuff(x, y, scale) {
        this.add.sprite(
            x,
            y,
            "whitePuff03"
        ).setScale(scale).play("puff");
    }

    endGame() {
        let my = this.my;

        this.gameOver = true;

        if (this.enemyShootEvent) {
            this.enemyShootEvent.remove();
        }

        for (let bullet of my.sprite.enemyBullet) {
            bullet.destroy();
        }

        for (let bullet of my.sprite.bullet) {
            bullet.destroy();
        }

        my.sprite.enemyBullet = [];
        my.sprite.bullet = [];

        this.add.rectangle(
            game.config.width / 2,
            game.config.height / 2,
            game.config.width,
            game.config.height,
            0x000000,
            0.7
        );

        this.add.text(
            game.config.width / 2,
            game.config.height / 2 - 30,
            "GAME OVER",
            {
                fontSize: "40px",
                fill: "#ffffff"
            }
        ).setOrigin(0.5);

        this.add.text(
            game.config.width / 2,
            game.config.height / 2 + 20,
            "Press R to Restart",
            {
                fontSize: "20px",
                fill: "#ffffff"
            }
        ).setOrigin(0.5);
    }

    collides(a, b) {
        if (!a || !b) return false;
        if (!a.visible || !b.visible) return false;
        if (!a.active || !b.active) return false;

        if (
            Math.abs(a.x - b.x) >
            (a.displayWidth / 2 + b.displayWidth / 2)
        ) return false;

        if (
            Math.abs(a.y - b.y) >
            (a.displayHeight / 2 + b.displayHeight / 2)
        ) return false;

        return true;
    }

    updateScore() {
        this.my.text.score.setText(
            "Score " + this.myScore
        );
    }
}