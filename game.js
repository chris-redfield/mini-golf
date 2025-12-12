// Mini Golf Game Engine

// Canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlayCanvas = document.getElementById('overlayCanvas');
const overlayCtx = overlayCanvas.getContext('2d');
const menuCanvas = document.getElementById('menuCanvas');
const menuCtx = menuCanvas.getContext('2d');

// Game configuration
const CONFIG = {
    ballRadius: 10,
    holeRadius: 18,
    friction: 0.985,
    sandFriction: 0.95,
    minVelocity: 0.08,
    maxPower: 20,
    powerMultiplier: 0.12,
    deadZone: 30,
    wallBounce: 0.7,
    bumperBounce: 1.3
};

// Game state
let ball = { x: 0, y: 0, vx: 0, vy: 0 };
let currentCourse = null;
let currentHoleIndex = 0;
let strokes = 0;
let totalScore = 0;
let holeScores = [];
let gameMode = 'menu'; // 'menu', 'playing', 'practice', 'random'
let gameState = 'aiming'; // 'aiming', 'moving', 'sinking', 'complete'

// Input state
let isDragging = false;
let dragStart = { x: 0, y: 0 };
let dragEnd = { x: 0, y: 0 };
let activeTouchId = null;

// Animation state
let windmillAngles = {};
let movingWallPositions = {};
let sinkingAnimation = { progress: 0, active: false };
let flagWaveOffset = 0;

// Scaling
let scale = 1;

// Initialize menu
function initMenu() {
    menuCanvas.width = 600;
    menuCanvas.height = 400;
    drawMenuBackground();
}

function drawMenuBackground() {
    // Green gradient background
    const gradient = menuCtx.createRadialGradient(300, 200, 0, 300, 200, 400);
    gradient.addColorStop(0, '#2d8a4e');
    gradient.addColorStop(1, '#1a5a2e');
    menuCtx.fillStyle = gradient;
    menuCtx.fillRect(0, 0, 600, 400);

    // Draw a sample hole
    menuCtx.fillStyle = '#1e6b38';
    menuCtx.beginPath();
    menuCtx.ellipse(300, 200, 150, 100, 0, 0, Math.PI * 2);
    menuCtx.fill();

    // Hole
    menuCtx.fillStyle = '#000';
    menuCtx.beginPath();
    menuCtx.arc(300, 150, 15, 0, Math.PI * 2);
    menuCtx.fill();

    // Flag
    drawFlag(menuCtx, 300, 150, 0);

    // Ball
    drawBall(menuCtx, 300, 280);

    // Decorative elements
    drawDecorativeGrass(menuCtx);
}

function drawDecorativeGrass(ctx) {
    ctx.strokeStyle = '#3a9d5c';
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i++) {
        const x = Math.random() * 600;
        const y = Math.random() * 400;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 5, y - 15, x + 2, y - 25);
        ctx.stroke();
    }
}

// Course rendering
function drawCourse() {
    if (!currentCourse) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background - grass texture
    const grassGradient = ctx.createRadialGradient(
        COURSE_WIDTH / 2, COURSE_HEIGHT / 2, 0,
        COURSE_WIDTH / 2, COURSE_HEIGHT / 2, COURSE_WIDTH
    );
    grassGradient.addColorStop(0, '#2d8a4e');
    grassGradient.addColorStop(1, '#1a6638');
    ctx.fillStyle = grassGradient;
    ctx.fillRect(0, 0, COURSE_WIDTH, COURSE_HEIGHT);

    // Draw grass texture pattern
    drawGrassTexture();

    // Draw playable area boundary
    drawCourseBoundary();

    // Draw obstacles
    drawObstacles();

    // Draw hole and flag
    drawHole();

    // Draw ball (if not sinking)
    if (!sinkingAnimation.active) {
        drawBall(ctx, ball.x, ball.y);
    } else {
        drawSinkingBall();
    }

    // Draw walls
    drawWalls();
}

function drawGrassTexture() {
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = '#1a5a2e';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * COURSE_WIDTH;
        const y = Math.random() * COURSE_HEIGHT;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 8, y - 5 - Math.random() * 10);
        ctx.stroke();
    }
    ctx.restore();
}

function drawCourseBoundary() {
    if (!currentCourse.walls.length) return;

    // Create path from walls
    ctx.save();
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const wall of currentCourse.walls) {
        ctx.beginPath();
        ctx.moveTo(wall.x1, wall.y1);
        ctx.lineTo(wall.x2, wall.y2);
        ctx.stroke();
    }

    // Inner edge highlight
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 4;
    for (const wall of currentCourse.walls) {
        ctx.beginPath();
        ctx.moveTo(wall.x1, wall.y1);
        ctx.lineTo(wall.x2, wall.y2);
        ctx.stroke();
    }

    ctx.restore();
}

function drawWalls() {
    ctx.save();
    ctx.strokeStyle = '#4a2a0a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    for (const wall of currentCourse.walls) {
        ctx.beginPath();
        ctx.moveTo(wall.x1, wall.y1);
        ctx.lineTo(wall.x2, wall.y2);
        ctx.stroke();
    }

    // Highlight
    ctx.strokeStyle = '#7a4a2a';
    ctx.lineWidth = 2;
    for (const wall of currentCourse.walls) {
        ctx.beginPath();
        ctx.moveTo(wall.x1, wall.y1);
        ctx.lineTo(wall.x2, wall.y2);
        ctx.stroke();
    }

    ctx.restore();
}

