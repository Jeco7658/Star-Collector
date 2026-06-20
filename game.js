class Menu extends Phaser.Scene {

    constructor() {
        super("Menu");
    }

    preload() {

        this.load.audio('menuBgm', 'sfx/bgm1.mp3');
        this.load.audio('click', 'sfx/click1.mp3');

    }

    create() {

        // Menu BGM
        this.menuBgm = this.sound.add(
            'menuBgm',
            {
                loop: true,
                volume: 0.3
            }
        );

        this.menuBgm.play();

        this.add.text(
            400,
            200,
            "STAR COLLECTOR",
            {
                fontFamily: 'GameFont',
                fontSize: '82px',
                color: '#ffffff'
            }
        )
        .setOrigin(0.5);

        let playBtn = this.add.text(
            400,
            350, 
            "PLAY GAME",
            {
                fontFamily: 'GameFont',
                fontSize: '64px',
                color: '#ff1e00'
            }
        )
        .setOrigin(0.5)
        .setInteractive();

        // Hover glow
        playBtn.on('pointerover', () => {

            playBtn.setAlpha(0.85);

            this.tweens.add({
                targets: playBtn,
                scaleX: 1.1,
                scaleY: 1.1,
                alpha: 1,
                duration: 150
            });
        });

        playBtn.on('pointerout', () => {

            playBtn.clearTint();

            this.tweens.add({
                targets: playBtn,
                scaleX: 1,
                scaleY: 1,
                alpha: 0.85,
                duration: 150
            });
        });


        // Play Button
        playBtn.on(
            'pointerdown',
            () => {

                this.sound.play('click');

                this.menuBgm.stop();

                this.scene.start('Game');
            }
        );

        this.add.text(
            400,
            420,
            "Collect all stars!",
            {
                fontFamily: 'GameFont',
                fontSize: '24px'
            }
        )
        .setOrigin(0.5);
    }
}


class Game extends Phaser.Scene {

    constructor() {
        super("Game");
    }

    preload() {

        this.load.image('platform', 'assets/platform2.png');
        this.load.image('star', 'assets/star.png');
        this.load.image('bigStar', 'assets/star2.png');
        this.load.image('heart', 'assets/heart.png');
        this.load.image('eye', 'assets/redeye.png');

        this.load.image('patrol', 'assets/enemy.png');
        this.load.image('chase', 'assets/enemy3.png');

        this.load.image('idle', 'assets/player_idle.png');

        this.load.image('walkR1', 'assets/player_right1.png');
        this.load.image('walkR2', 'assets/player_right2.png');
        this.load.image('walkR3', 'assets/player_right3.png');
        this.load.image('walkR4', 'assets/player_right4.png');

        this.load.image('walkL1', 'assets/player_left1.png');
        this.load.image('walkL2', 'assets/player_left2.png');
        this.load.image('walkL3', 'assets/player_left3.png');
        this.load.image('walkL4', 'assets/player_left4.png');

        this.load.audio('bgm', 'sfx/bgm4.ogg');

        this.load.audio('jump', 'sfx/jump1.wav');
        this.load.audio('collect', 'sfx/clickorcollect1.mp3');
        this.load.audio('hit', 'sfx/hit2.wav');
        this.load.audio('enemyDead', 'sfx/hit5.wav');

        this.load.audio('victory', 'sfx/victory1.mp3');
        this.load.audio('gameover', 'sfx/game_over1.wav');

        this.load.audio('click', 'sfx/click1.mp3');

    }

