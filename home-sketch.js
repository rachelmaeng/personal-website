// Homepage as an ink sketch on paper: island with round trees, cottage, lighthouse, a little sailboat,
// pen-line sea and asterisk stars. The only color is the beam: a yellow watercolor wash that follows the cursor.
(function () {
    const cv = document.getElementById('constellation-canvas');
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = Sketch;
    let W, H, paperCv, inkCv, hz, LH;
    const narrow = () => W < 768;

    function layout() {
        W = innerWidth; H = innerHeight;
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        hz = H * (narrow() ? 0.58 : 0.7);
        const lx = W * (narrow() ? 0.42 : 0.4);
        LH = { x: lx, base: hz - 26, top: H * (narrow() ? 0.24 : 0.3) };
        paperCv = S.paper(W * dpr, H * dpr);
        inkCv = document.createElement('canvas'); inkCv.width = W * dpr; inkCv.height = H * dpr;
        drawStatic(inkCv.getContext('2d'));
        const m = document.getElementById('moon-link');
        if (m) { m.style.left = (W * 0.82 - 25) + 'px'; m.style.top = (H * 0.13 - 25) + 'px'; }
    }

    function drawStatic(c) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        S.seed(3);
        // moon: a crescent in two strokes
        const mx = W * 0.82, my = H * 0.13, mr = 20;
        c.save(); c.strokeStyle = S.INK; c.lineWidth = 1.4;
        c.beginPath(); c.arc(mx, my, mr, -1.9, 1.9, true); c.stroke();
        c.beginPath(); c.arc(mx - 9, my, mr * 0.88, -1.55, 1.55, true); c.globalAlpha = 0.9; c.stroke();
        c.restore();

        // island: a long low rock with a jagged edge, hatched shadow
        const left = -10, right = W * (narrow() ? 0.72 : 0.6);
        const prof = [];
        S.seed(5);
        for (let i = 0; i <= 40; i++) {
            const t = i / 40, x = left + (right - left) * t;
            const hump = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 48 + Math.sin(t * 9) * 5 + S.j(3);
            prof.push([x, hz - Math.max(0, hump) * (t > 0.85 ? (1 - t) / 0.15 : 1)]);
        }
        S.poly(c, prof, { w: 1.4, jit: 0.8 });
        S.line(c, left, hz, right + 30, hz, { w: 1.2, jit: 1 });
        // rocks along the waterline
        for (let x = 20; x < right; x += 38 + S.j(10)) {
            S.poly(c, [[x, hz], [x + 8, hz - 10 - S.j(4)], [x + 20, hz - 6], [x + 28, hz]], { w: 1, jit: 0.8, passes: 1 });
        }
        S.hatch(c, () => { c.beginPath(); c.moveTo(prof[0][0], prof[0][1]); prof.forEach(([x, y]) => c.lineTo(x, y + 14)); c.lineTo(right, hz); c.lineTo(left, hz); c.closePath(); }, -0.9, 6, { bounds: [0, hz - 80, W, 90], alpha: 0.35 });

        const groundAt = (x) => { const i = Math.max(0, Math.min(40, Math.round((x - left) / (right - left) * 40))); return prof[i][1]; };
        // round trees on the left end
        S.seed(9);
        for (const [fx, r] of [[0.06, 13], [0.1, 16], [0.15, 12], [0.2, 15], [0.245, 11]]) {
            const tx = W * fx * (narrow() ? 1.1 : 1), gy = groundAt(tx);
            S.line(c, tx, gy, tx + S.j(1), gy - r * 1.3, { w: 1.3 });
            S.circle(c, tx, gy - r * 1.9, r, { ry: r * 0.95 });
            S.circle(c, tx - r * 0.45, gy - r * 1.6, r * 0.55, { passes: 1, alpha: 0.6, w: 0.9 });
        }
        // cottage
        const cx = LH.x - W * 0.075, cg = groundAt(cx), cw = 46, ch = 26;
        S.rect(c, cx - cw / 2, cg - ch, cw, ch, { w: 1.3 });
        S.poly(c, [[cx - cw / 2 - 6, cg - ch], [cx - 6, cg - ch - 22], [cx + cw / 2 + 6, cg - ch]], { w: 1.4 });
        S.rect(c, cx + 8, cg - ch - 26, 7, 12, { w: 1.1 });
        S.rect(c, cx - 14, cg - 17, 9, 9, { w: 1 });
        S.rect(c, cx + 4, cg - 14, 8, 14, { w: 1 });
        S.hatch(c, () => { c.beginPath(); c.moveTo(cx - cw / 2 - 6, cg - ch); c.lineTo(cx - 6, cg - ch - 22); c.lineTo(cx + cw / 2 + 6, cg - ch); c.closePath(); }, 0.7, 4, { bounds: [cx - 40, cg - 60, 80, 40], alpha: 0.45 });

        // lighthouse
        const { x, base, top } = LH, bw = 46, tw = 30;
        const g0 = groundAt(x);
        S.poly(c, [[x - bw / 2, g0], [x - tw / 2, top + 30], [x + tw / 2, top + 30], [x + bw / 2, g0]], { w: 1.5 });
        for (let k = 1; k <= 3; k++) { // stripes
            const t1 = k / 4 - 0.04, t2 = t1 + 0.1;
            const yy = (t) => g0 + (top + 30 - g0) * t, ww = (t) => bw / 2 + (tw / 2 - bw / 2) * t;
            S.hatch(c, () => { c.beginPath(); c.moveTo(x - ww(t1), yy(t1)); c.lineTo(x + ww(t1), yy(t1)); c.lineTo(x + ww(t2), yy(t2)); c.lineTo(x - ww(t2), yy(t2)); c.closePath(); }, -0.5, 2.6, { bounds: [x - 30, yy(t2) - 6, 60, 50], alpha: 0.75 });
        }
        S.rect(c, x - 6, g0 - 24, 12, 24, { w: 1.1 });
        // gallery, lantern room, cap
        S.line(c, x - 24, top + 30, x + 24, top + 30, { w: 1.5 });
        S.line(c, x - 24, top + 22, x + 24, top + 22, { w: 1.1 });
        for (let k = -21; k <= 21; k += 7) S.line(c, x + k, top + 22, x + k, top + 30, { w: 0.8, passes: 1 });
        S.rect(c, x - 13, top - 4, 26, 26, { w: 1.4 });
        S.line(c, x - 4, top - 4, x - 4, top + 22, { w: 0.8, passes: 1 });
        S.line(c, x + 5, top - 4, x + 5, top + 22, { w: 0.8, passes: 1 });
        S.poly(c, [[x - 18, top - 4], [x, top - 24], [x + 18, top - 4]], { w: 1.5 });
        S.line(c, x, top - 24, x, top - 33, { w: 1.2 });
        S.rect(c, x - 5, top + 60, 10, 14, { w: 1 });
        S.rect(c, x - 6, top + 150, 12, 15, { w: 1 });

        // sailboat on the left
        const bx = W * (narrow() ? 0.12 : 0.13), by = hz + (H - hz) * 0.28;
        S.poly(c, [[bx - 34, by], [bx + 38, by], [bx + 26, by + 12], [bx - 24, by + 12]], { w: 1.4, closed: true });
        S.line(c, bx, by, bx, by - 70, { w: 1.4 });
        S.poly(c, [[bx + 3, by - 66], [bx + 3, by - 6], [bx + 34, by - 6]], { w: 1.2, closed: true });
        S.poly(c, [[bx - 3, by - 58], [bx - 3, by - 6], [bx - 26, by - 6]], { w: 1.2, closed: true });
        S.hatch(c, () => { c.beginPath(); c.moveTo(bx - 34, by); c.lineTo(bx + 38, by); c.lineTo(bx + 26, by + 12); c.lineTo(bx - 24, by + 12); c.closePath(); }, -0.6, 3, { bounds: [bx - 40, by - 2, 80, 16], alpha: 0.7 });
        S.poly(c, [[bx, by - 70], [bx + 10, by - 66], [bx, by - 62]], { w: 1, passes: 1 });
        // birds
        for (const [fx, fy, s] of [[0.56, 0.16, 7], [0.6, 0.13, 5], [0.27, 0.2, 6]]) {
            const px = W * fx, py = H * fy;
            c.strokeStyle = S.INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(px - s, py - s * 0.3); c.quadraticCurveTo(px - s * 0.4, py - s * 0.7, px, py); c.quadraticCurveTo(px + s * 0.4, py - s * 0.7, px + s, py - s * 0.3); c.stroke();
        }
    }

    const stars = [];
    function makeStars() {
        stars.length = 0; S.seed(21);
        for (let i = 0; i < (narrow() ? 22 : 38); i++) {
            const x = 20 + Math.abs(S.j(1)) * (W - 40), y = 20 + Math.abs(S.j(1)) * (hz * 0.72);
            if (Math.hypot(x - LH.x, y - LH.top) < 70 || Math.hypot(x - W * 0.82, y - H * 0.13) < 50) continue;
            stars.push({ x, y, r: 2.5 + Math.abs(S.j(1)) * 4.5, rot: Math.abs(S.j(3)), dot: Math.abs(S.j(1)) < 0.35, p: Math.abs(S.j(6)) });
        }
    }

    const mouse = { x: 0, y: 0 };
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    addEventListener('resize', () => { layout(); makeStars(); });
    layout(); makeStars();
    mouse.x = W * 0.72; mouse.y = H * 0.82;

    const shoot = document.createElement('canvas'), sctx = shoot.getContext('2d');
    let boilSeed = 0, lastBoil = 0;

    function frame(now) {
        const t = now / 1000;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(paperCv, 0, 0);
        ctx.drawImage(inkCv, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // the line "boils" a few times a second, like a hand-drawn animation
        if (!reduce && now - lastBoil > 160) { boilSeed++; lastBoil = now; }
        // stars
        S.seed(100 + boilSeed % 3);
        for (const s of stars) {
            const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(t * 1.3 + s.p);
            if (s.dot) { ctx.fillStyle = S.INK; ctx.globalAlpha = 0.5 + 0.4 * tw; ctx.beginPath(); ctx.arc(s.x, s.y, 1.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
            else S.star(ctx, s.x, s.y, s.r * (0.85 + 0.25 * tw), { rot: s.rot, alpha: 0.55 + 0.45 * tw });
        }
        // sea: short pen strokes that drift and boil
        S.seed(200 + boilSeed % 4);
        const box = document.querySelector('.home-content')?.getBoundingClientRect();
        for (let row = 0; row < 11; row++) {
            const d = row / 10, y = hz + 8 + Math.pow(d, 1.25) * (H - hz - 14);
            const gap = 120 - d * 40, len = 12 + d * 30, drift = reduce ? 0 : (t * (6 + d * 10)) % gap;
            for (let x = -gap + drift + (row % 2) * gap / 2; x < W; x += gap) {
                if (Math.abs(S.j(1)) < 0.4) continue;
                if (box && x + len > box.left - 10 && x < box.right + 10 && y > box.top - 6 && y < box.bottom + 6) continue;
                const wob = Math.sin(x * 0.02 + t * 0.8 + row) * (1 + d * 2);
                S.line(ctx, x, y + wob, x + len, y + wob + S.j(1), { w: 0.9 + d * 0.5, jit: 0.6, passes: 1, alpha: 0.35 + d * 0.3, bow: 0.4 });
            }
        }
        // reflection of the lighthouse: broken vertical dashes
        S.seed(300 + boilSeed % 3);
        for (let k = 0; k < 7; k++) S.line(ctx, LH.x - 8 + S.j(6), hz + 10 + k * 13, LH.x + 8 + S.j(6), hz + 10 + k * 13, { w: 1, passes: 1, alpha: 0.5 - k * 0.05 });
        // chimney smoke: a loose ink curl
        if (!reduce) {
            const sx = LH.x - W * 0.075 + 11, sy = (inkCv && hz) - 80;
            ctx.strokeStyle = S.INK; ctx.lineWidth = 1; ctx.globalAlpha = 0.6; ctx.beginPath();
            for (let q = 0; q <= 1; q += 0.04) { const x = sx + Math.sin(q * 8 - t * 1.4) * (3 + q * 7) + q * 16, y = sy - q * 50; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke(); ctx.globalAlpha = 1;
        }
        // shooting stars from sky-extras, inked
        if (!reduce && typeof drawShootingStars === 'function') {
            if (shoot.width !== W || shoot.height !== H) { shoot.width = W; shoot.height = H; }
            sctx.clearRect(0, 0, W, H); drawShootingStars(sctx, W, hz * 0.7, 1);
            ctx.save(); ctx.filter = 'brightness(0.12)'; ctx.drawImage(shoot, 0, 0, W, H); ctx.restore();
        }

        // the beam: a yellow watercolor wash from the lantern toward the cursor
        const lx = LH.x, ly = LH.top + 9;
        const ang = Math.atan2(mouse.y - ly, mouse.x - lx), half = 0.15, len = Math.hypot(W, H) * 1.1;
        S.wash(ctx, (w, k) => {
            const sp = half * (1 + (k - 2) * 0.05);
            w.setTransform(dpr, 0, 0, dpr, 0, 0);
            w.moveTo(lx + Math.cos(ang) * 4, ly + Math.sin(ang) * 4);
            const steps = 24;
            for (let i = 1; i <= steps; i++) { const r = (i / steps) * len, e = 1 + Sketch.ragged(i / steps, k) * 0.06; w.lineTo(lx + Math.cos(ang - sp * e) * r, ly + Math.sin(ang - sp * e) * r); }
            for (let i = steps; i >= 1; i--) { const r = (i / steps) * len, e = 1 + Sketch.ragged(i / steps, k + 3) * 0.06; w.lineTo(lx + Math.cos(ang + sp * e) * r, ly + Math.sin(ang + sp * e) * r); }
            w.closePath();
        }, { alpha: 0.65, from: [lx, ly], to: [lx + Math.cos(ang) * len * 0.75, ly + Math.sin(ang) * len * 0.75], dpr });
        // a little wash bloom on the lantern itself
        S.wash(ctx, (w, k) => { w.setTransform(dpr, 0, 0, dpr, 0, 0); w.arc(lx, ly, 18 + k * 1.5, 0, 7); }, { alpha: 0.7 });

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