function drawObstacles() {
    for (const obstacle of currentCourse.obstacles) {
        switch (obstacle.type) {
            case ObstacleType.WATER:
                drawWater(obstacle);
                break;
            case ObstacleType.SAND:
                drawSand(obstacle);
                break;
            case ObstacleType.WINDMILL:
                drawWindmill(obstacle);
                break;
            case ObstacleType.BUMPER:
                drawBumper(obstacle);
                break;
            case ObstacleType.RAMP:
                drawRamp(obstacle);
                break;
            case ObstacleType.PIPE:
                drawPipe(obstacle);
                break;
            case ObstacleType.MOVING_WALL:
                drawMovingWall(obstacle);
                break;
        }
    }
}

function drawWater(obstacle) {
    ctx.save();
    
    // Water base
    const waterGradient = ctx.createLinearGradient(
        obstacle.x, obstacle.y,
        obstacle.x + obstacle.width, obstacle.y + obstacle.height
    );
    waterGradient.addColorStop(0, '#1a6fa8');
    waterGradient.addColorStop(0.5, '#2196F3');
    waterGradient.addColorStop(1, '#1a6fa8');
    
    ctx.fillStyle = waterGradient;
    ctx.beginPath();
    ctx.roundRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height, 10);
    ctx.fill();

    // Water ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    const time = Date.now() / 1000;
    for (let i = 0; i < 3; i++) {
        const offset = (time + i * 0.5) % 2;
        ctx.beginPath();
        ctx.arc(
            obstacle.x + obstacle.width / 2,
            obstacle.y + obstacle.height / 2,
            10 + offset * 30,
            0, Math.PI * 2
        );
        ctx.globalAlpha = 0.5 - offset * 0.25;
        ctx.stroke();
    }
    
    ctx.restore();
}

