const canvas = document.querySelector('canvas');
const c = canvas.getContext('2d');

canvas.width = 1024;
canvas.height = 576;

const gravity = 0.7;
let isGameOver = false;

// Particle Class
class Particle {
    constructor({ position, velocity, color, radius }) {
        this.position = position;
        this.velocity = velocity;
        this.radius = radius || Math.random() * 5 + 2;
        this.color = color || 'red';
        this.opacity = 1;
    }

    draw() {
        c.save();
        c.globalAlpha = this.opacity;
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        c.fillStyle = this.color;
        c.fill();
        c.restore();
    }

    update() {
        this.draw();
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
        this.opacity -= 0.02;
    }
}

const particles = [];

// Projectile Class
class Projectile {
    constructor({ position, velocity, color = 'yellow' }) {
        this.position = position;
        this.velocity = velocity;
        this.radius = 5;
        this.color = color;
    }

    draw() {
        c.beginPath();
        c.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        c.fillStyle = this.color;
        c.fill();
    }

    update() {
        this.draw();
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
    }
}

const projectiles = [];

// Player Class
class Sprite {
    constructor({ position, velocity, color = 'red', offset }) {
        this.position = position;
        this.velocity = velocity;
        this.width = 50;
        this.height = 150;
        this.lastKey;
        this.direction = 'right';
        this.attackBox = {
            position: {
                x: this.position.x,
                y: this.position.y
            },
            offset,
            width: 100,
            height: 50
        };
        this.color = color;
        this.isAttacking;
        this.health = 100;
        this.jumpCount = 0;
    }

    draw() {
        const headRadius = this.width * 0.4;
        const headY = this.position.y + headRadius;
        const torsoY = this.position.y + headRadius * 2;
        const torsoHeight = this.height * 0.5;
        const legY = torsoY + torsoHeight;
        const legHeight = this.height - (legY - this.position.y);
        const limbWidth = this.width * 0.25;

        // Arms
        c.fillStyle = this.color;
        c.fillRect(this.position.x - limbWidth, torsoY, limbWidth, torsoHeight * 0.8);
        c.fillRect(this.position.x + this.width, torsoY, limbWidth, torsoHeight * 0.8);

        // Legs
        c.fillRect(this.position.x, legY, limbWidth, legHeight);
        c.fillRect(this.position.x + this.width - limbWidth, legY, limbWidth, legHeight);

        // Torso
        c.fillStyle = this.color;
        c.fillRect(this.position.x, torsoY, this.width, torsoHeight);

        // Head
        c.fillStyle = '#FCD4B7';
        c.beginPath();
        c.arc(this.position.x + this.width / 2, headY, headRadius, 0, Math.PI * 2);
        c.fill();
    }

    update() {
        this.draw();

        if (isGameOver) return; // Freeze animation update if game is over

        this.attackBox.position.x = this.position.x + this.attackBox.offset.x;
        this.attackBox.position.y = this.position.y;

        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        // Use canvas bottom as ground
        if (this.position.y + this.height + this.velocity.y >= canvas.height) {
            this.velocity.y = 0;
            this.position.y = canvas.height - this.height; // Snap to ground
        } else {
            this.velocity.y += gravity;
        }
    }

    attack() {
        this.isAttacking = true;
        setTimeout(() => {
            this.isAttacking = false;
        }, 100);
    }
}

// Create Players
const player = new Sprite({
    position: { x: 100, y: 0 },
    velocity: { x: 0, y: 0 },
    color: '#d9534f',
    offset: { x: 0, y: 50 }
});

const enemy = new Sprite({
    position: { x: 800, y: 100 },
    velocity: { x: 0, y: 0 },
    color: '#5bc0de',
    offset: { x: -50, y: 50 }
});

const keys = {
    a: { pressed: false },
    d: { pressed: false },
    w: { pressed: false },
    ArrowRight: { pressed: false },
    ArrowLeft: { pressed: false },
    ArrowUp: { pressed: false }
};

function rectangularCollision({ rectangle1, rectangle2 }) {
    return (
        rectangle1.attackBox.position.x + rectangle1.attackBox.width >= rectangle2.position.x &&
        rectangle1.attackBox.position.x <= rectangle2.position.x + rectangle2.width &&
        rectangle1.attackBox.position.y + rectangle1.attackBox.height >= rectangle2.position.y &&
        rectangle1.attackBox.position.y <= rectangle2.position.y + rectangle2.height
    );
}