    create() {

        this.score = 0;
        this.starCount = 0;
        this.lives = 3;
        this.timeLeft = 60;
        this.isInvulnerable = false;
        this.gameEnded = false;
        this.isKnockedBack = false;

        this.collectPitch = 1;
        this.isMuted = false;

        this.bgm = this.sound.add(
            'bgm',
            {
                loop: true,
                volume: 0.2
            }
        );

        this.bgm.play();

        this.highScore = localStorage.getItem('highScore') || 0;

        document.fonts.ready.then(() => {
            this.scoreText.setFontFamily('GameFont');
            this.starText.setFontFamily('GameFont');
            this.timerText.setFontFamily('GameFont');
        });

        // Tall world

        this.physics.world.setBounds(
            0,
            -2200,
            800,
            3000
        );

        // Platforms

        this.platforms = this.physics.add.staticGroup();

        this.platforms.create(400, 650, 'platform');

        this.platforms.create(600, 500, 'platform');
        this.platforms.create(250, 350, 'platform');
        this.platforms.create(500, 200, 'platform');
        this.platforms.create(150, 50, 'platform');

        this.platforms.create(650, -100, 'platform');
        this.platforms.create(350, -250, 'platform');
        this.platforms.create(550, -400, 'platform');
        this.platforms.create(250, -550, 'platform');
        this.platforms.create(650, -700, 'platform');
        this.platforms.create(400, -850, 'platform');

        // Red Eye
        this.eye = this.add.image(
            400,      // center of map
            -1350,    // near top of map
            'eye'
        );
        this.eye.setScale(0.5);

        // Player

        this.player = this.physics.add.sprite(
            100,
            550,
            'idle'
        );

        this.player.setScale(0.2);

        this.player.setBounce(0.1);
        this.player.setCollideWorldBounds(true);

        this.physics.add.collider(
            this.player,
            this.platforms
        );

        // Animations
        this.walkRightFrames = [
            'walkR1',
            'walkR2',
            'walkR3',
            'walkR4'
        ];

        this.walkLeftFrames = [
            'walkL1',
            'walkL2',
            'walkL3',
            'walkL4'
        ];

        this.currentWalkFrame = 0;
        this.facing = "right";

        // Custom animation timer
        this.time.addEvent({

            delay: 120,
    
            loop: true,

            callback: () => {
                if (this.gameEnded) {
                    return;
                }

                if (this.cursors.left.isDown || this.keys.A.isDown) {

                    this.currentWalkFrame++;
        
                    if (
                        this.currentWalkFrame >=
                        this.walkLeftFrames.length
                    ) {
                        this.currentWalkFrame = 0;
                    }

                    this.player.setTexture(
                        this.walkLeftFrames[
                            this.currentWalkFrame
                        ]
                    );
                }

                else if (
                    this.cursors.right.isDown || this.keys.D.isDown) {

                    this.currentWalkFrame++;

                    if (
                        this.currentWalkFrame >=
                        this.walkRightFrames.length
                    ) {
                        this.currentWalkFrame = 0;
                    }

                    this.player.setTexture(
                        this.walkRightFrames[
                            this.currentWalkFrame
                        ]
                    );
                }
                
            }
        });

        // Stars

        this.stars = this.physics.add.group();

        const starPositions = [

            [600, 450],
            [250, 300],
            [500, 150],
            [150, 0],
            [650, -150],

            [350, -300],
            [550, -500],
            [250, -700],
            [650, -900],
            [400, -1150]
        ];

        starPositions.forEach(pos => {

            this.stars.create(
                pos[0],
                pos[1],
                'star'
            );

        });

        // Big Star
        this.bigStar = this.stars.create(
            400,
            -1150,
            'bigStar'
        );
        this.bigStar.setScale(1);
        this.bigStar.body.allowGravity = false;
        this.bigStar.setImmovable(true);

        this.physics.add.collider(
            this.stars,
            this.platforms
        );

        this.physics.add.overlap(
            this.player,
            this.stars,
            this.collectStar,
            null,
            this
        );

        // UI

        this.scoreText = this.add.text(
            16,
            16,
            'Score: 0',
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                fill: '#ffffff'
            }
        );

