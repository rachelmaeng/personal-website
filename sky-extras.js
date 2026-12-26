// Shared sky extras: shooting stars (all pages) and time-of-day sky (homepage).

// ===== TIME-OF-DAY SKY =====
// Keyframes by Austin hour: sky top / middle / horizon, how visible the stars are, ocean color.
const SKY_KEYS = [
    { h: 0,    sky: ['#0A0B0F', '#0F1B4A', '#1E3F9E'], stars: 1.0,  ocean: '#0C1228' },
    { h: 4.5,  sky: ['#0A0B0F', '#0F1B4A', '#1E3F9E'], stars: 1.0,  ocean: '#0C1228' },
    { h: 5.75, sky: ['#0C0F22', '#142A6A', '#3A4FA0'], stars: 0.8,  ocean: '#0E1534' },
    { h: 6.75, sky: ['#1A2546', '#45395E', '#B97E6A'], stars: 0.5,  ocean: '#1C2232' },
    { h: 8,    sky: ['#0E1A45', '#1A42AC', '#4577D2'], stars: 0.4,  ocean: '#122656' },
    { h: 12,   sky: ['#0F1C4A', '#1A42AC', '#4577D2'], stars: 0.35, ocean: '#132A5C' },
    { h: 16.5, sky: ['#101C48', '#1D44A8', '#5280CC'], stars: 0.35, ocean: '#142A58' },
    { h: 18,   sky: ['#202A4E', '#5E3F64', '#C98462'], stars: 0.4,  ocean: '#23263A' },
    { h: 19.25,sky: ['#0C0F22', '#142A6A', '#3A4FA0'], stars: 0.7,  ocean: '#0E1534' },
    { h: 20.5, sky: ['#0A0B0F', '#0F1B4A', '#1E3F9E'], stars: 1.0,  ocean: '#0C1228' },
    { h: 24,   sky: ['#0A0B0F', '#0F1B4A', '#1E3F9E'], stars: 1.0,  ocean: '#0C1228' },
];

// How much "daytime" there is, 0 at night to 1 at midday: drives clouds and water glints
function daynessFor(h) {
    if (h < 6 || h > 19.5) return 0;
    if (h < 8.5) return (h - 6) / 2.5;
    if (h > 17) return (19.5 - h) / 2.5;
    return 1;
}

function austinHour() {
    // ?hour=19 in the URL previews any time of day
    const forced = new URLSearchParams(location.search).get('hour');
    if (forced !== null && !isNaN(parseFloat(forced))) return parseFloat(forced) % 24;
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Chicago', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = (t) => parseInt(parts.find(p => p.type === t).value, 10);
    return get('hour') + get('minute') / 60;
}

function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}

let skyCache = { at: 0, value: null };
function getSkyPalette() {
    const now = performance.now();
    if (skyCache.value && now - skyCache.at < 30000) return skyCache.value;
    const h = austinHour();
    let i = 0;
    while (i < SKY_KEYS.length - 2 && SKY_KEYS[i + 1].h <= h) i++;
    const a = SKY_KEYS[i], b = SKY_KEYS[i + 1];
    const t = (h - a.h) / (b.h - a.h);
    const ease = t * t * (3 - 2 * t);
    skyCache = {
        at: now,
        value: {
            sky: a.sky.map((c, k) => mixHex(c, b.sky[k], ease)),
            stars: a.stars + (b.stars - a.stars) * ease,
            ocean: mixHex(a.ocean, b.ocean, ease),
            day: daynessFor(h),
        },
    };
    return skyCache.value;
}

// ===== CLOUDS AND WATER GLINTS (daytime life) =====
const clouds = Array.from({ length: 6 }, (_, i) => ({
    x: Math.random(),
    y: 0.1 + Math.random() * 0.6,
    scale: 0.6 + Math.random() * 0.9,
    speed: 0.000006 + Math.random() * 0.000008,
    puffs: Array.from({ length: 7 }, () => ({ dx: (Math.random() - 0.5) * 3.2, dy: (Math.random() - 0.5) * 0.18, r: 0.55 + Math.random() * 0.5 })),
}));
let lastCloudT = performance.now();