function determineWinner({ player, enemy, timerId }) {
    if (isGameOver) return;
    isGameOver = true;
    clearTimeout(timerId);
    document.querySelector('#gameOverMessage').style.display = 'flex';
    if (player.health === enemy.health) {
        document.querySelector('#gameOverMessage').innerHTML = 'Tie';
    } else if (player.health > enemy.health) {
        document.querySelector('#gameOverMessage').innerHTML = 'Player 1 Wins';
    } else if (enemy.health > player.health) {
        document.querySelector('#gameOverMessage').innerHTML = 'Player 2 Wins';
    }
    setTimeout(restartGame, 10000);
}

function restartGame() {
    player.health = 100;
    player.position.x = 100;
    player.position.y = 0;
    player.velocity.x = 0;
    player.velocity.y = 0;
    document.querySelector('#player1Health').style.width = '100%';

    enemy.health = 100;
    enemy.position.x = 800;
    enemy.position.y = 100;
    enemy.velocity.x = 0;
    enemy.velocity.y = 0;
    document.querySelector('#player2Health').style.width = '100%';

    projectiles.length = 0;
    particles.length = 0;

    document.querySelector('#gameOverMessage').style.display = 'none';
    document.querySelector('#gameOverMessage').innerHTML = '';

    timer = 60;
    document.querySelector('#timer').innerHTML = timer;
    decreaseTimer();

    isGameOver = false;
}


let timer = 60;
let timerId;
function decreaseTimer() {
    if (timer > 0 && !isGameOver) {
        timerId = setTimeout(decreaseTimer, 1000);
        timer--;
        document.querySelector('#timer').innerHTML = timer;
    }

    if (timer === 0) {
        determineWinner({ player, enemy, timerId });
    }
}

decreaseTimer();

// Game Loop
function animate() {
    window.requestAnimationFrame(animate);

    // Create a gradient background
    const gradient = c.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1f2833'); // Darker blue
    gradient.addColorStop(1, '#45a29e'); // Teal
    c.fillStyle = gradient;
    c.fillRect(0, 0, canvas.width, canvas.height);

    player.update();
    enemy.update();

    if (isGameOver) return; // Stop game logic when game is over

    // Update particles
    particles.forEach((particle, index) => {
        if (particle.opacity <= 0) {
            setTimeout(() => {
                particles.splice(index, 1);
            }, 0);
        } else {
            particle.update();
        }
    });

    // Update projectiles
    projectiles.forEach((projectile, projIndex) => {
        projectile.update();

        // Remove projectile if off-screen
        if (projectile.position.x + projectile.radius < 0 || projectile.position.x - projectile.radius > canvas.width) {
            setTimeout(() => {
                projectiles.splice(projIndex, 1);
            }, 0);
        }

        // Projectile collision
        let target = projectile.color === player.color ? enemy : player;
        if (
            projectile.position.x + projectile.radius >= target.position.x &&
            projectile.position.x - projectile.radius <= target.position.x + target.width &&
            projectile.position.y + projectile.radius >= target.position.y &&
            projectile.position.y - projectile.radius <= target.position.y + target.height
        ) {
            if (target.health > 0) { // Prevent overkill damage
                target.health -= 5;
                const healthBarId = projectile.color === player.color ? '#player2Health' : '#player1Health';
                document.querySelector(healthBarId).style.width = target.health + '%';
            }
            setTimeout(() => {
                projectiles.splice(projIndex, 1);
            }, 0);
        }
    });


    player.velocity.x = 0;
    enemy.velocity.x = 0;

    // Player movement
    if (keys.a.pressed && player.lastKey === 'a') {
        player.velocity.x = -5;
        player.direction = 'left';
    } else if (keys.d.pressed && player.lastKey === 'd') {
        player.velocity.x = 5;
        player.direction = 'right';
    }

    // Enemy movement
    if (keys.ArrowLeft.pressed && enemy.lastKey === 'ArrowLeft') {
        enemy.velocity.x = -5;
        enemy.direction = 'left';
    } else if (keys.ArrowRight.pressed && enemy.lastKey === 'ArrowRight') {
        enemy.velocity.x = 5;
        enemy.direction = 'right';
    }

    // Collision detection & particles
    if (rectangularCollision({ rectangle1: player, rectangle2: enemy }) && player.isAttacking) {
        if (player.health > 0 && enemy.health > 0) {
            player.isAttacking = false;
            enemy.health -= 10;
            document.querySelector('#player2Health').style.width = enemy.health + '%';
            for (let i = 0; i < 15; i++) {
                particles.push(new Particle({
                    position: { x: enemy.position.x + enemy.width / 2, y: enemy.position.y + enemy.height / 2 },
                    velocity: { x: (Math.random() - 0.5) * 7, y: (Math.random() - 0.5) * 7 },
                    color: '#5bc0de'
                }));
            }
        }
    }

    if (rectangularCollision({ rectangle1: enemy, rectangle2: player }) && enemy.isAttacking) {
        if (player.health > 0 && enemy.health > 0) {
            enemy.isAttacking = false;
            player.health -= 10;
            document.querySelector('#player1Health').style.width = player.health + '%';
            for (let i = 0; i < 15; i++) {
                particles.push(new Particle({
                    position: { x: player.position.x + player.width / 2, y: player.position.y + player.height / 2 },
                    velocity: { x: (Math.random() - 0.5) * 7, y: (Math.random() - 0.5) * 7 },
                    color: '#d9534f'
                }));
            }
        }
    }

    // Ring out check
    if (player.position.x < -player.width || player.position.x > canvas.width || player.position.y < -player.height) {
        if (player.health > 0) player.health = 0;
    }
    if (enemy.position.x < -enemy.width || enemy.position.x > canvas.width || enemy.position.y < -enemy.height) {
        if (enemy.health > 0) enemy.health = 0;
    }

    // End game based on health
    if (enemy.health <= 0 || player.health <= 0) {
        determineWinner({ player, enemy, timerId });
    }
}

