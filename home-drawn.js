// Homepage, drawn: the oil pastel lighthouse fills the screen (cover), picked by Austin time,
// and a canvas on top draws the beam that follows the cursor, glints where it hits the water,
// shooting stars, birds and fireflies. Needs sky-extras.js (austinHour, drawShootingStars).
(function () {
    const IMG_W = 1460, IMG_H = 950;           // the cropped drawings
    const LANTERN = [0.368, 0.356];            // lighthouse lamp, as fractions of the drawing
    const HORIZON = 0.606;
    const MOON = [0.87, 0.108];
    const TREES = [0.04, 0.17, 0.51];          // x from, x to, y of the tree line
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- the drawing, crossfaded between night, dusk and day ----
    const stage = document.createElement('div');
    stage.className = 'home-art';
    stage.setAttribute('aria-hidden', 'true');
    const layers = {};
    for (const t of ['night', 'dusk', 'day']) {
        const img = document.createElement('img');
        img.src = `art/home-${t}.jpg`;
        img.alt = '';
        img.draggable = false;
        stage.appendChild(img);
        layers[t] = img;
    }
    document.body.prepend(stage);

    function weights(h) {
        // night 21-5, dawn 5-7.5, day 8.5-16.5, dusk 16.5-20.5
        const ramp = (a, b) => Math.max(0, Math.min(1, (h - a) / (b - a)));
        let night = 0, dusk = 0, day = 0;
        if (h < 5 || h >= 21) night = 1;
        else if (h < 6.25) { night = 1 - ramp(5, 6.25); dusk = ramp(5, 6.25); }
        else if (h < 8.5) { dusk = 1 - ramp(6.25, 8.5); day = ramp(6.25, 8.5); }
        else if (h < 16.5) day = 1;
        else if (h < 18.5) { day = 1 - ramp(16.5, 18.5); dusk = ramp(16.5, 18.5); }
        else { dusk = 1 - ramp(18.5, 21); night = ramp(18.5, 21); }
        // she likes the sky to stay deep and darkish even by day: the bright day drawing only tints it
        return { night: night + day * 0.7, dusk, day: day * 0.3 };
    }
    let mood = weights(austinHour());
    function applyMood() {
        mood = weights(austinHour());
        // stack: night at the bottom, dusk and day fade in on top
        layers.night.style.opacity = 1;
        // layered so the result is exactly night*N + dusk*K + day*D
        layers.day.style.opacity = mood.day;
        layers.dusk.style.opacity = mood.day < 1 ? mood.dusk / (1 - mood.day) : 0;
        
    }
    applyMood();
    setInterval(applyMood, 60000);

    // where the drawing sits on screen (object-fit: cover, focused near the lighthouse on phones)
    let box = { x: 0, y: 0, s: 1 };
    function layout() {
        const vw = innerWidth, vh = innerHeight;
        const s = Math.max(vw / IMG_W, vh / IMG_H);
        const w = IMG_W * s, h = IMG_H * s;
        const focusX = vw < 768 ? 0.42 : 0.5;
        const x = Math.min(0, Math.max(vw - w, vw / 2 - w * focusX));
        const y = (vh - h) / 2;
        box = { x, y, s, w, h };
        Object.assign(stage.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
        cv.width = vw; cv.height = vh;
        const moon = document.getElementById('moon-link');
        if (moon) { moon.style.left = (x + MOON[0] * w - 25) + 'px'; moon.style.top = (y + MOON[1] * h - 25) + 'px'; }
    }
    const at = (fx, fy) => [box.x + fx * box.w, box.y + fy * box.h];

    // ---- canvas over the drawing ----
    const cv = document.getElementById('constellation-canvas');
    const ctx = cv.getContext('2d');
    addEventListener('resize', layout);
    layout();

    const mouse = { x: innerWidth * 0.72, y: innerHeight * 0.75 };
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

    const glints = Array.from({ length: 420 }, () => ({ x: Math.random(), y: Math.pow(Math.random(), 1.5), w: 4 + Math.random() * 10, p: Math.random() * 6, s: 0.8 + Math.random() * 1.6 }));
    const flies = Array.from({ length: 12 }, () => ({ fx: TREES[0] + Math.random() * (TREES[1] - TREES[0]), dy: 0.01 + Math.random() * 0.06, p: Math.random() * 6, s: 0.3 + Math.random() * 0.5, r: 6 + Math.random() * 12 }));
    const birds = [];
    let nextBird = 4;

    function frame(now) {
        const t = now / 1000;
        const W = cv.width, H = cv.height;
        ctx.clearRect(0, 0, W, H);
        const [lx, ly] = at(LANTERN[0], LANTERN[1]);
        const hz = at(0, HORIZON)[1];
        const lit = mood.night + mood.dusk * 0.8 + mood.day * 0.35; // beam is fainter in daylight

        // beam
        const ang = Math.atan2(mouse.y - ly, mouse.x - lx);
        const half = 0.17, len = Math.max(W, H) * 1.6;
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.6);
        g.addColorStop(0, `rgba(255, 226, 150, ${0.5 * lit})`);
        g.addColorStop(0.3, `rgba(255, 220, 140, ${0.16 * lit})`);
        g.addColorStop(1, 'rgba(255, 220, 140, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len, ang - half, ang + half); ctx.closePath();
        ctx.fillStyle = g; ctx.fill();
        const core = ctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.35);
        core.addColorStop(0, `rgba(255, 244, 210, ${0.35 * lit})`);
        core.addColorStop(1, 'rgba(255, 244, 210, 0)');
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len, ang - half * 0.4, ang + half * 0.4); ctx.closePath();
        ctx.fillStyle = core; ctx.fill();
        // the lantern itself
        const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 26 * box.s * 1.5);
        lg.addColorStop(0, `rgba(255, 235, 170, ${0.7 * lit})`);
        lg.addColorStop(1, 'rgba(255, 235, 170, 0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 40 * box.s * 1.5, 0, 7); ctx.fill();

        // glints where the beam lands on the sea
        const text = document.querySelector('.home-content')?.getBoundingClientRect();
        for (const p of glints) {
            const gy = hz + 4 + p.y * (H - hz - 4), gx = p.x * W;
            if (text && gx > text.left && gx < text.right && gy > text.top && gy < text.bottom) continue;
            let d = Math.abs(Math.atan2(gy - ly, gx - lx) - ang); if (d > Math.PI) d = 2 * Math.PI - d;
            const a = Math.max(0, 1 - d / half) * Math.pow(Math.max(0, Math.sin(t * p.s + p.p)), 2) * lit;
            if (a < 0.03) continue;
            const l = p.w * (0.6 + (gy - hz) / (H - hz));
            ctx.fillStyle = `rgba(255, 232, 170, ${a})`;
            ctx.fillRect(gx - l / 2, gy, l, 1.6);
        }
        ctx.restore();

        // shooting stars (from sky-extras.js), fewer by day
        if (!reduce && typeof drawShootingStars === 'function') drawShootingStars(ctx, W, hz * 0.8, mood.night + mood.dusk * 0.6);

        // fireflies by the trees at night
        if (mood.night > 0.2) {
            for (const f of flies) {
                const [bx, by] = at(f.fx, TREES[2] - f.dy);
                const x = bx + Math.sin(t * f.s + f.p) * f.r, y = by + Math.cos(t * f.s * 1.3 + f.p) * f.r * 0.6;
                const a = Math.pow(Math.max(0, Math.sin(t * 1.4 * f.s + f.p * 2)), 4) * mood.night;
                if (a < 0.03) continue;
                const fg = ctx.createRadialGradient(x, y, 0, x, y, 6);
                fg.addColorStop(0, `rgba(255, 230, 140, ${a})`); fg.addColorStop(1, 'rgba(255, 230, 140, 0)');
                ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
            }
        }

        // birds, mostly by day: drawn like little pen ticks
        if (!reduce) {
            const rate = 0.3 + mood.day * 0.7;
            if (t > nextBird) {
                if (Math.random() < rate) {
                    const dir = Math.random() < 0.5 ? 1 : -1, n = Math.random() < 0.4 ? 3 : 1;
                    for (let i = 0; i < n; i++) birds.push({ x: dir > 0 ? -40 - i * 26 : W + 40 + i * 26, y: hz * (0.25 + Math.random() * 0.4) + i * 10, vx: dir * (0.45 + Math.random() * 0.35), flap: Math.random() * 6, size: 5 + Math.random() * 3 });
                }
                nextBird = t + (7 + Math.random() * 9) / rate;
            }
            for (let i = birds.length - 1; i >= 0; i--) {
                const b = birds[i];
                b.x += b.vx; b.flap += 0.18;
                const y = b.y + Math.sin(b.flap * 0.25) * 4, wing = Math.sin(b.flap) * b.size * 0.55;
                ctx.strokeStyle = 'rgba(15, 18, 28, 0.8)';
                ctx.lineWidth = 1.5; ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(b.x - b.size, y - wing);
                ctx.quadraticCurveTo(b.x - b.size * 0.4, y - wing * 0.2 - 1, b.x, y);
                ctx.quadraticCurveTo(b.x + b.size * 0.4, y - wing * 0.2 - 1, b.x + b.size, y - wing);
                ctx.stroke();
                if (b.x < -80 || b.x > W + 80) birds.splice(i, 1);
            }
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
