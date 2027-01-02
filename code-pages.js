// About, Projects and Writing: the homepage's sea at Austin time, drawn in characters, seen from a different spot on each.
// about: open water, a sailboat drifting by. projects: a harbor dock with a lantern and moored boats.
// writing: a big moon and its path on the water. The lighthouse stands on every horizon and its beam follows your cursor.
// Needs sky-extras.js, then code-kit.js.
(function () {
    const cv = document.getElementById('constellation-canvas'), ctx = cv.getContext('2d'), P = CodeKit.pen(ctx);
    const { clamp, mix, noise, glyph, rgb, reduce } = CodeKit;
    const glow = document.createElement('canvas'), scratch = document.createElement('canvas'), sctx = scratch.getContext('2d');
    scratch.width = scratch.height = 4;
    const PAGE = /building/.test(location.pathname) ? 'projects' : /writing/.test(location.pathname) ? 'writing' : 'about';
    const NIGHT = ['#0A0B0F', '#0F1B4A', '#1E3F9E'];
    let W = 0, H = 0, dpr = 1, narrow = false, HZ = 0, colL = 0, colR = 0;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    let flare = 0, steered = false;

    function layout() {
        dpr = Math.min(devicePixelRatio || 1, 2); W = document.documentElement.clientWidth; H = innerHeight; narrow = W < 1000;
        HZ = H * (narrow ? 0.86 : 0.78);
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        const half = Math.min(W, 704) / 2 - 32; colL = W / 2 - half; colR = W / 2 + half;
        if (!mouse.x) { mouse.x = mouse.sx = W * 0.5; mouse.y = mouse.sy = H * 0.97; }
    }
    addEventListener('resize', layout);
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') steered = true; mouse.x = e.clientX; mouse.y = e.clientY; });

    // characters thin out gradually toward the text column, with no edge anywhere, so the words stay easy to read
    function calm(x) {
        if (narrow) return 0.4;
        const d = Math.abs(x - W / 2) / (colR - W / 2), u = clamp((d - 0.55) / 1.15, 0, 1);
        return mix(0.24, 1, u * u * (3 - 2 * u));
    }

    // on small screens words pass over the scene: it stays faint while you read and comes up once they've scrolled by
    const words = document.querySelector('.content-page');
    let show = 1;
    function clearing() {
        if (!narrow) return 1;
        const end = words.getBoundingClientRect().bottom - parseFloat(getComputedStyle(words).paddingBottom), top = HZ - 120;
        return mix(0.13, 1, clamp((top + 70 - end) / 90, 0, 1));
    }

    const towerX = () => narrow ? W * 0.86 : mix(colR, W, 0.56);
    const towerS = () => narrow ? 0.3 : clamp((W - colR) / 620, 0.4, 0.62) * (PAGE === 'about' ? 1.1 : 0.72);
    const TALL = 300;
    const rockTop = (x) => { // the rock the lighthouse stands on
        const s = towerS(), d = (x - towerX()) / (150 * s);
        if (Math.abs(d) >= 1.2) return 0;
        const u = (d + 1.2) / 2.4;
        return (Math.sin(u * Math.PI) * 40 + 5 * Math.sin(u * 19) * Math.sin(u * Math.PI)) * s;
    };

    function drawSky(pal, t) {
        const g = ctx.createLinearGradient(0, 0, 0, HZ);
        [0, 0.55, 1].forEach((stop, i) => { const c = rgb(pal.sky[i]), n = rgb(NIGHT[i]), k = 0.7 * pal.day; g.addColorStop(stop, `rgb(${c.map((v, j) => Math.round(mix(v, n[j], k)))})`); });
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 1);
        drawHorizonGlow(ctx, W, HZ, 1 - 0.5 * pal.day);
        CodeKit.stars(P, W, HZ, pal.stars, t, calm);
        if (narrow) ctx.globalAlpha = clamp(1 - scrollY / 90, 0.12, 1); // phones: the moon dims once words scroll up over it
        if (PAGE === 'writing' && !narrow) CodeKit.moon(P, colL * 0.5, H * 0.27, clamp(colL * 0.17, 34, 72), t, 8.2);
        else CodeKit.moon(P, narrow ? W * 0.86 : Math.max(W * 0.82, colR + 60), H * 0.12, narrow ? 16 : 28, t);
        ctx.globalAlpha = 1;
        // shooting stars, as character trails you can still catch
        drawShootingStars(sctx, W, HZ * 0.7, reduce ? 0 : pal.stars);
        P.font(10);
        for (const s of shootingStars) {
            const a = Math.sin(clamp(s.life / s.maxLife, 0, 1) * Math.PI) * pal.stars;
            for (let k = 0; k < 14; k++) { const x = s.x - s.vx * k * 9; P.put(k === 0 ? '*' : k < 4 ? '+' : k < 8 ? '-' : '.', x, s.y - s.vy * k * 9, 255, 246, 220, a * (1 - k / 14) * Math.max(0.5, calm(x))); }
        }
    }

    function drawSea(pal, t, lit) {
        const base = rgb(pal.ocean), g = ctx.createLinearGradient(0, HZ, 0, H);
        g.addColorStop(0, `rgb(${base.map((v) => v + 8)})`); g.addColorStop(1, `rgb(${base.map((v) => Math.max(0, v - 6))})`);
        ctx.fillStyle = g; ctx.fillRect(0, HZ, W, H - HZ);
        const moonX = PAGE === 'writing' && !narrow ? colL * 0.5 : null;
        CodeKit.sea(P, { W, HZ, H, t, rows: narrow ? 11 : 20, moonX, moonVis: pal.stars, beam: lit, calm });
        // low fog along the horizon
        P.font(8);
        for (let y = HZ - 32; y < HZ + 24; y += 7) for (let x = 0; x < W; x += 8) {
            const n = noise(x * 0.012 - t * 0.06, y * 0.05 + t * 0.02);
            if (n > 0.62) P.put(n > 0.78 ? ':' : '.', x, y, 200, 212, 235, (n - 0.62) * 0.9 * (1 - Math.abs(y - HZ) / 38) * calm(x));
        }
    }

    function drawRock(t) {
        const x0 = towerX(), s = towerS(), cw = narrow ? 4 : 5, chh = narrow ? 5 : 6.5;
        P.font(narrow ? 6 : 7.6);
        for (let x = x0 - 180 * s; x < x0 + 180 * s; x += cw) {
            const top = rockTop(x); if (top < 2) continue;
            const facing = clamp(0.45 - (rockTop(x + 4) - rockTop(x - 4)) / 8 * 1.2, 0.05, 1);
            for (let y = HZ - top; y < HZ + 2; y += chh) {
                const d = (y - (HZ - top)) / Math.max(12, top), lv = d < 0.16 ? 0.6 + facing * 0.4 : clamp(0.5 * facing + 0.3 - d * 0.18, 0.18, 0.7);
                P.put(glyph(lv, x | 0, y | 0, t), x, y, 150, 175, 220, 0.4 + lv * 0.6);
            }
        }
    }

    // a sailboat in characters. hull rests at y; face is 1 (bow right) to -1 (bow left)
    function drawBoat(x, y, s, t, face, lit) {
        const dir = face >= 0 ? 1 : -1, wide = Math.max(0.2, Math.abs(face)), L = 50 * s * wide, mh = 58 * s, b = lit(x, y - 20), cs = Math.max(0.8, Math.min(1, s));
        const c = [mix(185, 255, b), mix(203, 220, b), mix(240, 140, b)];
        const fill = (pts, lv) => {
            const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), cw = 5 * cs, chh = 6.3 * cs;
            for (let yy = Math.min(...ys) + chh / 2; yy < Math.max(...ys); yy += chh) for (let xx = Math.min(...xs) + cw / 2; xx < Math.max(...xs); xx += cw)
                if (CodeKit.inPoly(pts, xx, yy)) P.put(glyph(lv, Math.round((xx - x) / cw), Math.round((yy - y) / chh), t), xx, yy, c[0], c[1], c[2], 0.4 + lv * 0.55);
        };
        P.font(7.5 * cs);
        fill([[x - L / 2, y - 12 * s], [x + L / 2 + 4 * s * dir * wide, y - 12 * s], [x + L / 2 - 9 * s * wide, y + 5], [x - L / 2 + 9 * s * wide, y + 5]], 0.55);
        for (let yy = y - 14 * s; yy > y - 9 * s - mh; yy -= 6 * cs) P.put('|', x, yy, 200, 215, 245, 0.85);
        fill([[x + 3 * dir, y - 5 * s - mh], [x + 3 * dir, y - 16 * s], [x + (3 + 32 * s * wide) * dir, y - 16 * s]], 0.8);
        for (let k = 0; k < 3; k++) P.put('~-~'.slice(0, 3 - k), x + Math.sin(t * 2 + k) * 3, y + 10 + k * 7, 170, 190, 230, 0.4 - k * 0.1);
    }

    // about: one boat sails the open water on the left, turning at each end
    const sail = { at: 0.55, dir: 1, head: 0 };
    function drawOpenWater(t, lit) {
        if (!reduce) {
            if (sail.head) { sail.head += 0.03; if (sail.head >= Math.PI) { sail.head = 0; sail.dir *= -1; } }
            else { sail.at += sail.dir * 0.00035; if (sail.at > 0.8 || sail.at < 0.18) { sail.at = clamp(sail.at, 0.18, 0.8); sail.head = 0.01; } }
        }
        const reach = narrow ? W * 0.5 : colL;
        drawBoat(reach * sail.at, HZ + (narrow ? 12 : 26) + Math.sin(t * 1.3) * 1.6, narrow ? 0.65 : 1.15, t, Math.cos(sail.head) * sail.dir, lit);
    }

    // projects: a dock running out from the left, a lantern on its post, two boats tied up behind it
    function drawDock(t, lit) {
        const x1 = narrow ? W * 0.44 : colL * 0.94, y = HZ + (narrow ? 8 : 30), s = narrow ? 0.6 : 1;
        [[0.6, 1.25, 1], [0.86, 0.95, -1]].forEach(([u, k, f], i) => drawBoat(x1 * u, y - 10 * s + Math.sin(t * 1.1 + i * 1.7) * 1.8, k * s, t, f, lit));
        // planks, seen at a low angle
        for (let r = 0; r < 3; r++) {
            P.font((7.5 + r) * (narrow ? 0.8 : 1)); const cw = (5 + r * 0.6) * (narrow ? 0.8 : 1);
            for (let x = 0, i = 0; x < x1 + r * 3; x += cw, i++) {
                const gap = i % 7 === 0, lamp = Math.max(0, 1 - Math.abs(x - x1 * 0.3) / (120 * s)), lv = (r === 0 ? 0.75 : 0.5) + lamp * 0.3, b = Math.max(lamp * 0.75, lit(x, y));
                P.put(gap ? '|' : r === 2 ? '#' : '=', x, y + r * 6 * s, mix(150, 255, b), mix(165, 215, b), mix(205, 140, b), lv * (gap ? 0.5 : 0.95));
            }
        }
        // pilings down into the water, each with a broken reflection
        P.font(narrow ? 6.5 : 8);
        for (const u of [0.04, 0.3, 0.64, 0.985]) {
            const px = x1 * u, bot = y + (narrow ? 20 : 74);
            for (let yy = y - 12 * s; yy < bot; yy += 6.5 * s) for (let c = -1; c <= 1; c++) {
                const lv = clamp(0.5 + c * 0.25, 0, 1);
                P.put(yy < y - 6 * s ? '=' : glyph(lv, px + c, yy | 0, t), px + c * 4.6 * s, yy, 150, 165, 205, 0.45 + lv * 0.5);
            }
            if (!narrow) for (let k = 0; k < 4; k++) P.put(k % 2 ? '~' : '-', px + Math.sin(t * 1.8 + k + u * 9) * 3, bot + 3 + k * 7 * s, 150, 175, 220, 0.42 - k * 0.09);
        }
        // the lantern
        const lx = x1 * 0.3, ly = y - 78 * s, fl = reduce ? 1 : 0.88 + Math.sin(t * 7) * 0.06 + Math.sin(t * 17) * 0.05;
        for (let yy = y - 14 * s; yy > ly + 8 * s; yy -= 6 * s) P.put('|', lx, yy, 175, 190, 225, 0.9);
        P.font(narrow ? 7 : 10);
        P.put('/^\\', lx, ly - 12 * s, 190, 205, 240, 0.95); P.put('[ ]', lx, ly, 190, 205, 240, 0.95); P.put('@', lx, ly, 255, 222, 140, fl); P.put('"""', lx, ly + 10 * s, 190, 205, 240, 0.8);
        P.glowAt(lx, ly, 92 * s * fl, '255,206,120', 0.42);
        if (!narrow) for (let k = 0; k < 7; k++) P.put('~-~-~'.slice(0, 5 - (k >> 1)), lx + 22 * s + Math.sin(t * 1.6 + k) * 3, y + (26 + k * 8) * s, 255, 214, 130, (0.5 - k * 0.06) * fl);
    }

    layout();
    CodeKit.loop((t) => {
        if (!steered && !reduce) { mouse.x = W * 0.1; mouse.y = H * (0.5 - 0.46 * Math.cos(t * 0.32)); } // until a cursor steers it, the beam sweeps slowly by itself
        mouse.sx += (mouse.x - mouse.sx) * 0.2; mouse.sy += (mouse.y - mouse.sy) * 0.2; flare *= 0.93;
        const pal = getSkyPalette(), lx = towerX(), s = towerS(), baseY = HZ - rockTop(lx) + 3;
        const ly = baseY - CodeKit.LAMP_UP(s, TALL), ang = Math.atan2(mouse.sy - ly, mouse.sx - lx);
        CodeKit.light = { x: lx, y: ly, ang };
        const lit = (x, y) => CodeKit.inBeam(lx, ly, x, y, ang, 0.15);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); P.reset();
        drawSky(pal, t);
        drawSea(pal, t, lit);
        show += (clearing() - show) * 0.2; ctx.globalAlpha = show;
        drawRock(t);
        P.font(narrow ? 5.2 : 7);
        CodeKit.lighthouse(P, { lx, baseY, s, tall: TALL, t, ang, flare, small: narrow ? 0.62 : PAGE === 'about' ? 0.86 : 0.76, yaw: (reduce ? 0 : Math.sin(t * 0.12) * 0.25) + (mouse.sx / W - 0.5) * 1.1 });
        if (PAGE === 'about') drawOpenWater(t, lit);
        if (PAGE === 'projects') drawDock(t, lit);
        ctx.globalAlpha = Math.max(show, 0.5); // the beam stays in view on phones, since it lights the words
        CodeKit.beam(P, { lx, ly, ang, len: Math.max(W, H) * 0.95, strength: narrow ? 0.5 : 0.62 });
        ctx.globalAlpha = 1;
        CodeKit.bloom(cv, ctx, glow);
    });
    // click the lantern and it flares, as on the homepage
    addEventListener('click', (e) => { const lx = towerX(), ly = HZ - rockTop(lx) + 3 - CodeKit.LAMP_UP(towerS(), TALL); if (Math.hypot(e.clientX - lx, e.clientY - ly) < 32) flare = 1; });
})();
