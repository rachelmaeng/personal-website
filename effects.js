const canvas = document.getElementById('constellation-canvas');
let ctx = canvas.getContext('2d');
let mouse = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.3 };

document.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ===== LIGHTHOUSE SCENE =====
const W = () => canvas.width;
const H = () => canvas.height;

// Lighthouse position — center, sitting on ground
const lhX = () => W() * 0.42;
// On phones the horizon sits higher so the text has open water to sit on
const isNarrow = () => W() < 768;
const HORIZON = () => (isNarrow() ? 0.56 : 0.72);
const lhBaseY = () => H() * HORIZON();
const lhTopY = () => H() * (isNarrow() ? 0.17 : 0.22);
const lhWidth = 28;

// Stars
const stars = [];
for (let i = 0; i < 200; i++) {
    stars.push({
        x: Math.random(),
        y: Math.random() * 0.52,
        size: 0.3 + Math.random() * 1.8,
        twinkle: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.04,
        brightness: 0.6 + Math.random() * 0.4,
    });
}

function drawStars(time) {
    for (const s of stars) {
        s.twinkle += s.speed;
        const raw = Math.sin(s.twinkle);
        const twinkle = raw * 0.5 + 0.5; // 0 to 1
        const alpha = s.brightness * (0.08 + 0.92 * twinkle * twinkle) * getSkyPalette().stars;
        ctx.beginPath();
        ctx.arc(s.x * W(), s.y * H(), s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(230, 235, 250, ${alpha})`;
        ctx.fill();

        // Glow on bright stars
        if (twinkle > 0.7 && s.size > 0.8) {
            ctx.beginPath();
            ctx.arc(s.x * W(), s.y * H(), s.size + 3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(210, 220, 250, ${alpha * 0.2})`;
            ctx.fill();
        }
    }
}

