// Homepage: the oil pastel night drawing, alive. Drawn on one canvas each frame:
// the sea strokes ripple, stars twinkle, the moon breathes, smoke curls from the cottage,
// the boat bobs, and the lighthouse beam (a waxy crayon streak) follows the cursor.
// Needs sky-extras.js (drawShootingStars). Coordinates are pixels of art/pastel-night.jpg (1416 x 930).
(function () {
    const IW = 1416, IH = 930;
    const LANTERN = [600, 350];
    const HORIZON = 592;
    const MOON = [1280, 120, 80];
    const STARS = [[205, 45], [595, 95], [88, 190], [375, 198], [1000, 185], [895, 335], [1358, 325], [1140, 438]];
    const CHIMNEY = [462, 408];
    const BOAT = [180, 792, 165]; // hull bottom centre, width
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const cv = document.getElementById('constellation-canvas');
    const ctx = cv.getContext('2d');
    const img = new Image(); img.src = 'art/pastel-night.jpg';
    const boat = new Image(); boat.src = 'art/pastel-boat.png';
    const dpr = Math.min(devicePixelRatio || 1, 2);

    let s = 1, ox = 0, oy = 0, W = 0, H = 0;
    function layout() {
        W = innerWidth; H = innerHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        s = Math.max(W / IW, H / IH);
        const focus = W < 768 ? 0.4 : 0.5;
        ox = Math.min(0, Math.max(W - IW * s, W / 2 - IW * s * focus));
        oy = (H - IH * s) / 2;
        const moon = document.getElementById('moon-link');
        if (moon) { moon.style.left = (ox + MOON[0] * s - 25) + 'px'; moon.style.top = (oy + MOON[1] * s - 25) + 'px'; }
        makeTexture();
    }
    const X = (x) => ox + x * s, Y = (y) => oy + y * s;

    // waxy crayon texture for the beam
    let beamTex, beamCv = document.createElement('canvas'), bctx = beamCv.getContext('2d');
    function makeTexture() {
        beamCv.width = W; beamCv.height = H;
        const t = document.createElement('canvas'); t.width = t.height = 220;
        const c = t.getContext('2d');
        for (let i = 0; i < 900; i++) {
            const x = Math.random() * 220, y = Math.random() * 220, l = 6 + Math.random() * 16;
            c.strokeStyle = `rgba(255, ${215 + Math.random() * 30}, ${110 + Math.random() * 60}, ${0.35 + Math.random() * 0.6})`;
            c.lineWidth = 1 + Math.random() * 2.2;
            c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - l * 0.35); c.stroke();
        }
        beamTex = bctx.createPattern(t, 'repeat');
    }
    addEventListener('resize', layout);
    layout();

    const mouse = { x: W * 0.72, y: H * 0.78 };
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

    // smoke puffs, each a little cluster of crayon dots
    const puffs = [];
    let nextPuff = 0;
    function newPuff(t) {
        puffs.push({ born: t, dots: Array.from({ length: 22 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, 0.6 + Math.random() * 0.8]), drift: 0.6 + Math.random() * 0.6 });
    }

    function frame(now) {
        const t = now / 1000;
        if (!img.complete || !img.naturalWidth) return requestAnimationFrame(frame);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // sky and island, still
        const hz = HORIZON + 6;
        ctx.drawImage(img, 0, 0, IW, hz, X(0), Y(0), IW * s, hz * s);
        // sea: each band of strokes slides a little, more toward the front
        const band = 3;
        for (let y = hz; y < IH; y += band) {
            const depth = (y - hz) / (IH - hz);
            const amp = reduce ? 0 : (1.5 + depth * 7);
            const dx = Math.sin(y * 0.045 - t * 1.1) * amp + Math.sin(y * 0.013 + t * 0.6) * amp * 0.6;
            ctx.drawImage(img, 0, y, IW, band + 1, X(0) + dx * s - 10, Y(y), IW * s + 20, (band + 1) * s);
        }

        // moon breathing
        const mg = 0.5 + 0.5 * Math.sin(t * 0.7);
        const moonG = ctx.createRadialGradient(X(MOON[0]), Y(MOON[1]), MOON[2] * s * 0.6, X(MOON[0]), Y(MOON[1]), MOON[2] * s * (1.6 + mg * 0.3));
        moonG.addColorStop(0, `rgba(255, 236, 150, ${0.18 + mg * 0.1})`);
        moonG.addColorStop(1, 'rgba(255, 236, 150, 0)');
        ctx.fillStyle = moonG; ctx.beginPath(); ctx.arc(X(MOON[0]), Y(MOON[1]), MOON[2] * s * 2, 0, 7); ctx.fill();

        // stars: each one pulses and turns a touch
        STARS.forEach(([sx, sy], i) => {
            const p = reduce ? 0 : Math.sin(t * (1.2 + i * 0.23) + i * 1.7);
            const k = 1 + p * 0.18, r = 34;
            ctx.save();
            ctx.translate(X(sx), Y(sy)); ctx.rotate(p * 0.12); ctx.scale(k, k);
            ctx.globalAlpha = 0.85 + p * 0.15;
            ctx.drawImage(img, sx - r, sy - r, r * 2, r * 2, -r * s, -r * s, r * 2 * s, r * 2 * s);
            ctx.restore();
        });

        // smoke from the cottage chimney
        if (!reduce) {
            if (t > nextPuff) { newPuff(t); nextPuff = t + 0.9 + Math.random() * 0.6; }
            for (let i = puffs.length - 1; i >= 0; i--) {
                const p = puffs[i], age = t - p.born, life = 6;
                if (age > life) { puffs.splice(i, 1); continue; }
                const k = age / life;
                const cx = X(CHIMNEY[0] + Math.sin(age * 0.9) * 6 + age * 7 * p.drift), cy = Y(CHIMNEY[1] - age * 16);
                const rad = (4 + k * 16) * s;
                ctx.fillStyle = `rgba(232, 228, 215, ${(1 - k) * 0.55})`;
                for (const [dx, dy, z] of p.dots) {
                    ctx.beginPath(); ctx.arc(cx + dx * rad, cy + dy * rad * 0.7, z * 1.6 * s * (1 + k), 0, 7); ctx.fill();
                }
            }
        }

        // boat bobbing on its wave
        if (boat.complete && boat.naturalWidth) {
            const bw = BOAT[2] * s, bh = bw * boat.naturalHeight / boat.naturalWidth;
            const bob = reduce ? 0 : Math.sin(t * 1.3) * 3 * s, tilt = reduce ? 0 : Math.sin(t * 1.3 + 0.8) * 0.05;
            const bx = X(BOAT[0] + (reduce ? 0 : Math.sin(t * 0.15) * 10)), by = Y(BOAT[1]) + bob;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt);
            ctx.drawImage(boat, -bw / 2, -bh, bw, bh);
            ctx.restore();
            // its wobbling reflection, two little crayon dashes
            ctx.fillStyle = 'rgba(240, 230, 210, 0.35)';
            for (let k = 0; k < 3; k++) ctx.fillRect(bx - bw * 0.3 + Math.sin(t * 2 + k) * 4 * s, by + (6 + k * 7) * s, bw * (0.5 - k * 0.12), 2.2 * s);
        }

        // shooting stars (catchable, from sky-extras.js)
        if (!reduce && typeof drawShootingStars === 'function') drawShootingStars(ctx, W, Y(HORIZON) * 0.8, 1);

        // the beam: a waxy yellow crayon streak toward the cursor
        const lx = X(LANTERN[0]), ly = Y(LANTERN[1]);
        const ang = Math.atan2(mouse.y - ly, mouse.x - lx), half = 0.13, len = Math.max(W, H) * 1.5;
        bctx.setTransform(1, 0, 0, 1, 0, 0);
        bctx.clearRect(0, 0, W, H);
        bctx.globalCompositeOperation = 'source-over';
        const cone = () => { bctx.beginPath(); bctx.moveTo(lx, ly); bctx.arc(lx, ly, len, ang - half, ang + half); bctx.closePath(); };
        bctx.fillStyle = 'rgba(255, 226, 135, 0.42)'; cone(); bctx.fill();
        bctx.fillStyle = beamTex;
        bctx.save(); bctx.translate(Math.sin(t * 0.3) * 3, 0);
        for (let k = 0; k < 2; k++) { cone(); bctx.fill(); }
        bctx.restore();
        bctx.globalCompositeOperation = 'destination-in';
        const fall = bctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.55);
        fall.addColorStop(0, 'rgba(0,0,0,1)'); fall.addColorStop(0.4, 'rgba(0,0,0,0.7)'); fall.addColorStop(1, 'rgba(0,0,0,0)');
        bctx.fillStyle = fall; bctx.fillRect(0, 0, W, H);
        ctx.drawImage(beamCv, 0, 0, W, H);
        // lantern glow, flickering
        const fl = 0.85 + Math.sin(t * 9) * 0.05 + Math.sin(t * 23) * 0.04;
        const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 46 * s * fl);
        lg.addColorStop(0, 'rgba(255, 232, 140, 0.75)'); lg.addColorStop(1, 'rgba(255, 232, 140, 0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 46 * s, 0, 7); ctx.fill();

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