animate();

// Event Listeners
window.addEventListener('keydown', (event) => {
    if (isGameOver) return; // Disable controls if game is over

    switch (event.key) {
        case 'd':
            keys.d.pressed = true;
            player.lastKey = 'd';
            break;
        case 'a':
            keys.a.pressed = true;
            player.lastKey = 'a';
            break;
        case 'w':
            if (player.position.y + player.height >= canvas.height) { // Allow jump only from ground
                player.velocity.y = -20;
            }
            break;
        case ' ':
            player.attack();
            break;
        case 'f': // Player 1 shoot
            projectiles.push(new Projectile({
                position: {
                    x: player.position.x + player.width / 2,
                    y: player.position.y + player.height / 2
                },
                velocity: {
                    x: player.direction === 'right' ? 10 : -10,
                    y: 0
                },
                color: player.color
            }));
            break;

        case 'ArrowRight':
            keys.ArrowRight.pressed = true;
            enemy.lastKey = 'ArrowRight';
            break;
        case 'ArrowLeft':
            keys.ArrowLeft.pressed = true;
            enemy.lastKey = 'ArrowLeft';
            break;
        case 'ArrowUp':
             if (enemy.position.y + enemy.height >= canvas.height) { // Allow jump only from ground
                enemy.velocity.y = -20;
            }
            break;
        case 'ArrowDown':
            enemy.attack();
            break;
        case 'l': // Player 2 shoot
            projectiles.push(new Projectile({
                position: {
                    x: enemy.position.x + enemy.width / 2,
                    y: enemy.position.y + enemy.height / 2
                },
                velocity: {
                    x: enemy.direction === 'right' ? 10 : -10,
                    y: 0
                },
                color: enemy.color
            }));
            break;
    }
});

window.addEventListener('keyup', (event) => {
    switch (event.key) {
        case 'd':
            keys.d.pressed = false;
            break;
        case 'a':
            keys.a.pressed = false;
            break;
    }

    // Enemy keys
    switch (event.key) {
        case 'ArrowRight':
            keys.ArrowRight.pressed = false;
            break;
        case 'ArrowLeft':
            keys.ArrowLeft.pressed = false;
            break;
    }
});