function drawOcean(time) {
    const baseY = H() * HORIZON();

    // Ocean fill
    ctx.fillStyle = getSkyPalette().ocean;
    ctx.fillRect(0, baseY, W(), H() - baseY);

    drawWaterGlints(ctx, W(), baseY, H(), getSkyPalette().day, time);

    // Wave lines
    for (let row = 0; row < 8; row++) {
        const y = baseY + 10 + row * ((H() - baseY) / 8);
        ctx.beginPath();
        for (let x = 0; x < W(); x += 3) {
            const wave = Math.sin(x * 0.008 + time * 0.8 + row * 2) * (3 + row * 0.5);
            const wave2 = Math.sin(x * 0.015 + time * 1.2 + row) * 2;
            if (x === 0) ctx.moveTo(x, y + wave + wave2);
            else ctx.lineTo(x, y + wave + wave2);
        }
        ctx.strokeStyle = `rgba(40, 60, 80, ${0.25 - row * 0.025})`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

function drawIslandClassic() {
    const baseY = H() * HORIZON();

    // Rocky cliff / island shape on the left
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(W() * 0.05, baseY - 40, W() * 0.12, baseY - 60);
    ctx.quadraticCurveTo(W() * 0.18, baseY - 80, W() * 0.25, baseY - 50);
    ctx.quadraticCurveTo(W() * 0.32, baseY - 30, W() * 0.38, baseY - 20);
    // Under the lighthouse
    ctx.quadraticCurveTo(W() * 0.42, baseY - 15, W() * 0.46, baseY - 18);
    ctx.quadraticCurveTo(W() * 0.52, baseY - 10, W() * 0.56, baseY);
    ctx.lineTo(0, baseY);
    ctx.closePath();
    ctx.fillStyle = '#0E1318';
    ctx.fill();

    // Cliff edge highlight
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(W() * 0.05, baseY - 40, W() * 0.12, baseY - 60);
    ctx.quadraticCurveTo(W() * 0.18, baseY - 80, W() * 0.25, baseY - 50);
    ctx.quadraticCurveTo(W() * 0.32, baseY - 30, W() * 0.38, baseY - 20);
    ctx.quadraticCurveTo(W() * 0.42, baseY - 15, W() * 0.46, baseY - 18);
    ctx.quadraticCurveTo(W() * 0.52, baseY - 10, W() * 0.56, baseY);
    ctx.strokeStyle = 'rgba(60, 75, 90, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tree silhouettes on the left
    const trees = [[W() * 0.08, baseY - 55, 11], [W() * 0.14, baseY - 70, 13], [W() * 0.20, baseY - 65, 10], [W() * 0.10, baseY - 48, 9]];
    for (const [tx, ty, r] of trees) {
        // Trunk
        ctx.beginPath();
        ctx.moveTo(tx - 2.5, ty + r * 0.3);
        ctx.lineTo(tx - 2, ty + 22);
        ctx.lineTo(tx + 2, ty + 22);
        ctx.lineTo(tx + 2.5, ty + r * 0.3);
        ctx.closePath();
        ctx.fillStyle = '#060A10';
        ctx.fill();
        // Foliage — layered circles for a fuller canopy
        ctx.beginPath();
        ctx.arc(tx - r * 0.35, ty, r * 0.75, 0, Math.PI * 2);
        ctx.fillStyle = '#0A1018';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tx + r * 0.35, ty, r * 0.75, 0, Math.PI * 2);
        ctx.fillStyle = '#0A1018';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tx, ty - r * 0.45, r * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = '#080E16';
        ctx.fill();
        // Subtle edge highlight
        ctx.beginPath();
        ctx.arc(tx, ty - r * 0.2, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(50, 70, 90, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
    }
}


// ===== ISLAND v2: rocky cliffs, pines, keeper's cottage, foam =====
const USE_CLASSIC_ISLAND = new URLSearchParams(location.search).get('island') === 'old';

// Island profile: [fraction of width, height above the waterline in px]
const ISLAND_PROFILE = (() => {
    // Same hill shape as the original island (its curves sampled), with a chipped rock edge
    const segs = [
        [[0, 0], [0.05, 40], [0.12, 60]],
        [[0.12, 60], [0.18, 80], [0.25, 50]],
        [[0.25, 50], [0.32, 30], [0.38, 20]],
        [[0.38, 20], [0.42, 15], [0.46, 18]],
        [[0.46, 18], [0.52, 10], [0.56, 0]],
    ];
    const out = [];
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    segs.forEach(([p0, p1, p2], si) => {
        const steps = 10;
        for (let k = si ? 1 : 0; k <= steps; k++) {
            const t = k / steps, u = 1 - t;
            const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
            let h = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
            const flatZone = x >= 0.37 && x <= 0.47; // keep the lighthouse ledge smooth
            if (!flatZone && x > 0.005 && x < 0.555) h += (rnd() - 0.5) * 4.5;
            out.push([x, Math.max(0, h)]);
        }
    });
    return out;
})();

function islandHeightAt(fx) {
    const p = ISLAND_PROFILE;
    if (fx <= 0) return p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
        if (fx >= p[i][0] && fx <= p[i + 1][0]) {
            const t = (fx - p[i][0]) / (p[i + 1][0] - p[i][0]);
            return p[i][1] + (p[i + 1][1] - p[i][1]) * t;
        }
    }
    return 0;
}

const smoke = [];
function drawCottage(x, groundY, time) {
    const w = 30, wallH = 17;
    const top = groundY - wallH;
    // Walls
    ctx.fillStyle = '#0B111A';
    ctx.fillRect(x - w / 2, top, w, wallH + 2);
    // Roof
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 4, top + 1);
    ctx.lineTo(x - 2, top - 13);
    ctx.lineTo(x + w / 2 + 4, top + 1);
    ctx.closePath();
    ctx.fillStyle = '#080D14';
    ctx.fill();
    ctx.strokeStyle = 'rgba(70, 90, 115, 0.25)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // Chimney
    const cx = x + 7, cTop = top - 15;
    ctx.fillStyle = '#080D14';
    ctx.fillRect(cx, cTop, 4, 12);
    // Warm window with a soft glow that flickers very slightly
    const flick = 0.85 + Math.sin(time * 3.1) * 0.05 + Math.sin(time * 7.3) * 0.03;
    const wx = x - 7, wy = top + 5;
    const g = ctx.createRadialGradient(wx + 3, wy + 3, 0, wx + 3, wy + 3, 18);
    g.addColorStop(0, `rgba(232, 200, 112, ${0.28 * flick})`);
    g.addColorStop(1, 'rgba(232, 200, 112, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(wx + 3, wy + 3, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(240, 205, 120, ${flick})`;
    ctx.fillRect(wx, wy, 6, 6);
    ctx.fillStyle = '#0B111A';
    ctx.fillRect(wx + 2.6, wy, 0.8, 6);
    ctx.fillRect(wx, wy + 2.6, 6, 0.8);
    // Door
    ctx.fillStyle = '#060A10';
    ctx.fillRect(x + 4, top + 7, 5, wallH - 7);
    // Chimney smoke: soft puffs drifting up and away from the sea
    if (Math.random() < 0.06) smoke.push({ x: cx + 2, y: cTop, r: 2, a: 0.16 });
    for (let i = smoke.length - 1; i >= 0; i--) {
        const p = smoke[i];
        p.y -= 0.25; p.x -= 0.12; p.r += 0.05; p.a -= 0.0012;
        if (p.a <= 0) { smoke.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(150, 162, 180, ${p.a})`;
        ctx.fill();
    }
}

function drawFoam(baseY, time) {
    const endX = W() * 0.56;
    // Soft lapping foam along the shoreline: a gentle band that swells and fades
    for (let i = 0; i < 3; i++) {
        const phase = time * 0.7 + i * 2.1;
        const alpha = (Math.sin(phase) + 1) / 2 * 0.16 + 0.03;
        const y = baseY + 1.5 + i * 1.6 + Math.sin(phase) * 0.8;
        const g = ctx.createLinearGradient(0, 0, endX, 0);
        g.addColorStop(0, `rgba(205, 218, 235, ${alpha * 0.6})`);
        g.addColorStop(0.5, `rgba(205, 218, 235, ${alpha})`);
        g.addColorStop(0.97, `rgba(205, 218, 235, ${alpha})`);
        g.addColorStop(1, 'rgba(205, 218, 235, 0)');
        ctx.beginPath();
        for (let x = 0; x <= endX; x += 6) {
            const yy = y + Math.sin(x * 0.03 + phase * 1.3) * 0.7;
            if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.strokeStyle = g;
        ctx.lineWidth = 1 - i * 0.25;
        ctx.stroke();
    }
    // A couple of low rocks off the tip, with soft foam washing over them
    const rocks = [[0.572, 8, 5], [0.586, 4, 3]];
    for (const [fx, rw, rh] of rocks) {
        const rx = W() * fx;
        ctx.beginPath();
        ctx.moveTo(rx - rw, baseY + 1);
        ctx.lineTo(rx - rw * 0.35, baseY - rh);
        ctx.lineTo(rx + rw * 0.45, baseY - rh * 0.65);
        ctx.lineTo(rx + rw, baseY + 1);
        ctx.closePath();
        ctx.fillStyle = '#0A0F16';
        ctx.fill();
        const surge = Math.max(0, Math.sin(time * 1.1 + fx * 40)) ** 2;
        const fg = ctx.createRadialGradient(rx, baseY + 1, 0, rx, baseY + 1, rw + 8);
        fg.addColorStop(0, `rgba(215, 226, 240, ${0.05 + surge * 0.18})`);
        fg.addColorStop(1, 'rgba(215, 226, 240, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.ellipse(rx, baseY + 1.5, rw + 8, 3, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawIsland() {
    if (USE_CLASSIC_ISLAND) return drawIslandClassic();
    const time = performance.now() * 0.001;
    const baseY = H() * HORIZON();
    const gy = (fx) => baseY - islandHeightAt(fx);

    // Main rock body
    ctx.beginPath();
    ctx.moveTo(0, baseY + 2);
    for (const [fx, h] of ISLAND_PROFILE) ctx.lineTo(fx * W(), baseY - h);
    ctx.lineTo(W() * 0.56, baseY + 2);
    ctx.closePath();
    const rockGrad = ctx.createLinearGradient(0, baseY - 95, 0, baseY);
    rockGrad.addColorStop(0, '#0F151D');
    rockGrad.addColorStop(1, '#0A0E14');
    ctx.fillStyle = rockGrad;
    ctx.fill();

    // Ridge highlight along the top edge
    ctx.beginPath();
    ISLAND_PROFILE.forEach(([fx, h], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, fx * W(), baseY - h));
    ctx.strokeStyle = 'rgba(70, 88, 108, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Cliff facets: a few darker angled strata near the waterline
    const strata = [[0.03, 0.12, 10], [0.16, 0.26, 14], [0.29, 0.36, 8], [0.47, 0.54, 5]];
    for (const [a, b, d] of strata) {
        ctx.beginPath();
        ctx.moveTo(W() * a, baseY - d * 0.4);
        ctx.lineTo(W() * (a + (b - a) * 0.5), baseY - d);
        ctx.lineTo(W() * b, baseY - d * 0.3);
        ctx.strokeStyle = 'rgba(40, 52, 66, 0.5)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
    }

    // Original trees, in their original spots
    const trees = [[0.08, 55, 11], [0.14, 70, 13], [0.20, 65, 10], [0.10, 48, 9]];
    for (const [fx, up, r] of trees) {
        const tx = W() * fx, ty = baseY - up;
        // Trunk
        ctx.beginPath();
        ctx.moveTo(tx - 2.5, ty + r * 0.3);
        ctx.lineTo(tx - 2, ty + 22);
        ctx.lineTo(tx + 2, ty + 22);
        ctx.lineTo(tx + 2.5, ty + r * 0.3);
        ctx.closePath();
        ctx.fillStyle = '#060A10';
        ctx.fill();
        // Foliage: layered circles for a fuller canopy
        ctx.beginPath();
        ctx.arc(tx - r * 0.35, ty, r * 0.75, 0, Math.PI * 2);
        ctx.fillStyle = '#0A1018';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tx + r * 0.35, ty, r * 0.75, 0, Math.PI * 2);
        ctx.fillStyle = '#0A1018';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tx, ty - r * 0.45, r * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = '#080E16';
        ctx.fill();
        // Subtle edge highlight
        ctx.beginPath();
        ctx.arc(tx, ty - r * 0.2, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(50, 70, 90, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
    }

    // Keeper's cottage on the ledge beside the lighthouse
    const cx = isNarrow() ? 0.3 : 0.375;
    drawCottage(W() * cx, gy(cx) + 1, time);

    drawFoam(baseY, time);
}

function drawLighthouse() {
    const x = lhX();
    const topY = lhTopY();
    const baseY = lhBaseY() - 18; // sits on cliff
    const w = lhWidth;

    // Tower body — slight taper
    const topW = w * 0.6;
    const botW = w;

    ctx.beginPath();
    ctx.moveTo(x - botW / 2, baseY);
    ctx.lineTo(x - topW / 2, topY + 20);
    ctx.lineTo(x + topW / 2, topY + 20);
    ctx.lineTo(x + botW / 2, baseY);
    ctx.closePath();
    ctx.fillStyle = '#1A2030';
    ctx.fill();
    ctx.strokeStyle = 'rgba(80, 95, 110, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Horizontal stripes
    const stripes = 5;
    for (let i = 1; i < stripes; i++) {
        const t = i / stripes;
        const sy = topY + 20 + t * (baseY - topY - 20);
        const sw = topW + (botW - topW) * t;
        ctx.beginPath();
        ctx.moveTo(x - sw / 2, sy);
        ctx.lineTo(x + sw / 2, sy);
        ctx.strokeStyle = 'rgba(70, 85, 100, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
    }

    // Lantern room
    ctx.beginPath();
    ctx.moveTo(x - topW / 2 - 4, topY + 20);
    ctx.lineTo(x - topW / 2 - 2, topY + 8);
    ctx.lineTo(x + topW / 2 + 2, topY + 8);
    ctx.lineTo(x + topW / 2 + 4, topY + 20);
    ctx.closePath();
    ctx.fillStyle = '#1E2838';
    ctx.fill();
    ctx.strokeStyle = 'rgba(80, 95, 110, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Lantern glow
    ctx.beginPath();
    ctx.arc(x, topY + 14, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(232, 200, 112, 0.9)';
    ctx.fill();

    // Warm glow around lantern
    const glowGrad = ctx.createRadialGradient(x, topY + 14, 2, x, topY + 14, 30);
    glowGrad.addColorStop(0, 'rgba(232, 200, 112, 0.3)');
    glowGrad.addColorStop(1, 'rgba(232, 200, 112, 0)');
    ctx.beginPath();
    ctx.arc(x, topY + 14, 30, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    // Roof cap
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x - topW / 2 - 2, topY + 8);
    ctx.lineTo(x + topW / 2 + 2, topY + 8);
    ctx.closePath();
    ctx.fillStyle = '#1A2030';
    ctx.fill();
}

function drawBeam(time) {
    const x = lhX();
    const topY = lhTopY() + 14; // beam origin = lantern

    // Angle from lighthouse to mouse
    const angle = Math.atan2(mouse.y - topY, mouse.x - x);
    const beamWidth = 0.18; // radians, half-width of cone
    const beamLength = Math.max(W(), H()) * 1.5;

    // Main beam cone
    const grad = ctx.createRadialGradient(x, topY, 0, x, topY, beamLength * 0.7);
    grad.addColorStop(0, 'rgba(232, 200, 112, 0.45)');
    grad.addColorStop(0.3, 'rgba(232, 200, 112, 0.15)');
    grad.addColorStop(0.7, 'rgba(232, 200, 112, 0.04)');
    grad.addColorStop(1, 'rgba(232, 200, 112, 0)');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.arc(x, topY, beamLength, angle - beamWidth, angle + beamWidth);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Inner bright core
    const coreGrad = ctx.createRadialGradient(x, topY, 0, x, topY, beamLength * 0.4);
    coreGrad.addColorStop(0, 'rgba(255, 240, 200, 0.3)');
    coreGrad.addColorStop(0.5, 'rgba(255, 240, 200, 0.08)');
    coreGrad.addColorStop(1, 'rgba(255, 240, 200, 0)');

    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.arc(x, topY, beamLength, angle - beamWidth * 0.4, angle + beamWidth * 0.4);
    ctx.closePath();
    ctx.fillStyle = coreGrad;
    ctx.fill();
    ctx.restore();

}

// Moon — matches real current phase
function getMoonPhase() {
    const now = new Date();
    const refNew = new Date(2000, 0, 6, 18, 14); // known new moon
    const days = (now - refNew) / 86400000;
    return (days % 29.53058867) / 29.53058867; // 0=new, 0.5=full
}

// Check if mouse is hovering over the moon hitbox
let moonHovered = false;
const moonLink = document.getElementById('moon-link');
if (moonLink) {
    moonLink.addEventListener('mouseenter', () => { moonHovered = true; });
    moonLink.addEventListener('mouseleave', () => { moonHovered = false; });
}

function drawMoon() {
    const mx = W() * 0.82;
    const my = H() * 0.12;
    const r = 16;
    const phase = getMoonPhase();
    const hoverBoost = moonHovered ? 1.8 : 1;

    // Glow — brighter on hover
    const glowAlpha = moonHovered ? 0.25 : 0.15;
    const glowRadius = moonHovered ? r * 4.5 : r * 3.5;
    const moonGlow = ctx.createRadialGradient(mx, my, r * 0.5, mx, my, glowRadius);
    moonGlow.addColorStop(0, `rgba(230, 220, 180, ${glowAlpha})`);
    moonGlow.addColorStop(1, 'rgba(230, 220, 180, 0)');
    ctx.beginPath();
    ctx.arc(mx, my, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = moonGlow;
    ctx.fill();

    // Draw crescent by tracing a single filled path:
    // One side is the outer circular arc, the other side is an elliptical terminator.
    // The terminator is drawn by scaling the x-axis before drawing a second arc.
    //
    // phase: 0=new, 0.25=first quarter, 0.5=full, 0.75=last quarter
    // tX: terminator squeeze factor. 1=full circle, 0=half moon, -1=thin crescent
    const tX = -Math.cos(phase * Math.PI * 2);

    ctx.save();
    ctx.translate(mx, my);

    ctx.beginPath();

    if (Math.abs(phase - 0.5) <= 0.05) {
        // Full moon
        ctx.arc(0, 0, r, 0, Math.PI * 2);
    } else if (phase < 0.5) {
        // Waxing: lit side is on the RIGHT
        // Outer arc: right semicircle (top to bottom going clockwise)
        ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
        // Terminator: squeezed arc from bottom back to top
        ctx.save();
        ctx.scale(Math.abs(tX) < 0.01 ? 0.01 : Math.abs(tX), 1);
        if (tX >= 0) {
            // More than half lit: terminator bulges right
            ctx.arc(0, 0, r, Math.PI / 2, -Math.PI / 2, false);
        } else {
            // Less than half lit: terminator curves left (into lit area)
            ctx.arc(0, 0, r, Math.PI / 2, -Math.PI / 2, true);
        }
        ctx.restore();
    } else {
        // Waning: lit side is on the LEFT
        // Outer arc: left semicircle (bottom to top going clockwise)
        ctx.arc(0, 0, r, Math.PI / 2, -Math.PI / 2, false);
        // Terminator: squeezed arc from top back to bottom
        ctx.save();
        ctx.scale(Math.abs(tX) < 0.01 ? 0.01 : Math.abs(tX), 1);
        if (tX >= 0) {
            // More than half lit: terminator bulges left
            ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
        } else {
            // Less than half lit: terminator curves right (into lit area)
            ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true);
        }
        ctx.restore();
    }

    ctx.fillStyle = moonHovered ? 'rgba(245, 238, 210, 1)' : 'rgba(240, 232, 200, 0.95)';
    ctx.fill();
    ctx.restore();
}

// ===== LITTLE BOAT (drifts on the water, lights up in the beam) =====
const boat = { t: 0.15, dir: 1, x: 0, y: 0 };
const BOAT_MIN = 0.06, BOAT_MAX = 0.6;
let lastBoatT = performance.now();
function boatSize() { return isNarrow() ? 34 : 52; }

function drawBoat(time) {
    const now = performance.now();
    const dt = Math.min(now - lastBoatT, 100) / 1000;
    lastBoatT = now;
    boat.t += boat.dir * dt * 0.0055;
    if (boat.t > BOAT_MAX) { boat.t = BOAT_MAX; boat.dir = -1; }
    if (boat.t < BOAT_MIN) { boat.t = BOAT_MIN; boat.dir = 1; }
    const baseY = H() * HORIZON();
    const s = boatSize();
    const x = boat.t * W();
    const bob = Math.sin(time * 1.3) * 1.6;
    const y = baseY + 26 + bob;
    const tilt = Math.sin(time * 0.9) * 0.035;
    boat.x = x; boat.y = y - s * 0.5;

    // Is the beam on the boat?
    const topY = lhTopY() + 14;
    const beamAngle = Math.atan2(mouse.y - topY, mouse.x - lhX());
    const boatAngle = Math.atan2(y - s * 0.5 - topY, x - lhX());
    let diff = Math.abs(beamAngle - boatAngle);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    const lit = Math.max(0, 1 - diff / 0.2);
    const glow = lit;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(boat.dir, 1);

    // Reflection
    ctx.fillStyle = 'rgba(232, 200, 112, ' + (0.05 + glow * 0.12) + ')';
    ctx.fillRect(-s * 0.45, 3, s * 0.9, 1.2);

    // Hull
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 0.12);
    ctx.lineTo(s * 0.6, -s * 0.12);
    ctx.lineTo(s * 0.4, 0);
    ctx.lineTo(-s * 0.42, 0);
    ctx.closePath();
    ctx.fillStyle = '#0A0F16';
    ctx.fill();

    // Mast
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.12);
    ctx.lineTo(0, -s * 1.05);
    ctx.strokeStyle = '#0E141C';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Sails: dark silhouettes that warm up in the beam or on hover
    const sail = (a) => {
        const r = Math.round(26 + 190 * glow), g = Math.round(34 + 160 * glow), b = Math.round(48 + 80 * glow);
        return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    };
    ctx.beginPath();
    ctx.moveTo(1.5, -s * 1.0);
    ctx.lineTo(s * 0.5, -s * 0.2);
    ctx.lineTo(1.5, -s * 0.2);
    ctx.closePath();
    ctx.fillStyle = sail(0.95);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-1.5, -s * 0.85);
    ctx.lineTo(-s * 0.34, -s * 0.2);
    ctx.lineTo(-1.5, -s * 0.2);
    ctx.closePath();
    ctx.fillStyle = sail(0.8);
    ctx.fill();

    ctx.restore();

}

// ===== MAIN ANIMATION =====
function animate() {
    const time = performance.now() * 0.001;

    // Dark sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H() * HORIZON());
    const pal = getSkyPalette();
    // In daylight the dark-blue tagline words disappear into the sky: lighten them
    const hl = pal.day > 0.5 ? '#C9D6E8' : '';
    if (document.documentElement.style.getPropertyValue('--highlight') !== hl) {
        document.documentElement.style.setProperty('--highlight', hl);
    }
    skyGrad.addColorStop(0, pal.sky[0]);
    skyGrad.addColorStop(0.5, pal.sky[1]);
    skyGrad.addColorStop(1, pal.sky[2]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W(), H() * HORIZON());

    drawHorizonGlow(ctx, W(), H() * HORIZON());
    drawStars(time);
    drawShootingStars(ctx, W(), H() * (HORIZON() - 0.1), pal.stars);
    drawClouds(ctx, W(), H() * HORIZON(), pal.day, time);
    drawMoon();
    drawOcean(time);
    if (typeof drawSceneCode === 'function') drawSceneCode(time); else drawIsland();
    (typeof drawLighthouseCode === 'function' ? drawLighthouseCode : drawLighthouse)(time);
    if (typeof drawSceneCode !== 'function') drawBoat(time);
    drawBeam(time);

    // Position moon clickable hitbox
    const moonLink = document.getElementById('moon-link');
    if (moonLink) {
        moonLink.style.left = (W() * 0.82 - 25) + 'px';
        moonLink.style.top = (H() * 0.12 - 25) + 'px';
    }

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