function drawClouds(ctx, w, horizonY, dayness, time) {
    if (!dayness) return;
    const now = performance.now();
    const dt = now - lastCloudT;
    lastCloudT = now;
    for (const c of clouds) {
        c.x += c.speed * dt;
        if (c.x > 1.25) { c.x = -0.25; c.y = 0.12 + Math.random() * 0.55; }
        const cx = c.x * w, cy = c.y * horizonY;
        const base = 60 * c.scale;
        for (const p of c.puffs) {
            const px = cx + p.dx * base, py = cy + p.dy * base, r = base * p.r;
            const g = ctx.createRadialGradient(px, py, 0, px, py, r);
            g.addColorStop(0, `rgba(200, 212, 232, ${0.055 * dayness})`);
            g.addColorStop(1, 'rgba(200, 212, 232, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.ellipse(px, py, r * 2.6, r * 0.38, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

const glints = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), phase: Math.random() * Math.PI * 2, speed: 1 + Math.random() * 2 }));
function drawWaterGlints(ctx, w, baseY, h, dayness, time) {
    if (!dayness) return;
    for (const g of glints) {
        const a = Math.max(0, Math.sin(time * g.speed + g.phase)) ** 6 * 0.55 * dayness;
        if (a < 0.02) continue;
        const gx = g.x * w, gy = baseY + 6 + g.y * (h - baseY - 10);
        ctx.fillStyle = `rgba(230, 236, 248, ${a})`;
        ctx.fillRect(gx - 3, gy, 6, 1);
    }
}

// ===== SHOOTING STARS =====
// Things a clicked shooting star can surface.
const WISHES = [
    { label: 'What English Can\'t Say', kind: 'writing', url: 'writing.html' },
    { label: 'The Extinction of the Preteen', kind: 'writing', url: 'writing.html' },
    { label: 'Get Back in the Kitchen (But Not That Kitchen)', kind: 'writing', url: 'writing.html' },
    { label: 'Inglourious Basterds', kind: 'a favorite film', url: 'https://www.imdb.com/title/tt0361748/' },
    { label: 'The Boy and the Heron', kind: 'a favorite film', url: 'https://www.imdb.com/title/tt6587046/' },
    { label: 'Gladiator', kind: 'recently watched', url: 'https://www.imdb.com/title/tt0172495/' },
    { label: 'Knockin\' on Heaven\'s Door', kind: 'on repeat', url: 'https://open.spotify.com/track/4JiEyzf0Md7KEFFGWDDdCr' },
    { label: 'Layla', kind: 'on repeat', url: 'https://open.spotify.com/track/2kkvB3RNRzwjFdGhaUA0tz' },
    { label: 'Under Pressure', kind: 'on repeat', url: 'https://open.spotify.com/track/2fuCquhmrzHpu5xcA1ci9x' },
    { label: 'GirlHud', kind: 'something I built', url: 'building.html' },
];

const shootingStars = [];
let nextShootAt = performance.now() + 3000 + Math.random() * 5000;
let shootMouse = { x: -1000, y: -1000 };
document.addEventListener('mousemove', (e) => { shootMouse.x = e.clientX; shootMouse.y = e.clientY; });

function spawnShootingStar(w, maxY) {
    const fromLeft = Math.random() < 0.5;
    const angle = (fromLeft ? 0.35 : Math.PI - 0.35) + (Math.random() - 0.5) * 0.25;
    shootingStars.push({
        x: fromLeft ? w * (0.05 + Math.random() * 0.45) : w * (0.5 + Math.random() * 0.45),
        y: maxY * (0.05 + Math.random() * 0.3),
        vx: Math.cos(angle),
        vy: Math.sin(angle),
        speed: 6 + Math.random() * 3,
        life: 0,
        maxLife: 70 + Math.random() * 30,
    });
}

