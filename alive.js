// Homepage life, drawn on a canvas over the scene (effects.js stays as it is):
// moonlight on the water, glints where the beam sweeps the sea, birds, fireflies by the trees,
// a faraway ship on the horizon now and then. Uses effects.js globals: W, H, HORIZON, lhX, lhTopY, mouse, isNarrow.
(function () {
    const base = document.getElementById('constellation-canvas');
    if (!base) return;
    const cv = document.createElement('canvas');
    cv.id = 'alive-canvas';
    cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '1', pointerEvents: 'none' });
    base.after(cv);
    // the same paper grain as the cabin, very faint
    const grain = document.createElement('div');
    grain.setAttribute('aria-hidden', 'true');
    Object.assign(grain.style, { position: 'fixed', inset: '0', zIndex: '2', pointerEvents: 'none', opacity: '0.06', mixBlendMode: 'overlay',
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" });
    document.body.appendChild(grain);
    const ctx = cv.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() { cv.width = innerWidth; cv.height = innerHeight; }
    addEventListener('resize', size); size();

    const pal = () => (typeof getSkyPalette === 'function' ? getSkyPalette() : { stars: 1, day: 0 });
    const rand = (a, b) => a + Math.random() * (b - a);

    // Water sparkles: fixed spots on the sea that catch the moon or the beam
    const glints = Array.from({ length: 520 }, () => ({ x: Math.random(), y: Math.pow(Math.random(), 1.6), w: rand(4, 14), p: Math.random() * 6, s: rand(0.8, 2.2) }));

    // Birds
    const birds = [];
    function spawnBird(t) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        const flock = Math.random() < 0.4 ? 3 : 1;
        for (let i = 0; i < flock; i++) {
            birds.push({ x: dir > 0 ? -40 - i * 26 : innerWidth + 40 + i * 26, y: innerHeight * rand(0.1, 0.4) + i * 10, vx: dir * rand(0.45, 0.8), flap: Math.random() * 6, size: rand(5, 8), born: t });
        }
    }
    let nextBird = 3;

    // Fireflies around the island trees
    const flies = Array.from({ length: 14 }, () => ({ fx: rand(0.04, 0.26), dy: rand(20, 90), p: Math.random() * 6, s: rand(0.3, 0.8), r: rand(6, 18) }));

    // A faraway ship
    let ship = null, nextShip = 20;

    function frame(now) {
        const t = now / 1000;
        const w = cv.width, h = cv.height;
        const hz = h * HORIZON();
        const sky = pal();
        const night = Math.max(0, Math.min(1, (sky.stars - 0.35) / 0.65));
        ctx.clearRect(0, 0, w, h);

        // --- Moonlight and beam on the water ---
        const mx = w * 0.82;
        const bx = lhX(), by = lhTopY() + 14;
        const ang = Math.atan2(mouse.y - by, mouse.x - bx);
        const box = document.querySelector('.home-content')?.getBoundingClientRect();
        for (const g of glints) {
            const gy = hz + 6 + g.y * (h - hz - 6);
            const gx = g.x * w;
            if (box && gx > box.left - 20 && gx < box.right + 20 && gy > box.top - 10 && gy < box.bottom + 10) continue;
            const twinkle = Math.pow(Math.max(0, Math.sin(t * g.s + g.p)), 2);
            // moon path: a column under the moon that widens toward you
            const spread = 20 + (gy - hz) * 0.45;
            const moonA = Math.max(0, 1 - Math.abs(gx - mx) / spread) * night * 0.9;
            // beam: inside the cone where it lands on the sea
            const a = Math.atan2(gy - by, gx - bx);
            let d = Math.abs(a - ang); if (d > Math.PI) d = 2 * Math.PI - d;
            const beamA = Math.max(0, 1 - d / 0.2) * 1.0;
            const alpha = (moonA + beamA) * twinkle;
            if (alpha < 0.02) continue;
            const len = g.w * (0.6 + (gy - hz) / (h - hz));
            ctx.fillStyle = beamA > moonA ? `rgba(255, 228, 160, ${alpha})` : `rgba(225, 232, 255, ${alpha})`;
            ctx.fillRect(gx - len / 2, gy, len, 1.5);
        }

        // --- Faraway ship crossing the horizon ---
        if (!reduce) {
            if (!ship && t > nextShip) ship = { x: w + 30, v: -rand(0.06, 0.12) };
            if (ship) {
                ship.x += ship.v;
                const sx = ship.x, sy = hz - 1;
                if (sx > w * 0.58 || isNarrow()) { // stay clear of the island
                    ctx.fillStyle = 'rgba(8, 12, 18, 0.85)';
                    ctx.fillRect(sx - 14, sy - 3, 28, 3);
                    ctx.fillRect(sx - 4, sy - 7, 9, 4);
                    const blink = 0.6 + 0.4 * Math.sin(t * 2);
                    ctx.fillStyle = `rgba(255, 215, 140, ${0.75 * blink})`;
                    ctx.fillRect(sx - 10, sy - 2, 1.5, 1.5);
                    ctx.fillRect(sx + 8, sy - 2, 1.5, 1.5);
                    ctx.fillStyle = `rgba(255, 120, 100, ${0.6 * blink})`;
                    ctx.fillRect(sx, sy - 9, 1.5, 1.5);
                }
                if (sx < w * 0.58 && !isNarrow()) { ship = null; nextShip = t + rand(60, 120); }
                else if (sx < -40) { ship = null; nextShip = t + rand(60, 120); }
            }
        }

        // --- Birds (mostly by day and at dusk) ---
        if (!reduce) {
            const birdRate = 0.25 + sky.day * 0.75;
            if (t > nextBird) { if (Math.random() < birdRate) spawnBird(t); nextBird = t + rand(7, 16) / birdRate; }
            for (let i = birds.length - 1; i >= 0; i--) {
                const b = birds[i];
                b.x += b.vx; b.flap += 0.18;
                const y = b.y + Math.sin(b.flap * 0.25) * 4;
                const wing = Math.sin(b.flap) * b.size * 0.55;
                ctx.strokeStyle = sky.day > 0.5 ? 'rgba(20, 30, 45, 0.7)' : 'rgba(200, 210, 230, 0.45)';
                ctx.lineWidth = 1.3;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(b.x - b.size, y - wing);
                ctx.quadraticCurveTo(b.x - b.size * 0.4, y - wing * 0.2 - 1, b.x, y);
                ctx.quadraticCurveTo(b.x + b.size * 0.4, y - wing * 0.2 - 1, b.x + b.size, y - wing);
                ctx.stroke();
                if (b.x < -80 || b.x > w + 80) birds.splice(i, 1);
            }
        }

        // --- Fireflies by the island trees, at night ---
        if (night > 0.2) {
            for (const f of flies) {
                const x = f.fx * w + Math.sin(t * f.s + f.p) * f.r;
                const y = hz - f.dy + Math.cos(t * f.s * 1.3 + f.p) * f.r * 0.6;
                const a = Math.pow(Math.max(0, Math.sin(t * 1.4 * f.s + f.p * 2)), 4) * night;
                if (a < 0.03) continue;
                const g = ctx.createRadialGradient(x, y, 0, x, y, 6);
                g.addColorStop(0, `rgba(255, 230, 140, ${a})`);
                g.addColorStop(1, 'rgba(255, 230, 140, 0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
            }
        }

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
