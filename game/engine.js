let world = [];
let current_world;
let basic;
let cells = [];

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

    if (!worldElement || !current_world) {
        return;
    }

    worldElement.innerHTML = '';
    cells = [];

    worldElement.style.gridTemplateColumns =
        `repeat(${current_world.cols}, 36px)`;

    worldElement.style.gridTemplateRows =
        `repeat(${current_world.rows}, 36px)`;

    for (let i = 0; i < world.length; i++) {
        const cell = document.createElement('div');

        cell.classList.add('cell');
        cell.style.backgroundImage =
            `url('assets/blocks/${world[i]}.png')`;

        worldElement.appendChild(cell);
        cells.push(cell);
    }
}

function generate_world(tgworld) {
    current_world = tgworld;
    world = [];

    const size = tgworld.rows * tgworld.cols;

    for (let i = 0; i < size; i++) {
        world.push(tgworld.base);
    }

    render_world();
}

function setCell(x, y, block) {
    if (!current_world) {
        return;
    }

    if (x < 0 || x >= current_world.cols || y < 0 || y >= current_world.rows) {
        return;
    }

    const num = current_world.cols * y + x;

    world[num] = block;

    if (cells[num]) {
        cells[num].style.backgroundImage =
            `url('assets/blocks/${block}.png')`;
    }

    console.log("set cell number " + num + " to " + block + ".");
}

generate_world(basic);
setCell(3, 4, 'dirt');
