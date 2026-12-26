// Inner pages on sketch paper: a pen-line horizon with a tiny lighthouse and its watercolor glow,
// a few asterisk stars. Text sits on the paper in ink.
(function () {
    const cv = document.getElementById('constellation-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = Sketch;
    let W, H, paperCv, inkCv, hz, lx;
    function layout() {
        W = innerWidth; H = innerHeight;
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        hz = H * 0.88; lx = W * (W < 700 ? 0.86 : 0.9);
        paperCv = S.paper(W * dpr, H * dpr);
        if (document.body.dataset.color !== 'off') {
            // soft watercolor: a pale sunset sky fading out under the text, blue sea at the bottom
            const p = paperCv.getContext('2d'); p.save(); p.setTransform(dpr, 0, 0, dpr, 0, 0);
            p.globalCompositeOperation = 'multiply'; p.filter = 'blur(10px)';
            const sky = p.createLinearGradient(0, 0, 0, hz);
            sky.addColorStop(0, 'rgba(170, 195, 228, 0.35)'); sky.addColorStop(0.45, 'rgba(240, 200, 205, 0.18)'); sky.addColorStop(0.85, 'rgba(250, 210, 160, 0.32)'); sky.addColorStop(1, 'rgba(250, 205, 150, 0.4)');
            p.fillStyle = sky; p.fillRect(-40, -40, W + 80, hz + 42);
            const sea = p.createLinearGradient(0, hz, 0, H);
            sea.addColorStop(0, 'rgba(160, 200, 222, 0.5)'); sea.addColorStop(1, 'rgba(110, 170, 198, 0.6)');
            p.fillStyle = sea; p.fillRect(-40, hz + 1, W + 80, H - hz + 40);
            p.restore();
        }
        inkCv = document.createElement('canvas'); inkCv.width = W * dpr; inkCv.height = H * dpr;
        const c = inkCv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        S.seed(41);
        S.line(c, -10, hz, W + 10, hz, { w: 1, jit: 1, alpha: 0.7 });
        // tiny lighthouse on a rock
        S.poly(c, [[lx - 22, hz], [lx - 12, hz - 7], [lx + 4, hz - 9], [lx + 18, hz - 4], [lx + 26, hz]], { w: 1, passes: 1 });
        S.poly(c, [[lx - 5, hz - 8], [lx - 3, hz - 40], [lx + 3, hz - 40], [lx + 5, hz - 8]], { w: 1.1 });
        S.rect(c, lx - 4, hz - 48, 8, 8, { w: 1, passes: 1 });
        S.poly(c, [[lx - 6, hz - 48], [lx, hz - 55], [lx + 6, hz - 48]], { w: 1, passes: 1 });
        // stars
        S.seed(43);
        stars = [];
        for (let i = 0; i < 16; i++) stars.push({ x: Math.abs(S.j(1)) * W, y: 30 + Math.abs(S.j(1)) * H * 0.6, r: 2 + Math.abs(S.j(1)) * 3, rot: Math.abs(S.j(3)), p: Math.abs(S.j(6)) });
    }
    let stars = [];
    addEventListener('resize', layout);
    layout();
    let boil = 0, last = 0;
    function frame(now) {
        const t = now / 1000;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(paperCv, 0, 0); ctx.drawImage(inkCv, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!reduce && now - last > 180) { boil++; last = now; }
        S.seed(50 + boil % 3);
        for (const s of stars) { const tw = reduce ? 1 : 0.5 + 0.5 * Math.sin(t * 1.2 + s.p); S.star(ctx, s.x, s.y, s.r, { rot: s.rot, alpha: 0.18 + 0.25 * tw, w: 1 }); }
        S.seed(60 + boil % 4);
        for (let row = 0; row < 4; row++) {
            const y = hz + 10 + row * ((H - hz) / 4), gap = 110 - row * 15, drift = reduce ? 0 : (t * (5 + row * 3)) % gap;
            for (let x = -gap + drift + (row % 2) * gap / 2; x < W; x += gap) S.line(ctx, x, y, x + 16 + row * 8, y, { w: 0.9, passes: 1, alpha: 0.3 + row * 0.08, jit: 0.6 });
        }
        const turn = reduce ? 0.6 : Math.pow(Math.max(0, Math.cos(t * 0.7)), 4);
        S.wash(ctx, (w, k) => { w.setTransform(dpr, 0, 0, dpr, 0, 0); w.arc(lx, hz - 44, 7 + turn * 10 + k, 0, 7); }, { alpha: 0.5 + turn * 0.3 });
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
