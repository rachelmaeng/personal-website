// Hand-drawn ink on sketch paper, in code. Lines wobble a little and are drawn twice, slightly off,
// like a pen going over a line; jitter is seeded so drawings hold still unless asked to "boil".
const Sketch = (() => {
    const INK = '#24221F';
    function rng(seed) {
        let a = seed >>> 0;
        return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    let R = rng(1);
    const seed = (s) => { R = rng(s); };
    const j = (n) => (R() - 0.5) * 2 * n;

    function line(ctx, x1, y1, x2, y2, o = {}) {
        const w = o.w ?? 1.3, jit = o.jit ?? 1.2, passes = o.passes ?? 2;
        ctx.strokeStyle = o.color ?? INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const len = Math.hypot(x2 - x1, y2 - y1);
        const bow = Math.min(len * 0.015, 3) * (o.bow ?? 1);
        for (let p = 0; p < passes; p++) {
            ctx.lineWidth = w * (p ? 0.7 : 1);
            ctx.globalAlpha = (o.alpha ?? 1) * (p ? 0.55 : 0.95);
            const ax = x1 + j(jit), ay = y1 + j(jit), bx = x2 + j(jit), by = y2 + j(jit);
            const mx = (ax + bx) / 2 + j(bow), my = (ay + by) / 2 + j(bow);
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }
    function poly(ctx, pts, o = {}) {
        for (let i = 0; i < pts.length - (o.closed ? 0 : 1); i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            line(ctx, a[0], a[1], b[0], b[1], o);
        }
    }
    function rect(ctx, x, y, w, h, o = {}) { poly(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { ...o, closed: true }); }
    function circle(ctx, cx, cy, r, o = {}) {
        ctx.strokeStyle = o.color ?? INK; ctx.lineCap = 'round';
        for (let p = 0; p < (o.passes ?? 2); p++) {
            ctx.lineWidth = (o.w ?? 1.3) * (p ? 0.7 : 1);
            ctx.globalAlpha = (o.alpha ?? 1) * (p ? 0.5 : 0.95);
            const start = R() * 6.28, over = 0.25 + R() * 0.25, rx = r * (1 + j(0.03)), ry = (o.ry ?? r) * (1 + j(0.03));
            ctx.beginPath();
            for (let a = 0; a <= 6.28 + over; a += 0.12) {
                const wob = 1 + Math.sin(a * 3 + start) * 0.012;
                const x = cx + Math.cos(a + start) * rx * wob, y = cy + Math.sin(a + start) * ry * wob;
                a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }
    // parallel hatching inside a clip path
    function hatch(ctx, clip, angle, gap, o = {}) {
        ctx.save(); clip(); ctx.clip();
        const b = o.bounds ?? [0, 0, ctx.canvas.width, ctx.canvas.height];
        const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, L = Math.hypot(b[2], b[3]);
        const ca = Math.cos(angle), sa = Math.sin(angle);
        for (let d = -L / 2; d < L / 2; d += gap) {
            const px = cx - sa * d, py = cy + ca * d;
            line(ctx, px - ca * L / 2, py - sa * L / 2, px + ca * L / 2, py + sa * L / 2, { w: o.w ?? 0.8, jit: 1.5, passes: 1, alpha: o.alpha ?? 0.6, color: o.color });
        }
        ctx.restore();
    }
    function star(ctx, x, y, r, o = {}) { // a quick hand asterisk
        const n = o.points ?? 6, rot = o.rot ?? R();
        for (let i = 0; i < n / 2; i++) {
            const a = rot + (i / n) * Math.PI * 2;
            line(ctx, x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, { w: o.w ?? 1.2, jit: r * 0.12, passes: 1, alpha: o.alpha });
        }
    }
    // cream sketch paper with speckles and fibers, cached
    function paper(w, h) {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const p = c.getContext('2d');
        p.fillStyle = '#F2EBDD'; p.fillRect(0, 0, w, h);
        const g = p.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
        g.addColorStop(0, 'rgba(255,252,244,0.5)'); g.addColorStop(1, 'rgba(180,160,120,0.18)');
        p.fillStyle = g; p.fillRect(0, 0, w, h);
        const r = rng(7);
        for (let i = 0; i < (w * h) / 900; i++) { p.fillStyle = `rgba(90,75,50,${r() * 0.18})`; p.fillRect(r() * w, r() * h, r() * 1.6 + 0.4, r() * 1.6 + 0.4); }
        for (let i = 0; i < (w * h) / 9000; i++) { const x = r() * w, y = r() * h, a = r() * 6.28, l = 3 + r() * 10; p.strokeStyle = `rgba(120,100,70,${0.06 + r() * 0.08})`; p.lineWidth = 0.6; p.beginPath(); p.moveTo(x, y); p.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); p.stroke(); }
        return c;
    }
    // watercolor wash: several soft, ragged fills in multiply, darker pooled edge, granulation
    const washCv = document.createElement('canvas'), wctx = washCv.getContext('2d');
    function wash(ctx, shapeAt, o = {}) {
        const W = ctx.canvas.width, H = ctx.canvas.height;
        if (washCv.width !== W || washCv.height !== H) { washCv.width = W; washCv.height = H; }
        wctx.setTransform(1, 0, 0, 1, 0, 0);
        wctx.clearRect(0, 0, W, H);
        const col = o.color ?? [242, 196, 70];
        if (o.clip) { wctx.save(); wctx.beginPath(); o.clip(wctx); wctx.clip(); }
        for (let k = 0; k < 5; k++) {
            const a = (o.alpha ?? 0.5) / 4;
            if (o.radial) {
                const d = o.dpr ?? 1, [rx, ry, rr] = o.radial;
                const g = wctx.createRadialGradient(rx * d, ry * d, 0, rx * d, ry * d, rr * d);
                g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`); g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
                wctx.fillStyle = g;
            } else if (o.from) {
                const g = wctx.createLinearGradient(o.from[0] * (o.dpr ?? 1), o.from[1] * (o.dpr ?? 1), o.to[0] * (o.dpr ?? 1), o.to[1] * (o.dpr ?? 1));
                g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`); g.addColorStop(0.55, `rgba(${col[0]},${col[1]},${col[2]},${a * 0.55})`); g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
                wctx.fillStyle = g;
            } else wctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a})`;
            wctx.beginPath(); shapeAt(wctx, k); wctx.fill();
        }
        wctx.strokeStyle = `rgba(${col[0] - 40},${col[1] - 60},${col[2] - 40},${(o.alpha ?? 0.5) * 0.35})`;
        if (!o.from && !o.radial) { wctx.lineWidth = 2.2; wctx.beginPath(); shapeAt(wctx, 0); wctx.stroke(); }
        if (o.clip) wctx.restore();
        // granulation and paper showing through
        wctx.globalCompositeOperation = 'destination-out';
        wctx.drawImage(grainTex(), 0, 0, W, H);
        wctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(washCv, 0, 0); ctx.restore();
    }
    let grain = null;
    function grainTex() {
        if (grain) return grain;
        grain = document.createElement('canvas'); grain.width = 512; grain.height = 512;
        const g = grain.getContext('2d'), r = rng(11);
        for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.22})`; g.beginPath(); g.arc(r() * 512, r() * 512, r() * 1.1, 0, 7); g.fill(); }
        return grain;
    }
    // a ragged edge offset for a wash at position t along an edge, stable per shape
    const edgeNoise = Array.from({ length: 64 }, (_, i) => Math.sin(i * 12.9898) * 43758.5453 % 1);
    const ragged = (t, k) => (edgeNoise[(Math.floor(t * 40) + k * 7) & 63] - 0.0) * 1;
    return { INK, rng, seed, j, line, poly, rect, circle, hatch, star, paper, wash, ragged };
})();