// Call once per frame. maxY: how far down the sky goes (stars stop at the horizon).
// visibility: 0..1, so daytime skies get fewer, fainter shooting stars.
function drawShootingStars(ctx, w, maxY, visibility = 1) {
    const now = performance.now();
    if (now > nextShootAt) {
        if (visibility > 0.2) spawnShootingStar(w, maxY);
        nextShootAt = now + 6000 + Math.random() * 9000;
    }
    let hovering = false;
    for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.life++;
        s.x += s.vx * s.speed;
        s.y += s.vy * s.speed;
        const p = s.life / s.maxLife;
        const alpha = Math.sin(Math.min(p, 1) * Math.PI) * visibility;
        const tail = 140;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * tail, s.y - s.vy * tail);
        grad.addColorStop(0, `rgba(255, 245, 220, ${alpha})`);
        grad.addColorStop(1, 'rgba(255, 245, 220, 0)');
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * tail, s.y - s.vy * tail);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 235, ${alpha})`;
        ctx.fill();
        if (Math.hypot(shootMouse.x - s.x, shootMouse.y - s.y) < 60) hovering = true;
        if (s.life > s.maxLife) shootingStars.splice(i, 1);
    }
    document.body.classList.toggle('can-wish', hovering);
}

function showWish(x, y) {
    const wish = WISHES[Math.floor(Math.random() * WISHES.length)];
    let card = document.getElementById('wish-card');
    if (!card) {
        card = document.createElement('a');
        card.id = 'wish-card';
        document.body.appendChild(card);
    }
    card.href = wish.url;
    if (wish.url.startsWith('http')) card.target = '_blank'; else card.removeAttribute('target');
    card.innerHTML = `<span class="wish-kind">✦ you caught a star: ${wish.kind}</span><span class="wish-label">${wish.label}</span>`;
    card.style.left = Math.min(Math.max(x, 140), window.innerWidth - 140) + 'px';
    card.style.top = Math.max(y, 80) + 'px';
    card.classList.remove('show');
    void card.offsetWidth;
    card.classList.add('show');
    clearTimeout(showWish.t);
    showWish.t = setTimeout(() => card.classList.remove('show'), 5000);
}

document.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, .social-icon')) return;
    for (const s of shootingStars) {
        if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 60) {
            s.life = s.maxLife; // it's caught
            showWish(e.clientX, e.clientY);
            return;
        }
    }
});

(function injectWishStyles() {
    const css = `
    body.can-wish, body.can-wish * { cursor: pointer !important; }
    #wish-card {
        position: fixed; z-index: 50; transform: translate(-50%, -120%);
        display: flex; flex-direction: column; gap: 0.15rem; text-align: center;
        padding: 0.7rem 1.1rem; border-radius: 10px; text-decoration: none;
        background: rgba(16, 24, 40, 0.85); border: 1px solid rgba(232, 200, 112, 0.35);
        backdrop-filter: blur(6px); box-shadow: 0 8px 30px rgba(232, 200, 112, 0.15);
        opacity: 0; pointer-events: none; transition: opacity 0.4s ease, transform 0.4s ease;
    }
    #wish-card.show { opacity: 1; pointer-events: auto; transform: translate(-50%, -140%); }
    #wish-card .wish-kind { font-family: 'Inter', sans-serif; font-size: 0.7rem; letter-spacing: 0.04em; color: #E8C870; }
    #wish-card .wish-label { font-family: 'Inter', sans-serif; font-size: 0.95rem; color: #D4D8DC; }
    #wish-card:hover .wish-label { color: #fff; }
    `;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
})();

// Blue Crossing: a thin band of brighter blue right at the horizon, fading up into the dark
function drawHorizonGlow(ctx, w, hy, strength = 1) {
    const band = Math.max(60, hy * 0.18);
    const g = ctx.createLinearGradient(0, hy - band, 0, hy);
    g.addColorStop(0, 'rgba(69, 119, 210, 0)');
    g.addColorStop(0.7, `rgba(69, 119, 210, ${0.22 * strength})`);
    g.addColorStop(1, `rgba(215, 236, 244, ${0.28 * strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, hy - band, w, band);
}