function drawSand(obstacle) {
    ctx.save();
    
    // Sand base
    const sandGradient = ctx.createRadialGradient(
        obstacle.x + obstacle.width / 2,
        obstacle.y + obstacle.height / 2,
        0,
        obstacle.x + obstacle.width / 2,
        obstacle.y + obstacle.height / 2,
        Math.max(obstacle.width, obstacle.height)
    );
    sandGradient.addColorStop(0, '#f4d58d');
    sandGradient.addColorStop(1, '#d4a55a');
    
    ctx.fillStyle = sandGradient;
    ctx.beginPath();
    ctx.roundRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height, 15);
    ctx.fill();

    // Sand texture dots
    ctx.fillStyle = '#c4954a';
    for (let i = 0; i < 20; i++) {
        const x = obstacle.x + Math.random() * obstacle.width;
        const y = obstacle.y + Math.random() * obstacle.height;
        ctx.beginPath();
        ctx.arc(x, y, 1 + Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.restore();
}

function drawWindmill(obstacle) {
    const id = `${obstacle.x}-${obstacle.y}`;
    if (windmillAngles[id] === undefined) {
        windmillAngles[id] = 0;
    }

    ctx.save();
    ctx.translate(obstacle.x, obstacle.y);

    // Base/housing
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();

    // Blades
    ctx.rotate(windmillAngles[id]);
    ctx.fillStyle = '#654321';
    
    for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(0, -obstacle.radius);
        ctx.lineTo(8, 0);
        ctx.closePath();
        ctx.fill();
        
        // Blade highlight
        ctx.fillStyle = '#8B6914';
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(0, -obstacle.radius + 10);
        ctx.lineTo(4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#654321';
        ctx.restore();
    }

    // Center cap
    ctx.rotate(-windmillAngles[id]);
    ctx.fillStyle = '#4a3010';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawBumper(obstacle) {
    ctx.save();

    // Outer glow
    const glowGradient = ctx.createRadialGradient(
        obstacle.x, obstacle.y, obstacle.radius * 0.5,
        obstacle.x, obstacle.y, obstacle.radius * 1.5
    );
    glowGradient.addColorStop(0, 'rgba(255, 100, 100, 0.5)');
    glowGradient.addColorStop(1, 'rgba(255, 100, 100, 0)');
    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.arc(obstacle.x, obstacle.y, obstacle.radius * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Main bumper
    const bumperGradient = ctx.createRadialGradient(
        obstacle.x - obstacle.radius * 0.3,
        obstacle.y - obstacle.radius * 0.3,
        0,
        obstacle.x, obstacle.y, obstacle.radius
    );
    bumperGradient.addColorStop(0, '#ff6b6b');
    bumperGradient.addColorStop(1, '#c0392b');
    
    ctx.fillStyle = bumperGradient;
    ctx.beginPath();
    ctx.arc(obstacle.x, obstacle.y, obstacle.radius, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(obstacle.x - obstacle.radius * 0.3, obstacle.y - obstacle.radius * 0.3, obstacle.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawRamp(obstacle) {
    ctx.save();

    // Ramp base
    const rampGradient = ctx.createLinearGradient(
        obstacle.x, obstacle.y + obstacle.height,
        obstacle.x, obstacle.y
    );
    rampGradient.addColorStop(0, '#666');
    rampGradient.addColorStop(1, '#999');
    
    ctx.fillStyle = rampGradient;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

    // Arrow indicator
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    const cx = obstacle.x + obstacle.width / 2;
    const cy = obstacle.y + obstacle.height / 2;
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx + 15, cy + 10);
    ctx.lineTo(cx - 15, cy + 10);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawPipe(obstacle) {
    ctx.save();

    // Entry pipe
    ctx.fillStyle = '#1565C0';
    ctx.beginPath();
    ctx.arc(obstacle.entry.x, obstacle.entry.y, obstacle.radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#0D47A1';
    ctx.beginPath();
    ctx.arc(obstacle.entry.x, obstacle.entry.y, obstacle.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Exit pipe
    ctx.fillStyle = '#43A047';
    ctx.beginPath();
    ctx.arc(obstacle.exit.x, obstacle.exit.y, obstacle.radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#2E7D32';
    ctx.beginPath();
    ctx.arc(obstacle.exit.x, obstacle.exit.y, obstacle.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Connection line (dashed)
    ctx.strokeStyle = 'rgba(100, 100, 100, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(obstacle.entry.x, obstacle.entry.y);
    ctx.lineTo(obstacle.exit.x, obstacle.exit.y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
}

function drawMovingWall(obstacle) {
    const id = `${obstacle.x}-${obstacle.y}`;
    if (movingWallPositions[id] === undefined) {
        movingWallPositions[id] = { pos: 0, dir: 1 };
    }

    const pos = movingWallPositions[id].pos;
    let x = obstacle.x;
    let y = obstacle.y;

    if (obstacle.moveAxis === 'x') {
        x += pos;
    } else {
        y += pos;
    }

    ctx.save();
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x, y, obstacle.width, obstacle.height);
    
    ctx.fillStyle = '#654321';
    ctx.fillRect(x + 2, y + 2, obstacle.width - 4, obstacle.height - 4);
    ctx.restore();
}

function drawHole() {
    const hole = currentCourse.hole;

    // Hole shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(hole.x + 2, hole.y + 2, CONFIG.holeRadius + 5, CONFIG.holeRadius + 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hole rim
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(hole.x, hole.y, CONFIG.holeRadius + 3, 0, Math.PI * 2);
    ctx.fill();

    // Hole
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(hole.x, hole.y, CONFIG.holeRadius, 0, Math.PI * 2);
    ctx.fill();

    // Flag
    drawFlag(ctx, hole.x, hole.y, flagWaveOffset);
}

function drawFlag(context, x, y, waveOffset) {
    const poleHeight = 80;

    // Pole shadow
    context.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(x + 2, y + 2);
    context.lineTo(x + 2, y - poleHeight + 2);
    context.stroke();

    // Pole
    context.strokeStyle = '#f0f0f0';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x, y - poleHeight);
    context.stroke();

    // Flag with wave animation
    context.fillStyle = '#e74c3c';
    context.beginPath();
    context.moveTo(x, y - poleHeight);
    
    // Create wavy flag
    const flagWidth = 35;
    const flagHeight = 25;
    const wave = Math.sin(waveOffset) * 3;
    
    context.quadraticCurveTo(
        x + flagWidth / 2, y - poleHeight + wave,
        x + flagWidth, y - poleHeight + flagHeight / 2
    );
    context.quadraticCurveTo(
        x + flagWidth / 2, y - poleHeight + flagHeight - wave,
        x, y - poleHeight + flagHeight
    );
    context.closePath();
    context.fill();

    // Flag number
    context.fillStyle = '#fff';
    context.font = 'bold 12px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText((currentHoleIndex + 1).toString(), x + flagWidth / 2, y - poleHeight + flagHeight / 2);
}

function drawBall(context, x, y) {
    // Shadow
    context.fillStyle = 'rgba(0, 0, 0, 0.3)';
    context.beginPath();
    context.ellipse(x + 2, y + 3, CONFIG.ballRadius, CONFIG.ballRadius * 0.7, 0, 0, Math.PI * 2);
    context.fill();

    // Ball base
    const ballGradient = context.createRadialGradient(
        x - CONFIG.ballRadius * 0.3,
        y - CONFIG.ballRadius * 0.3,
        0,
        x, y, CONFIG.ballRadius
    );
    ballGradient.addColorStop(0, '#ffffff');
    ballGradient.addColorStop(1, '#d0d0d0');
    
    context.fillStyle = ballGradient;
    context.beginPath();
    context.arc(x, y, CONFIG.ballRadius, 0, Math.PI * 2);
    context.fill();

    // Dimple pattern (simplified)
    context.fillStyle = 'rgba(180, 180, 180, 0.3)';
    const dimples = [
        { dx: -3, dy: -2 },
        { dx: 2, dy: -3 },
        { dx: 4, dy: 1 },
        { dx: -2, dy: 3 },
        { dx: 1, dy: 2 }
    ];
    for (const d of dimples) {
        context.beginPath();
        context.arc(x + d.dx, y + d.dy, 1.5, 0, Math.PI * 2);
        context.fill();
    }

    // Highlight
    context.fillStyle = 'rgba(255, 255, 255, 0.6)';
    context.beginPath();
    context.arc(x - CONFIG.ballRadius * 0.4, y - CONFIG.ballRadius * 0.4, CONFIG.ballRadius * 0.3, 0, Math.PI * 2);
    context.fill();
}

function drawSinkingBall() {
    const progress = sinkingAnimation.progress;
    const hole = currentCourse.hole;
    
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    
    const scale = 1 - progress * 0.8;
    ctx.translate(hole.x, hole.y);
    ctx.scale(scale, scale);
    ctx.translate(-hole.x, -hole.y);
    
    drawBall(ctx, hole.x, hole.y);
    ctx.restore();
}

// Overlay rendering (aiming line, power indicator)
function drawOverlay() {
    overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    if (gameState !== 'aiming' || !isDragging) return;

    const dx = dragStart.x - dragEnd.x;
    const dy = dragStart.y - dragEnd.y;
    const dragDistance = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx);
    const effectiveDistance = Math.max(0, dragDistance - CONFIG.deadZone);
    const power = Math.min(effectiveDistance * CONFIG.powerMultiplier, CONFIG.maxPower);
    const inDeadZone = dragDistance < CONFIG.deadZone;

    // Dead zone indicator
    overlayCtx.strokeStyle = inDeadZone ? 'rgba(255, 255, 100, 0.5)' : 'rgba(255, 255, 255, 0.3)';
    overlayCtx.lineWidth = 2;
    overlayCtx.setLineDash([4, 4]);
    overlayCtx.beginPath();
    overlayCtx.arc(ball.x, ball.y, CONFIG.deadZone, 0, Math.PI * 2);
    overlayCtx.stroke();
    overlayCtx.setLineDash([]);

    if (inDeadZone) {
        overlayCtx.fillStyle = 'rgba(255, 255, 100, 0.8)';
        overlayCtx.font = '12px Arial';
        overlayCtx.textAlign = 'center';
        overlayCtx.fillText('AIM', ball.x, ball.y - CONFIG.deadZone - 10);
    }

    // Aim line
    overlayCtx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    overlayCtx.lineWidth = 2;
    overlayCtx.setLineDash([8, 8]);
    overlayCtx.beginPath();
    overlayCtx.moveTo(ball.x, ball.y);
    overlayCtx.lineTo(ball.x + Math.cos(angle) * 200, ball.y + Math.sin(angle) * 200);
    overlayCtx.stroke();
    overlayCtx.setLineDash([]);

    // Predicted path dots
    if (power > 0) {
        overlayCtx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        for (let i = 1; i <= 5; i++) {
            const dist = i * 30;
            overlayCtx.beginPath();
            overlayCtx.arc(
                ball.x + Math.cos(angle) * dist,
                ball.y + Math.sin(angle) * dist,
                3, 0, Math.PI * 2
            );
            overlayCtx.fill();
        }
    }

    // Putter visualization
    const putterLength = 100;
    const putterDistance = CONFIG.ballRadius + 15 + power * 2;
    const putterStart = {
        x: ball.x - Math.cos(angle) * putterDistance,
        y: ball.y - Math.sin(angle) * putterDistance
    };
    const putterEnd = {
        x: putterStart.x - Math.cos(angle) * putterLength,
        y: putterStart.y - Math.sin(angle) * putterLength
    };

    // Putter shadow
    overlayCtx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    overlayCtx.lineWidth = 10;
    overlayCtx.lineCap = 'round';
    overlayCtx.beginPath();
    overlayCtx.moveTo(putterStart.x + 2, putterStart.y + 2);
    overlayCtx.lineTo(putterEnd.x + 2, putterEnd.y + 2);
    overlayCtx.stroke();

    // Putter shaft
    overlayCtx.strokeStyle = '#666';
    overlayCtx.lineWidth = 6;
    overlayCtx.beginPath();
    overlayCtx.moveTo(putterStart.x, putterStart.y);
    overlayCtx.lineTo(putterEnd.x, putterEnd.y);
    overlayCtx.stroke();

    // Putter head
    overlayCtx.strokeStyle = '#333';
    overlayCtx.lineWidth = 12;
    overlayCtx.beginPath();
    overlayCtx.moveTo(putterStart.x, putterStart.y);
    overlayCtx.lineTo(
        putterStart.x - Math.cos(angle) * 15,
        putterStart.y - Math.sin(angle) * 15
    );
    overlayCtx.stroke();

    // Power meter
    const powerPercent = (power / CONFIG.maxPower) * 100;
    const meterWidth = 150;
    const meterHeight = 15;
    const meterX = 20;
    const meterY = COURSE_HEIGHT - 35;

    // Background
    overlayCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    overlayCtx.fillRect(meterX - 2, meterY - 2, meterWidth + 4, meterHeight + 4);

    // Power bar
    let powerColor;
    if (powerPercent > 70) powerColor = '#e74c3c';
    else if (powerPercent > 40) powerColor = '#f39c12';
    else powerColor = '#2ecc71';

    overlayCtx.fillStyle = powerColor;
    overlayCtx.fillRect(meterX, meterY, (meterWidth * powerPercent) / 100, meterHeight);

    // Border
    overlayCtx.strokeStyle = '#fff';
    overlayCtx.lineWidth = 2;
    overlayCtx.strokeRect(meterX, meterY, meterWidth, meterHeight);

    // Label
    overlayCtx.fillStyle = '#fff';
    overlayCtx.font = '12px Arial';
    overlayCtx.fillText('Power', meterX, meterY - 5);
}

// Physics
function updatePhysics() {
    if (gameState !== 'moving') return;

    const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);

    // Sub-stepping for collision accuracy
    const numSteps = Math.min(4, Math.max(1, Math.ceil(speed / 5)));
    const dt = 1 / numSteps;

    for (let step = 0; step < numSteps; step++) {
        // Move ball
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        // Wall collisions
        checkWallCollisions();

        // Obstacle interactions
        checkObstacleInteractions();
    }

    // Apply friction
    let friction = CONFIG.friction;
    
    // Check if in sand
    for (const obstacle of currentCourse.obstacles) {
        if (obstacle.type === ObstacleType.SAND) {
            if (isPointInRect(ball.x, ball.y, obstacle)) {
                friction = CONFIG.sandFriction;
                break;
            }
        }
    }

    ball.vx *= friction;
    ball.vy *= friction;

    // Stop if very slow
    if (Math.abs(ball.vx) < CONFIG.minVelocity && Math.abs(ball.vy) < CONFIG.minVelocity) {
        ball.vx = 0;
        ball.vy = 0;
        
        // Check if in hole
        const dx = ball.x - currentCourse.hole.x;
        const dy = ball.y - currentCourse.hole.y;
        const distToHole = Math.sqrt(dx * dx + dy * dy);
        
        if (distToHole < CONFIG.holeRadius - CONFIG.ballRadius * 0.5) {
            startSinkingAnimation();
        } else {
            // Check if in water - reset ball
            for (const obstacle of currentCourse.obstacles) {
                if (obstacle.type === ObstacleType.WATER && isPointInRect(ball.x, ball.y, obstacle)) {
                    resetBallToStart();
                    strokes++; // Penalty stroke
                    updateUI();
                    break;
                }
            }
            gameState = 'aiming';
        }
    }

    // Check hole while moving (for fast shots)
    const dx = ball.x - currentCourse.hole.x;
    const dy = ball.y - currentCourse.hole.y;
    const distToHole = Math.sqrt(dx * dx + dy * dy);
    
    if (distToHole < CONFIG.holeRadius - CONFIG.ballRadius * 0.3 && speed < 8) {
        ball.vx = 0;
        ball.vy = 0;
        startSinkingAnimation();
    }
}

function checkWallCollisions() {
    const r = CONFIG.ballRadius;

    for (const wall of currentCourse.walls) {
        // Line segment collision
        const collision = lineCircleCollision(
            wall.x1, wall.y1, wall.x2, wall.y2,
            ball.x, ball.y, r
        );

        if (collision) {
            // Reflect velocity
            const nx = collision.nx;
            const ny = collision.ny;
            const dot = ball.vx * nx + ball.vy * ny;
            
            ball.vx = (ball.vx - 2 * dot * nx) * CONFIG.wallBounce;
            ball.vy = (ball.vy - 2 * dot * ny) * CONFIG.wallBounce;

            // Push ball out
            ball.x = collision.x + nx * (r + 1);
            ball.y = collision.y + ny * (r + 1);
        }
    }
}

function checkObstacleInteractions() {
    for (const obstacle of currentCourse.obstacles) {
        switch (obstacle.type) {
            case ObstacleType.BUMPER:
                checkBumperCollision(obstacle);
                break;
            case ObstacleType.WINDMILL:
                checkWindmillCollision(obstacle);
                break;
            case ObstacleType.PIPE:
                checkPipeInteraction(obstacle);
                break;
            case ObstacleType.RAMP:
                checkRampInteraction(obstacle);
                break;
            case ObstacleType.MOVING_WALL:
                checkMovingWallCollision(obstacle);
                break;
        }
    }
}

function checkBumperCollision(bumper) {
    const dx = ball.x - bumper.x;
    const dy = ball.y - bumper.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const minDist = CONFIG.ballRadius + bumper.radius;

    if (dist < minDist && dist > 0) {
        // Normalize
        const nx = dx / dist;
        const ny = dy / dist;

        // Bounce with extra force
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx = (ball.vx - 2 * dot * nx) * CONFIG.bumperBounce;
        ball.vy = (ball.vy - 2 * dot * ny) * CONFIG.bumperBounce;

        // Separate
        ball.x = bumper.x + nx * (minDist + 1);
        ball.y = bumper.y + ny * (minDist + 1);
    }
}

function checkWindmillCollision(windmill) {
    const id = `${windmill.x}-${windmill.y}`;
    const angle = windmillAngles[id] || 0;

    // Check collision with each blade
    for (let i = 0; i < 4; i++) {
        const bladeAngle = angle + i * Math.PI / 2;
        const bladeEndX = windmill.x + Math.sin(bladeAngle) * windmill.radius;
        const bladeEndY = windmill.y - Math.cos(bladeAngle) * windmill.radius;

        const collision = lineCircleCollision(
            windmill.x, windmill.y, bladeEndX, bladeEndY,
            ball.x, ball.y, CONFIG.ballRadius + 5
        );

        if (collision) {
            const nx = collision.nx;
            const ny = collision.ny;
            const dot = ball.vx * nx + ball.vy * ny;
            
            ball.vx = (ball.vx - 2 * dot * nx) * CONFIG.wallBounce;
            ball.vy = (ball.vy - 2 * dot * ny) * CONFIG.wallBounce;

            // Add some angular momentum from blade
            const bladeSpeed = windmill.speed * windmill.radius * 50;
            ball.vx += Math.cos(bladeAngle + Math.PI / 2) * bladeSpeed * 0.1;
            ball.vy += Math.sin(bladeAngle + Math.PI / 2) * bladeSpeed * 0.1;

            ball.x = collision.x + nx * (CONFIG.ballRadius + 6);
            ball.y = collision.y + ny * (CONFIG.ballRadius + 6);
            break;
        }
    }

    // Collision with center
    const dx = ball.x - windmill.x;
    const dy = ball.y - windmill.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const centerRadius = 20;

    if (dist < CONFIG.ballRadius + centerRadius && dist > 0) {
        const nx = dx / dist;
        const ny = dy / dist;
        const dot = ball.vx * nx + ball.vy * ny;
        
        ball.vx = (ball.vx - 2 * dot * nx) * CONFIG.wallBounce;
        ball.vy = (ball.vy - 2 * dot * ny) * CONFIG.wallBounce;

        ball.x = windmill.x + nx * (CONFIG.ballRadius + centerRadius + 1);
        ball.y = windmill.y + ny * (CONFIG.ballRadius + centerRadius + 1);
    }
}

function checkPipeInteraction(pipe) {
    const dx = ball.x - pipe.entry.x;
    const dy = ball.y - pipe.entry.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < pipe.radius) {
        // Teleport to exit
        ball.x = pipe.exit.x;
        ball.y = pipe.exit.y;
        // Maintain velocity direction but reduce speed slightly
        ball.vx *= 0.8;
        ball.vy *= 0.8;
    }
}

function checkRampInteraction(ramp) {
    if (isPointInRect(ball.x, ball.y, ramp)) {
        // Boost in direction
        if (ramp.direction === 'up') {
            ball.vy -= ramp.boost;
        } else if (ramp.direction === 'down') {
            ball.vy += ramp.boost;
        } else if (ramp.direction === 'left') {
            ball.vx -= ramp.boost;
        } else if (ramp.direction === 'right') {
            ball.vx += ramp.boost;
        }
    }
}

function checkMovingWallCollision(wall) {
    const id = `${wall.x}-${wall.y}`;
    const pos = movingWallPositions[id]?.pos || 0;

    let x = wall.x;
    let y = wall.y;

    if (wall.moveAxis === 'x') {
        x += pos;
    } else {
        y += pos;
    }

    // Simple rectangle collision
    const halfW = wall.width / 2 + CONFIG.ballRadius;
    const halfH = wall.height / 2 + CONFIG.ballRadius;
    const centerX = x + wall.width / 2;
    const centerY = y + wall.height / 2;

    const dx = ball.x - centerX;
    const dy = ball.y - centerY;

    if (Math.abs(dx) < halfW && Math.abs(dy) < halfH) {
        // Collision - find nearest edge
        const overlapX = halfW - Math.abs(dx);
        const overlapY = halfH - Math.abs(dy);

        if (overlapX < overlapY) {
            ball.x += (dx > 0 ? overlapX : -overlapX);
            ball.vx *= -CONFIG.wallBounce;
        } else {
            ball.y += (dy > 0 ? overlapY : -overlapY);
            ball.vy *= -CONFIG.wallBounce;
        }
    }
}

// Utility functions
function lineCircleCollision(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const fx = x1 - cx;
    const fy = y1 - cy;

    const a = dx * dx + dy * dy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;

    let discriminant = b * b - 4 * a * c;

    if (discriminant < 0) return null;

    discriminant = Math.sqrt(discriminant);
    const t1 = (-b - discriminant) / (2 * a);
    const t2 = (-b + discriminant) / (2 * a);

    let t = null;
    if (t1 >= 0 && t1 <= 1) t = t1;
    else if (t2 >= 0 && t2 <= 1) t = t2;

    if (t === null) {
        // Check endpoints
        const d1 = Math.sqrt(fx * fx + fy * fy);
        const d2 = Math.sqrt((x2 - cx) ** 2 + (y2 - cy) ** 2);
        
        if (d1 < r) {
            const len = Math.sqrt(dx * dx + dy * dy);
            return {
                x: x1,
                y: y1,
                nx: -dy / len,
                ny: dx / len
            };
        }
        if (d2 < r) {
            const len = Math.sqrt(dx * dx + dy * dy);
            return {
                x: x2,
                y: y2,
                nx: dy / len,
                ny: -dx / len
            };
        }
        return null;
    }

    const hitX = x1 + t * dx;
    const hitY = y1 + t * dy;

    // Normal perpendicular to line
    const len = Math.sqrt(dx * dx + dy * dy);
    let nx = -dy / len;
    let ny = dx / len;

    // Make sure normal points toward ball
    const toCx = cx - hitX;
    const toCy = cy - hitY;
    if (nx * toCx + ny * toCy < 0) {
        nx = -nx;
        ny = -ny;
    }

    return { x: hitX, y: hitY, nx, ny };
}

function isPointInRect(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.width &&
           y >= rect.y && y <= rect.y + rect.height;
}

// Animation updates
function updateAnimations() {
    // Windmills
    for (const obstacle of currentCourse?.obstacles || []) {
        if (obstacle.type === ObstacleType.WINDMILL) {
            const id = `${obstacle.x}-${obstacle.y}`;
            windmillAngles[id] = (windmillAngles[id] || 0) + obstacle.speed;
        }

        if (obstacle.type === ObstacleType.MOVING_WALL) {
            const id = `${obstacle.x}-${obstacle.y}`;
            if (!movingWallPositions[id]) {
                movingWallPositions[id] = { pos: 0, dir: 1 };
            }
            const mw = movingWallPositions[id];
            mw.pos += obstacle.speed * mw.dir;
            if (mw.pos > obstacle.moveRange || mw.pos < 0) {
                mw.dir *= -1;
            }
        }
    }

    // Flag wave
    flagWaveOffset += 0.1;

    // Sinking animation
    if (sinkingAnimation.active) {
        sinkingAnimation.progress += 0.05;
        if (sinkingAnimation.progress >= 1) {
            sinkingAnimation.active = false;
            completeHole();
        }
    }
}

function startSinkingAnimation() {
    gameState = 'sinking';
    sinkingAnimation.active = true;
    sinkingAnimation.progress = 0;
    ball.x = currentCourse.hole.x;
    ball.y = currentCourse.hole.y;
}

// Game flow
function startGame(mode) {
    gameMode = mode;
    currentHoleIndex = 0;
    totalScore = 0;
    holeScores = [];
    
    if (mode === 'random') {
        // Generate random course
        currentCourse = generateRandomCourse(Math.random() * 0.8 + 0.2);
    } else {
        currentCourse = COURSES[currentHoleIndex];
    }
    
    setupHole();
    showGame();
}

function setupHole() {
    if (!currentCourse) return;

    canvas.width = COURSE_WIDTH;
    canvas.height = COURSE_HEIGHT;
    overlayCanvas.width = COURSE_WIDTH;
    overlayCanvas.height = COURSE_HEIGHT;

    ball.x = currentCourse.ball.x;
    ball.y = currentCourse.ball.y;
    ball.vx = 0;
    ball.vy = 0;

    strokes = 0;
    gameState = 'aiming';
    sinkingAnimation.active = false;

    // Reset obstacle states
    windmillAngles = {};
    movingWallPositions = {};

    updateUI();
}

function completeHole() {
    const par = currentCourse.par;
    const score = strokes;
    holeScores.push({ hole: currentHoleIndex + 1, par, score });
    totalScore += score;

    showHoleComplete(par, score);
}

function nextHole() {
    hideHoleComplete();
    
    if (gameMode === 'random') {
        // Generate new random hole
        currentCourse = generateRandomCourse(Math.random() * 0.8 + 0.2);
        currentHoleIndex++;
        setupHole();
    } else {
        currentHoleIndex++;
        if (currentHoleIndex >= COURSES.length) {
            showCourseComplete();
        } else {
            currentCourse = COURSES[currentHoleIndex];
            setupHole();
        }
    }
}

function resetBallToStart() {
    ball.x = currentCourse.ball.x;
    ball.y = currentCourse.ball.y;
    ball.vx = 0;
    ball.vy = 0;
    gameState = 'aiming';
}

// UI Updates
function updateUI() {
    document.getElementById('holeNumber').textContent = `Hole ${currentHoleIndex + 1}`;
    document.getElementById('parNumber').textContent = currentCourse?.par || 3;
    document.getElementById('strokeCount').textContent = strokes;
    document.getElementById('totalScore').textContent = totalScore;
}

function showHoleComplete(par, score) {
    const diff = score - par;
    let label, labelClass;

    if (score === 1) {
        label = 'HOLE IN ONE! 🎉';
        labelClass = 'hole-in-one';
    } else if (diff <= -3) {
        label = 'Albatross! 🦅';
        labelClass = 'albatross';
    } else if (diff === -2) {
        label = 'Eagle! 🦅';
        labelClass = 'eagle';
    } else if (diff === -1) {
        label = 'Birdie! 🐦';
        labelClass = 'birdie';
    } else if (diff === 0) {
        label = 'Par';
        labelClass = 'par';
    } else if (diff === 1) {
        label = 'Bogey';
        labelClass = 'bogey';
    } else if (diff === 2) {
        label = 'Double Bogey';
        labelClass = 'double-bogey';
    } else {
        label = `+${diff}`;
        labelClass = 'worse';
    }

    const resultText = diff === 0 ? 'Even' : (diff > 0 ? `+${diff}` : diff.toString());

    document.getElementById('scoreLabel').textContent = label;
    document.getElementById('scoreLabel').className = 'score-label ' + labelClass;
    document.getElementById('scoreStrokes').textContent = `${score} stroke${score !== 1 ? 's' : ''}`;
    document.getElementById('breakdownPar').textContent = par;
    document.getElementById('breakdownScore').textContent = score;
    document.getElementById('breakdownResult').textContent = resultText;
    
    document.getElementById('holeCompleteOverlay').style.display = 'flex';
}

function hideHoleComplete() {
    document.getElementById('holeCompleteOverlay').style.display = 'none';
}

function showCourseComplete() {
    const totalPar = COURSES.reduce((sum, c) => sum + c.par, 0);
    const diff = totalScore - totalPar;
    
    document.getElementById('finalScoreValue').textContent = totalScore;
    document.getElementById('finalScorePar').textContent = `Par ${totalPar} (${diff >= 0 ? '+' : ''}${diff})`;
    
    // Build breakdown
    let breakdownHTML = '';
    for (const hs of holeScores) {
        const holeDiff = hs.score - hs.par;
        const diffStr = holeDiff === 0 ? 'E' : (holeDiff > 0 ? `+${holeDiff}` : holeDiff);
        breakdownHTML += `
            <div class="final-breakdown-item">
                <span>Hole ${hs.hole}</span>
                <span>${hs.score} (${diffStr})</span>
            </div>
        `;
    }
    document.getElementById('finalBreakdown').innerHTML = breakdownHTML;
    
    document.getElementById('courseCompleteOverlay').style.display = 'flex';
}

function hideCourseComplete() {
    document.getElementById('courseCompleteOverlay').style.display = 'none';
}

// Screen management
function showMenu() {
    document.getElementById('menuContainer').style.display = 'block';
    document.getElementById('gameContainer').style.display = 'none';
    document.getElementById('holeSelectContainer').style.display = 'none';
    gameMode = 'menu';
}

function showGame() {
    document.getElementById('menuContainer').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'flex';
    document.getElementById('holeSelectContainer').style.display = 'none';
}

function showHoleSelect() {
    document.getElementById('menuContainer').style.display = 'none';
    document.getElementById('holeSelectContainer').style.display = 'flex';
    
    // Build hole grid
    const grid = document.getElementById('holeGrid');
    grid.innerHTML = '';
    for (let i = 0; i < COURSES.length; i++) {
        const btn = document.createElement('button');
        btn.className = 'hole-btn';
        btn.innerHTML = `${i + 1}<span class="hole-par">Par ${COURSES[i].par}</span>`;
        btn.addEventListener('click', () => {
            currentHoleIndex = i;
            currentCourse = COURSES[i];
            gameMode = 'practice';
            setupHole();
            showGame();
        });
        grid.appendChild(btn);
    }
}

// Input handlers
function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else if (e.changedTouches && e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }
    
    return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
    };
}

canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || gameState !== 'aiming') return;
    
    isDragging = true;
    dragStart = { x: ball.x, y: ball.y };
    dragEnd = getCanvasCoords(e);
});

document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    dragEnd = getCanvasCoords(e);
});