        this.starText = this.add.text(
            16,
            50,
            'Stars: 0/11',
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                fill: '#ffffff'
            }
        );

        this.timerText = this.add.text(
            620,
            16,
            'Time: 60',
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                fill: '#ffffff'
            }
        );

        // Mute Button
        this.muteButton = this.add.text(
            730,
            110,
            "🔊",
            {
                fontSize: '32px'
            }
        );

        this.muteButton
            .setScrollFactor(0)
            .setInteractive();

            // Hover effect

            this.muteButton.on('pointerover', () => {

                this.muteButton.setAlpha(0.8);

                this.tweens.add({
                    targets: this.muteButton,
                    scaleX: 1.2,
                    scaleY: 1.2,
                    alpha: 1,
                    duration: 100
                });

            });

            // Mouse leaves
            this.muteButton.on('pointerout', () => {

                this.muteButton.clearTint();

                this.tweens.add({
                    targets: this.muteButton,
                    scaleX: 1,
                    scaleY: 1,
                    alpha: 0.8,
                    duration: 100
                });

            });

        this.muteButton.on(
    
            'pointerdown', () => {

                this.tweens.add({
                    targets: this.muteButton,
                    scaleX: 0.5,
                    scaleY: 0.5,
                    duration: 25,
                    yoyo: true
                });

                this.isMuted = !this.isMuted;
                this.sound.mute = this.isMuted;

                this.muteButton.setText(
                    this.isMuted
                    ? "🔇"
                    : "🔊"
                );
            }
        );

        // Hearts

        this.hearts = [];

        for (let i = 0; i < 3; i++) {

            let heart = this.add.image(
                645 + i * 40, 
                65,
                'heart'
            );

            heart.setDisplaySize(32, 32);

            heart.setScrollFactor(0);

            this.hearts.push(heart);
        }

        // Fix UI to screen

        this.scoreText.setScrollFactor(0);
        this.starText.setScrollFactor(0);
        this.timerText.setScrollFactor(0);

        this.hearts.forEach(heart => {
            heart.setScrollFactor(0);
        });

        // Timer

        this.time.addEvent({

            delay: 1000,

            callback: () => {

                this.timeLeft--;

                this.timerText.setText(
                    'Time: ' + this.timeLeft
                );

                if (this.timeLeft < 10) {
                    this.timerText.setColor('#ff0000');
                }

                if (this.timeLeft <= 0 && !this.gameEnded) {
                    this.showGameOver("TIME'S UP!");
                }

            },

            loop: true
        });

        // Patrol Enemy

        this.patrolEnemy =
            this.physics.add.sprite(
                550,
                -430,
                'patrol'
            );

            this.patrolEnemy.setScale(0.3);

        this.patrolEnemy.setVelocityX(100);

        this.physics.add.collider(
            this.patrolEnemy,
            this.platforms
        );

        // Chase Enemy

        this.chaseEnemy =
            this.physics.add.sprite(
                250,
                -650,
                'chase'
            );

            this.chaseEnemy.setScale(0.3);

        this.physics.add.collider(
            this.chaseEnemy,
            this.platforms
        );

        // Enemy collisions

        this.physics.add.collider(
            this.player,
            this.patrolEnemy,
            this.enemyHit,
            null,
            this
        );

        this.physics.add.collider(
            this.player,
            this.chaseEnemy,
            this.enemyHit,
            null,
            this
        );

        // Particles

        this.particles = this.add.particles('star');

        this.starBurst =
        this.particles.createEmitter({

            speed: {
                min: 100,
                max: 300
            },

            scale: {
                start: 0.3,
                end: 0
            },

            lifespan: 600,

            quantity: 20,

            on: false
        });

        // Controls

        this.cursors =
            this.input.keyboard.createCursorKeys();

            this.keys = this.input.keyboard.addKeys({
                W: Phaser.Input.Keyboard.KeyCodes.W,
                A: Phaser.Input.Keyboard.KeyCodes.A,
                S: Phaser.Input.Keyboard.KeyCodes.S,
                D: Phaser.Input.Keyboard.KeyCodes.D
            });

        // Camera

        this.cameras.main.startFollow(
            this.player
        );

        this.cameras.main.setBounds(
            0,
            -2200,
            800,
            3000
        );
        
    }

    update() {

        if (this.gameEnded) {
            return;
        }

        if (this.isKnockedBack) {
            return;
        }

        if (this.cursors.left.isDown || this.keys.A.isDown) {

            this.player.setVelocityX(-180);

            this.facing = "left";

        } else if (this.cursors.right.isDown || this.keys.D.isDown) {

            this.player.setVelocityX(180);

            this.facing = "right";

        } else {

            this.player.setVelocityX(0);

            this.player.setTexture('idle');
        }

        // Jumping
        if (
            (
                Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
                Phaser.Input.Keyboard.JustDown(this.keys.W)
            ) &&
            this.player.body.blocked.down
        )
        
        {
            this.player.setVelocityY(-550);

            this.sound.play('jump', {
                volume: 0.05
            });
            this.player.setScale(
                0.25,
                0.15
            );

            this.tweens.add({

                targets: this.player,

                scaleX: 0.2,
                scaleY: 0.2,

                duration: 150
            });
        }

        // Patrol Enemy

        if (this.patrolEnemy.x > 785) { 

            this.patrolEnemy.setVelocityX(-100);
        }

        if (this.patrolEnemy.x < 450) {

            this.patrolEnemy.setVelocityX(100);
        }

        // Chase Enemy

        if (!this.chaseEnemy.active) {
            return;
        }

        let distance =
            Phaser.Math.Distance.Between(
                this.player.x,
                this.player.y,
                this.chaseEnemy.x,
                this.chaseEnemy.y
            );

        if (distance < 200) {

            this.physics.moveToObject(
                this.chaseEnemy,
                this.player,
                100
            );

        } else {

            this.chaseEnemy.setVelocity(0);
        }
    }

    collectStar(player, star) {

        star.disableBody(true, true);

        this.score += 10;
        this.starCount++;

        this.scoreText.setText(
            'Score: ' + this.score
        );

        this.starText.setText(
            'Stars: ' +
            this.starCount +
            '/11'
        );

        console.log(
            'Score:',
            this.score
        );

        this.starBurst.explode(
            20,
            star.x,
            star.y
        );

        this.sound.play(
            'collect',
            {
                rate:
                this.collectPitch
            }
        );

        this.collectPitch += 0.03;

        if (
            this.collectPitch > 1.4
        ) {
            this.collectPitch = 1;
        }

        this.tweens.add({

            targets:
            this.scoreText,

            scaleX: 1.3,
            scaleY: 1.3,

            duration: 100,

            yoyo: true
        });


        if (this.starCount >= 11 && !this.gameEnded) {
            this.showVictory();
        }


    }

    hideUI() {
    
        this.scoreText.setVisible(false);
        this.starText.setVisible(false);
        this.timerText.setVisible(false);
        this.muteButton.setVisible(false);
    
        this.hearts.forEach(heart => {
            heart.setVisible(false);
        });
    }

    // Game Over
    showGameOver(message) {

        console.log("GAME OVER SCREEN");

        if (this.bgm) {
            this.bgm.stop();
        }

        this.sound.play(
            'gameover'
        );

        if (this.gameEnded) return;
        this.gameEnded = true;

        this.hideUI();

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem(
                'highScore',
                this.highScore
            );
        }

        this.player.setVelocity(0);
        this.player.body.enable = false;

        if (this.patrolEnemy.active) {
            this.patrolEnemy.setVelocity(0);
            this.patrolEnemy.body.enable = false;
        }

        if (this.chaseEnemy.active) {
            this.chaseEnemy.setVelocity(0);
            this.chaseEnemy.body.enable = false;
        }

        const centerX = 400;
        const centerY = 350;

        const bg = this.add.graphics();

        bg.fillStyle(0x000000, 0.8);
        bg.fillRect(0, 0, 800, 700);

        bg.setScrollFactor(0);

        // Display Game Over Text
        this.add.text(
            centerX,
            centerY - 120,
            message,
            {
                fontFamily: 'GameFont',
                fontSize: '64px',
                color: '#ff0000'
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0);

        // Display Score and High Score
        this.add.text(
            centerX,
            centerY - 40,
            'Score: ' + this.score,
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                color: '#ffffff'
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0);

        // High Score
        this.add.text(
            centerX,
            centerY + 10,
            'High Score: ' + this.highScore,
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                color: '#ffff00'
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0);

        // Play Again Button
        let button = this.add.text(
            centerX, 
            centerY + 100, 
            'PLAY AGAIN',
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                color: 'white',
                // backgroundColor: 'black',
                // padding: {
                //     x: 20,
                //     y: 10
                // }
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setInteractive();

        // Hover glow
        button.on('pointerover', () => {

            button.setAlpha(0.85);

            this.tweens.add({
                targets: button,
                scaleX: 1.1,
                scaleY: 1.1,
                alpha: 1,
                duration: 150
            });

        });

        button.on('pointerout', () => {

            button.clearTint();

            this.tweens.add({
                targets: button,
                scaleX: 1,
                scaleY: 1,
                alpha: 0.85,
                duration: 150
            });

        });


        button.on('pointerdown', () => {

                this.sound.play(
                    'click'
            );
            this.scene.restart();
        });

        // Return to Menu Button
        let menuBtn = this.add.text(
            centerX,
            centerY + 160,
            'RETURN TO MENU',
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                color: 'white'
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setInteractive();

        // Hover glow
        menuBtn.on('pointerover', () => {

            menuBtn.setAlpha(0.85);

            this.tweens.add({
                targets: menuBtn,
                scaleX: 1.1,
                scaleY: 1.1,
                alpha: 1,
                duration: 150
            });

        });

        menuBtn.on('pointerout', () => {

            menuBtn.clearTint();

            this.tweens.add({
                targets: menuBtn,
                scaleX: 1,
                scaleY: 1,
                alpha: 0.85,
                duration: 150
            });

        });

        menuBtn.on('pointerdown', () => {

            this.sound.play('click');
            this.scene.start('Menu');
        });
    }

    // Victory
    showVictory() {

        console.log("VICTORY SCREEN");

        if (this.bgm) {
            this.bgm.stop();
        }

        this.sound.play(
            'victory'
        );

        if (this.gameEnded) return;
        this.gameEnded = true;

        this.hideUI();

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem(
                'highScore',
                this.highScore
            );
        }
    
        this.player.setVelocity(0);
        this.player.body.enable = false;

        if (this.patrolEnemy.active) {
            this.patrolEnemy.setVelocity(0);
            this.patrolEnemy.body.enable = false;
        }

        if (this.chaseEnemy.active) {
            this.chaseEnemy.setVelocity(0);
            this.chaseEnemy.body.enable = false;
        }

        const centerX = 400;
        const centerY = 350;
    
        const bg = this.add.graphics();

        bg.fillStyle(0x000000, 0.8);
        bg.fillRect(0, 0, 800, 700);

        bg.setScrollFactor(0);

        // Display Victory Text
        this.add.text(
            centerX,
            centerY - 120,
            'YOU WIN!',
            {
                fontFamily: 'GameFont',
                fontSize: '64px',
                color: '#00ff00'
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0);
    
        // Display Score and High Score
        this.add.text(
            centerX,
            centerY - 40,
            'Score: ' + this.score,
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                color: '#ffffff'
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0);

        // High Score
        this.add.text(
            centerX,
            centerY + 10,
            'High Score: ' + this.highScore,
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                color: '#ffff00'
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0);
    
        // Play Again Button
        let button = this.add.text(
            centerX,
            centerY + 100,
            'PLAY AGAIN',
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                color: 'white',
                // backgroundColor: 'white',
                // padding: {
                //     x: 20,
                //     y: 10
                // }
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setInteractive();

        // Hover glow
        button.on('pointerover', () => {

            button.setAlpha(0.85);

            this.tweens.add({
                targets: button,
                scaleX: 1.1,
                scaleY: 1.1,
                alpha: 1,
                duration: 150
            });

        });

        button.on('pointerout', () => {

            button.clearTint();

            this.tweens.add({
                targets: button,
                scaleX: 1,
                scaleY: 1,
                alpha: 0.85,
                duration: 150
            });

        });

        button.on('pointerdown', () => {

                this.sound.play(
                    'click'
            );
            this.scene.restart();
        });

        // Return to Menu Button
        let menuBtn = this.add.text(
            centerX,
            centerY + 160,
            'RETURN TO MENU',
            {
                fontFamily: 'GameFont',
                fontSize: '48px',
                color: 'white'
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setInteractive();

        // Hover glow
        menuBtn.on('pointerover', () => {

            menuBtn.setAlpha(0.85);

            this.tweens.add({
                targets: menuBtn,
                scaleX: 1.1,
                scaleY: 1.1,
                alpha: 1,
                duration: 150
            });

        });

        menuBtn.on('pointerout', () => {

            menuBtn.clearTint();

            this.tweens.add({
                targets: menuBtn,
                scaleX: 1,
                scaleY: 1,
                alpha: 0.85,
                duration: 150
            });

        });

        menuBtn.on('pointerdown', () => {

            this.sound.play('click');
            this.scene.start('Menu');
        });
    }

    enemyHit(player, enemy) {

        // Stomp enemy

        if (
            player.body.velocity.y > 0 &&
            player.y < enemy.y
        ) {

            // Enemy defeat sound
            this.sound.play(
                'enemyDead',
                {
                    volume: 0.5
                }
            );

            enemy.disableBody(true, true);

            player.setVelocityY(-300);

            this.starBurst.explode(
                30,
                enemy.x,
                enemy.y
            );

            return;
        }

        // Side hit

        if (this.isInvulnerable) {
            return;
        }

        this.isInvulnerable = true;

        this.sound.play('hit');

        this.cameras.main.shake(
            200,
            0.01
        );

        this.isKnockedBack = true;

        this.lives--;

        if (this.hearts.length > 0) {
            this.hearts.pop().destroy();
        }

        player.setTint(0xff0000);


        // Knock player away from enemy
        if (player.x < enemy.x) {

            // Enemy is to the right
            player.setVelocity(-1000);

            // move player slightly left
            player.x -= 30;

        } else {

            // Enemy is to the left
            player.setVelocity(1000);

            // move player slightly right
            player.x += 30;
        }

        // UPWARD BOUNCE
        player.setVelocityY(-180);


        // Game Over
        if (this.lives <= 0) {

            this.showGameOver("GAME OVER");
            return;
        }

         // Remove knockback after 0.4 sec
         this.time.delayedCall(400, () => {

            this.isKnockedBack = false;

        });

        this.time.delayedCall(1000, () => {

            player.clearTint();
            this.isInvulnerable = false;


            });
    }
}

// Phaser Config

const config = {

    type: Phaser.AUTO,

    width: 800,
    height: 700,

    physics: {
        default: 'arcade',
        arcade: {
            gravity: {
                y: 800
            },
            debug: false
        }
    },

    scene: [
        Menu,
        Game
    ]
};

new Phaser.Game(config);