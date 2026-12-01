let crops = [];
let droplets = [];
let tractor;
let currentTool = 'plant';
let harvestedTotal = 0;
let horizonY;

function setup() {
    const container = document.getElementById('farm-canvas');
    const width = container.clientWidth || 760;
    const height = 420;
    const canvas = createCanvas(width, height);
    canvas.parent('farm-canvas');
    horizonY = height * 0.42;

    bindControls();
}

function windowResized() {
    const container = document.getElementById('farm-canvas');
    if (!container) return;
    const newWidth = container.clientWidth || 760;
    resizeCanvas(newWidth, height);
    horizonY = height * 0.42;
}

function draw() {
    background(214, 234, 248);

    drawSun(width - 75, 65);

    noStroke();
    fill(110, 72, 43);
    rect(0, horizonY, width, height - horizonY);

    fill(130, 86, 51);
    rect(0, horizonY, width, 10);

    for (let i = crops.length - 1; i >= 0; i--) {
        const c = crops[i];
        c.stage = min(100, c.stage + c.growthRate);
        drawCrop(c);
    }

    for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.y += d.vy;
        stroke(70, 150, 240);
        strokeWeight(2);
        line(d.x, d.y, d.x, d.y + 7);
        if (d.y > height) {
            droplets.splice(i, 1);
        }
    }

    if (tractor) {
        drawTractor(tractor.x, tractor.y);
    }
}

function drawSun(cx, cy) {
    const pulse = sin(frameCount * 0.03) * 3;
    const rayCount = 12;
    const baseAngle = frameCount * 0.005;

    push();
    translate(cx, cy);

    noStroke();
    fill(255, 224, 102, 45);
    circle(0, 0, 74 + pulse * 2);

    stroke(255, 204, 51);
    strokeWeight(2.5);
    for (let i = 0; i < rayCount; i++) {
        const angle = baseAngle + (TWO_PI / rayCount) * i;
        const innerR = 28;
        const outerR = 38 + (i % 2 === 0 ? pulse : -pulse * 0.5);
        line(
            cos(angle) * innerR,
            sin(angle) * innerR,
            cos(angle) * outerR,
            sin(angle) * outerR
        );
    }

    noStroke();
    fill(255, 212, 59);
    circle(0, 0, 44);

    pop();
}

function drawTractor(x, y) {
    push();
    translate(x, y);
    rectMode(CENTER);

    fill(40);
    stroke(20);
    strokeWeight(2);
    circle(-18, 12, 28);

    circle(20, 16, 18);

    fill(46, 125, 50);
    rect(4, 2, 36, 16, 3);
    rect(-10, -10, 18, 18, 2);

    fill(70);
    rect(16, -12, 5, 14);

    pop();
}

function drawCrop(c) {
    const sway = sin(frameCount * 0.04 + c.swayPhase) * 3;
    push();
    translate(c.x, c.y);

    if (c.stage < 25) {
        noStroke();
        fill(235, 195, 110);
        ellipse(0, -3, 8, 5);
    } else if (c.stage < 65) {
        const h = map(c.stage, 25, 65, 10, 28);
        stroke(62, 145, 58);
        strokeWeight(3);
        noFill();
        bezier(0, 0, sway * 0.5, -h * 0.5, sway * 0.5, -h * 0.5, sway, -h);

        noStroke();
        fill(82, 175, 72);
        ellipse(sway - 5, -h * 0.7, 10, 5);
        ellipse(sway + 5, -h * 0.7, 10, 5);
    } else {
        const h = 42;
        stroke(48, 125, 46);
        strokeWeight(3.5);
        noFill();
        bezier(0, 0, sway * 0.6, -h * 0.5, sway * 0.6, -h * 0.5, sway, -h);

        noStroke();
        if (c.kind === 'pumpkin') {
            fill(232, 118, 28);
            ellipse(sway, -h + 4, 22, 16);
        } else {
            fill(205, 38, 52);
            circle(sway - 5, -h + 2, 9);
            circle(sway + 5, -h + 4, 9);
            circle(sway, -h - 4, 9);
        }

        fill(255, 215, 64);
        circle(sway, -h - 14, 6);
    }

    pop();
}

function mousePressed() {
    if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;

    if (currentTool === 'plant' && mouseY > horizonY + 14) {
        crops.push({
            x: mouseX,
            y: mouseY,
            stage: 0,
            growthRate: 0.08,
            swayPhase: random(TWO_PI),
            kind: random() > 0.5 ? 'pumpkin' : 'berries'
        });
    } else if (currentTool === 'water') {
        spawnWater(mouseX, min(mouseY, horizonY));
        for (const c of crops) {
            if (dist(mouseX, mouseY, c.x, c.y) < 90) {
                c.stage = min(100, c.stage + 18);
            }
        }
    } else if (currentTool === 'harvest') {
        harvestNear(mouseX, mouseY, 36);
        tractor = { x: mouseX, y: mouseY };
    }
}

function mouseDragged() {
    if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;

    if (currentTool === 'plant' && mouseY > horizonY + 14) {
        const tooClose = crops.some((c) => dist(mouseX, mouseY, c.x, c.y) < 26);
        if (!tooClose) {
            crops.push({
                x: mouseX,
                y: mouseY,
                stage: 0,
                growthRate: 0.08,
                swayPhase: random(TWO_PI),
                kind: random() > 0.5 ? 'pumpkin' : 'berries'
            });
        }
    } else if (currentTool === 'water') {
        spawnWater(mouseX, min(mouseY, horizonY));
        for (const c of crops) {
            if (dist(mouseX, mouseY, c.x, c.y) < 75) {
                c.stage = min(100, c.stage + 3);
            }
        }
    } else if (currentTool === 'harvest') {
        harvestNear(mouseX, mouseY, 32);
        tractor = { x: mouseX, y: mouseY };
    }
}

function harvestNear(px, py, radius) {
    for (let i = crops.length - 1; i >= 0; i--) {
        const c = crops[i];
        if (c.stage >= 65 && dist(px, py, c.x, c.y) <= radius) {
            crops.splice(i, 1);
            harvestedTotal += 1;
            document.getElementById('harvest-count').textContent = harvestedTotal;
        }
    }
}

function spawnWater(x, startY) {
    for (let i = 0; i < 8; i++) {
        droplets.push({
            x: x + random(-35, 35),
            y: startY + random(-15, 10),
            vy: random(3, 6)
        });
    }
}

function bindControls() {
    const buttons = {
        plant: document.getElementById('tool-plant'),
        water: document.getElementById('tool-water'),
        harvest: document.getElementById('tool-harvest')
    };

    Object.entries(buttons).forEach(([toolbar, btn]) => {
        btn.addEventListener('click', () => {
            currentTool = toolbar;
            Object.values(buttons).forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    document.getElementById('btn-clear').addEventListener('click', () => {
        crops = [];
        droplets = [];
        tractor = null;
    });
}