document.addEventListener('mouseup', (e) => {
    if (!isDragging || gameState !== 'aiming') {
        isDragging = false;
        return;
    }
    
    shoot();
    isDragging = false;
});

canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || gameState !== 'aiming') return;
    
    e.preventDefault();
    activeTouchId = e.touches[0].identifier;
    isDragging = true;
    dragStart = { x: ball.x, y: ball.y };
    dragEnd = getCanvasCoords(e);
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    if (e.touches[0].identifier !== activeTouchId) return;
    
    e.preventDefault();
    dragEnd = getCanvasCoords(e);
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
    if (!isDragging || gameState !== 'aiming') {
        isDragging = false;
        activeTouchId = null;
        return;
    }
    
    e.preventDefault();
    shoot();
    isDragging = false;
    activeTouchId = null;
}, { passive: false });

function shoot() {
    const dx = dragStart.x - dragEnd.x;
    const dy = dragStart.y - dragEnd.y;
    const dragDistance = Math.sqrt(dx * dx + dy * dy);
    const effectiveDistance = Math.max(0, dragDistance - CONFIG.deadZone);
    const power = Math.min(effectiveDistance * CONFIG.powerMultiplier, CONFIG.maxPower);
    
    if (power > 0.5) {
        const angle = Math.atan2(dy, dx);
        ball.vx = Math.cos(angle) * power;
        ball.vy = Math.sin(angle) * power;
        
        strokes++;
        updateUI();
        gameState = 'moving';
    }
}

