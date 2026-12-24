
const CELL_SIZE = 56;
const MOVE_TRANSITION = 127;
const ANIMATION_SPEED = 120;

const BLOCKS = ['grass', 'dirt'];

const MAX_VIEW_WIDTH = 960;
const MAX_VIEW_HEIGHT = 640;

class World {
    constructor(rows, cols, base, setup) {
        this.rows = rows;
        this.cols = cols;
        this.base = base;
        this.setup = setup;
    }
}

const basic = new World(15, 15, 'grass', function() {
    setCell(1, 5, 'dirt');
});

let scene = null;
let current_world = null;
let world = [];
let tiles = [];

let player = null;
let playerX = 0;
let playerY = 0;
let sword_equipped = false;
let direction = 'down';
let facingLeft = false;
let health = 100;
let damage = 10;

let heldKeys = [];
let isMoving = false;
let isSliding = false;

function cellIndex(x, y) {
    return current_world.cols * y + x;
}

function inBounds(x, y) {
    return x >= 0 && x < current_world.cols && y >= 0 && y < current_world.rows;
}

function generate_world(tgworld) {
    current_world = tgworld;
    world = [];

    tiles.forEach(tile => tile.destroy());
    tiles = [];

    for (let y = 0; y < tgworld.rows; y++) {
        for (let x = 0; x < tgworld.cols; x++) {
            world.push(tgworld.base);

            const tile = scene.add.image(x * CELL_SIZE, y * CELL_SIZE, tgworld.base)
                .setOrigin(0)
                .setDisplaySize(CELL_SIZE, CELL_SIZE);

            tiles.push(tile);
        }
    }

    const width = tgworld.cols * CELL_SIZE;
    const height = tgworld.rows * CELL_SIZE;

    scene.cameras.main.setBounds(0, 0, width, height);

    if (tgworld.setup) {
        tgworld.setup();
    }
}

function setCell(x, y, block) {
    if (!current_world || !inBounds(x, y)) return;

    if (!scene.textures.exists(block)) {
        console.warn(`Block "${block}" isn't loaded. Add it to BLOCKS in engine.js.`);
        return;
    }

    const num = cellIndex(x, y);

    world[num] = block;
    tiles[num].setTexture(block).setDisplaySize(CELL_SIZE, CELL_SIZE);
}

function setCells(x1, y1, x2, y2, block) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
            setCell(x, y, block);
        }
    }
}

function cellToPixels(cell) {
    return cell * CELL_SIZE + CELL_SIZE / 2;
}

function spawn_player(spawnx, spawny) {
    if (!current_world || !inBounds(spawnx, spawny)) return;

    playerX = spawnx;
    playerY = spawny;

    if (!player) {
        player = scene.add.sprite(0, 0, 'idle_front').setDepth(10);
        scene.cameras.main.startFollow(player, true, 0.15, 0.15);
    }

    player.setPosition(cellToPixels(playerX), cellToPixels(playerY));
    update_player_look();
}

function update_player_look() {
    if (!player) return;

    if (sword_equipped) {
        player.stop().setTexture('idle_sword');
    } else if (direction === 'up') {
        player.stop().setTexture('idle_back');
    } else if (isMoving) {
        player.play('walk', true);
    } else {
        player.stop().setTexture('idle_front');
    }

    player.setDisplaySize(CELL_SIZE, CELL_SIZE);
    player.setFlipX(facingLeft);
}

function key_to_direction(key) {
    return key === 'w' ? 'up' :
        key === 's' ? 'down' :
        key === 'a' ? 'left' : 'right';
}

function update_direction(key) {
    direction = key_to_direction(key);

    if (key === 'a') {
        facingLeft = true;
    } else if (key === 'd') {
        facingLeft = false;
    }
}

function move_player(key) {
    if (isSliding || !player) return;

    update_direction(key);

    let newX = playerX;
    let newY = playerY;

    if (key === 'w') newY--;
    if (key === 's') newY++;
    if (key === 'a') newX--;
    if (key === 'd') newX++;

    update_player_look();

    if (!inBounds(newX, newY)) return;

    playerX = newX;
    playerY = newY;
    isSliding = true;

    scene.tweens.add({
        targets: player,
        x: cellToPixels(playerX),
        y: cellToPixels(playerY),
        duration: MOVE_TRANSITION,
        ease: 'Linear',
        onComplete: () => {
            isSliding = false;
        }
    });
}

function setup_input() {
    scene.input.keyboard.on('keydown', function(event) {
        const key = event.key.toLowerCase();

        if (['w', 'a', 's', 'd'].includes(key)) {
            event.preventDefault();

            if (heldKeys.includes(key)) return;

            heldKeys.push(key);
            isMoving = true;
            update_direction(key);
            update_player_look();
        }

        if (key === 'z' && !event.repeat) {
            sword_equipped = !sword_equipped;
            update_player_look();
        }
    });

    scene.input.keyboard.on('keyup', function(event) {
        const key = event.key.toLowerCase();

        heldKeys = heldKeys.filter(heldKey => heldKey !== key);

        if (heldKeys.length > 0) {
            const lastKey = heldKeys[heldKeys.length - 1];
            update_direction(lastKey);
            isMoving = true;
        } else {
            isMoving = false;
        }

        update_player_look();
    });

    scene.game.events.on('blur', function() {
        heldKeys = [];
        isMoving = false;
        update_player_look();
    });
}

class WorldScene extends Phaser.Scene {
    constructor() {
        super('WorldScene');
    }

    preload() {
        BLOCKS.forEach(block => this.load.image(block, `assets/blocks/${block}.png`));

        ['idle_front', 'idle_back', 'idle_sword', 'walk1', 'walk2', 'attacking']
            .forEach(name => this.load.image(name, `assets/player/${name}.png`));

        this.load.audio('click', 'assets/audio/click.mp3');
    }

    create() {
        scene = this;

        this.anims.create({
            key: 'walk',
            frames: [
                { key: 'walk1' },
                { key: 'walk2' }
            ],
            frameRate: 1000 / ANIMATION_SPEED,
            repeat: -1
        });

        generate_world(basic);
        spawn_player(7, 7);
        setup_input();
    }

    update() {
        if (heldKeys.length === 0 || isSliding) return;

        move_player(heldKeys[heldKeys.length - 1]);
    }
}

new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: Math.min(basic.cols * CELL_SIZE, MAX_VIEW_WIDTH),
    height: Math.min(basic.rows * CELL_SIZE, MAX_VIEW_HEIGHT),
    backgroundColor: '#000000',
    pixelArt: true,
    scene: [WorldScene]
});
