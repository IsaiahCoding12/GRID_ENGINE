
let world = [];
let current_world;
let basic;
let cells = [];

let playerX = 0;
let playerY = 0;
let sword_equipped = false;
let direction = 'down';
let health = 100;
let damage = 10;

let playerSkin = '';
let walkFrame = 1;
let isMoving = false;

let heldKeys = [];
let movementInterval = null;
let animationInterval = null;
let playerElement = null;

const CELL_SIZE = 36;
const MOVE_SPEED = 180;
const MOVE_TRANSITION = 65;
const ANIMATION_SPEED = 110;

const click = new Audio('assets/audio/click.mp3');

class World {
    constructor(rows, cols, base) {
        this.rows = rows;
        this.cols = cols;
        this.base = base;
    }
}

basic = new World(15, 15, 'grass');

function render_world() {
    const worldElement = document.getElementById('world');

    if (!worldElement || !current_world) return;

    worldElement.innerHTML = '';
    cells = [];
    playerElement = null;

    worldElement.style.position = 'relative';
    worldElement.style.gridTemplateColumns =
        `repeat(${current_world.cols}, ${CELL_SIZE}px)`;
    worldElement.style.gridTemplateRows =
        `repeat(${current_world.rows}, ${CELL_SIZE}px)`;

    for (let i = 0; i < world.length; i++) {
        const cell = document.createElement('div');

        cell.classList.add('cell');
        cell.style.width = `${CELL_SIZE}px`;
        cell.style.height = `${CELL_SIZE}px`;
        cell.style.backgroundImage =
            `url('assets/blocks/${world[i]}.png')`;

        worldElement.appendChild(cell);
        cells.push(cell);
    }

    playerElement = document.createElement('img');
    playerElement.classList.add('player-sprite');

    playerElement.style.position = 'absolute';
    playerElement.style.width = `${CELL_SIZE}px`;
    playerElement.style.height = `${CELL_SIZE}px`;
    playerElement.style.left = '0px';
    playerElement.style.top = '0px';
    playerElement.style.objectFit = 'contain';
    playerElement.style.pointerEvents = 'none';
    playerElement.style.zIndex = '10';
    playerElement.style.transition =
        `transform ${MOVE_TRANSITION}ms linear`;

    worldElement.appendChild(playerElement);

    render_player();
}

function generate_world(tgworld) {
    current_world = tgworld;
    world = [];

    const size = tgworld.rows * tgworld.cols;

    for (let i = 0; i < size; i++) {
        world.push(tgworld.base);
    }

    render_world();

    if (tgworld === basic) {
        setCell(1, 5, 'dirt');
    }
}

function setCell(x, y, block) {
    if (!current_world) return;

    if (
        x < 0 ||
        x >= current_world.cols ||
        y < 0 ||
        y >= current_world.rows
    ) return;

    const num = current_world.cols * y + x;

    world[num] = block;

    if (cells[num]) {
        cells[num].style.backgroundImage =
            `url('assets/blocks/${block}.png')`;
    }

    console.log('set cell number ' + num + ' to ' + block + '.');
}

function setCells(x1, y1, x2, y2, block) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
            setCell(x, y, block);
        }
    }
}

function spawn_player(spawnx, spawny) {
    if (!current_world) return;

    if (
        spawnx < 0 ||
        spawnx >= current_world.cols ||
        spawny < 0 ||
        spawny >= current_world.rows
    ) return;

    playerX = spawnx;
    playerY = spawny;

    render_player();
}

function get_player_skin() {
    if (sword_equipped) {
        return 'idle_sword.png';
    }

    if (direction === 'up') {
        return 'idle_back.png';
    }

    if (isMoving) {
        return walkFrame === 1 ? 'walk1.png' : 'walk2.png';
    }

    return 'idle_front.png';
}

function render_player() {
    if (!playerElement || !current_world) return;

    const newSkin = get_player_skin();

    if (playerSkin !== newSkin) {
        playerSkin = newSkin;
        playerElement.src = `assets/player/${playerSkin}`;
    }

    const flip = direction === 'left' ? -1 : 1;

    playerElement.style.transform =
        `translate(${playerX * CELL_SIZE}px, ${playerY * CELL_SIZE}px) scaleX(${flip})`;
}

function get_active_key() {
    if (heldKeys.length === 0) return null;

    return heldKeys[heldKeys.length - 1];
}

function move_player(key) {
    if (!current_world) return;

    let newX = playerX;
    let newY = playerY;

    if (key === 'w') {
        newY--;
        direction = 'up';
    } else if (key === 's') {
        newY++;
        direction = 'down';
    } else if (key === 'a') {
        newX--;
        direction = 'left';
    } else if (key === 'd') {
        newX++;
        direction = 'right';
    }

    isMoving = true;
    render_player();

    if (
        newX < 0 ||
        newX >= current_world.cols ||
        newY < 0 ||
        newY >= current_world.rows
    ) return;

    playerX = newX;
    playerY = newY;

    render_player();
}

function update_movement() {
    const key = get_active_key();

    if (key) {
        move_player(key);
    } else {
        stop_movement();
    }
}

function start_movement() {
    if (movementInterval) return;

    movementInterval = setInterval(update_movement, MOVE_SPEED);
}

function stop_movement() {
    clearInterval(movementInterval);
    movementInterval = null;

    clearInterval(animationInterval);
    animationInterval = null;

    isMoving = false;
    render_player();
}

function start_animation() {
    if (animationInterval) return;

    animationInterval = setInterval(function() {
        if (!isMoving || sword_equipped || direction === 'up') return;

        walkFrame = walkFrame === 1 ? 2 : 1;
        render_player();
    }, ANIMATION_SPEED);
}

document.addEventListener('keydown', function(event) {
    const key = event.key.toLowerCase();

    if (['w', 'a', 's', 'd'].includes(key)) {
        event.preventDefault();

        if (heldKeys.includes(key)) return;

        heldKeys.push(key);

        direction = key === 'w' ? 'up' :
            key === 's' ? 'down' :
            key === 'a' ? 'left' : 'right';

        isMoving = true;
        render_player();
        start_animation();

        move_player(key);
        start_movement();
    }

    if (key === 'z' && !event.repeat) {
        sword_equipped = !sword_equipped;
        render_player();
    }
});

document.addEventListener('keyup', function(event) {
    const key = event.key.toLowerCase();

    heldKeys = heldKeys.filter(heldKey => heldKey !== key);

    const activeKey = get_active_key();

    if (activeKey) {
        direction = activeKey === 'w' ? 'up' :
            activeKey === 's' ? 'down' :
            activeKey === 'a' ? 'left' : 'right';

        render_player();
    } else {
        stop_movement();
    }
});

window.addEventListener('blur', function() {
    heldKeys = [];
    stop_movement();
});

generate_world(basic);
spawn_player(7, 7);