// Keyboard
document.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
        if (gameState === 'aiming') {
            resetBallToStart();
        }
    }
});

// Button event listeners
document.getElementById('playBtn').addEventListener('click', () => startGame('play'));
document.getElementById('practiceBtn').addEventListener('click', showHoleSelect);
document.getElementById('randomBtn').addEventListener('click', () => startGame('random'));
document.getElementById('backToMenu').addEventListener('click', showMenu);
document.getElementById('holeSelectBack').addEventListener('click', showMenu);
document.getElementById('resetBall').addEventListener('click', resetBallToStart);
document.getElementById('skipHole').addEventListener('click', () => {
    strokes = currentCourse.par + 5; // Penalty
    completeHole();
});
document.getElementById('nextHoleBtn').addEventListener('click', nextHole);
document.getElementById('playAgainBtn').addEventListener('click', () => {
    hideCourseComplete();
    startGame('play');
});
document.getElementById('courseCompleteMenuBtn').addEventListener('click', () => {
    hideCourseComplete();
    showMenu();
});

// Game loop
function gameLoop() {
    if (gameMode !== 'menu') {
        updateAnimations();
        updatePhysics();
        drawCourse();
        drawOverlay();
    }
    
    requestAnimationFrame(gameLoop);
}

// Initialize
initMenu();
gameLoop();
