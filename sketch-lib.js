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

    // a loose pen stroke: overshoots its ends, wanders a little, sometimes lifts off mid-way,
    // and a second lighter pass only covers part of it
    function stroke(ctx, pts, w, alpha) {
        ctx.lineWidth = w; ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
        const e = pts[pts.length - 1]; ctx.lineTo(e[0], e[1]); ctx.stroke();
    }
    function line(ctx, x1, y1, x2, y2, o = {}) {
        const w = (o.w ?? 1.1) * 0.85, jit = o.jit ?? 1.2;
        ctx.strokeStyle = o.color ?? INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux;
        const over = o.over ?? Math.min(7, len * 0.06);
        const a0 = -Math.abs(j(over)), a1 = len + Math.abs(j(over));
        // where the pen lifts
        const cuts = [];
        if (o.breaks !== false && len > 70) { const n = len > 220 ? 2 : 1; for (let c = 0; c < n; c++) if (R() < 0.6) cuts.push(len * (0.2 + R() * 0.6)); }
        cuts.sort((a, b) => a - b);
        const pieces = []; let s = a0;
        for (const c of cuts) { pieces.push([s, c - 1.5 - R() * 3]); s = c + 1.5 + R() * 3; }
        pieces.push([s, a1]);
        const bow = j(Math.min(len * 0.02, 4)) * (o.bow ?? 1);
        const passes = o.passes ?? 2;
        for (let p = 0; p < passes; p++) {
            for (const [ps, pe] of pieces) {
                let from = ps, to = pe;
                if (p > 0) { const span = pe - ps; from = ps + span * R() * 0.4; to = from + span * (0.3 + R() * 0.5); }
                const n = Math.max(2, Math.round((to - from) / 14));
                const pts = []; let drift = j(jit * 0.6);
                for (let i = 0; i <= n; i++) {
                    const t = from + (to - from) * (i / n), u = t / len;
                    drift += j(jit * 0.35); drift *= 0.85;
                    const off = drift + bow * Math.sin(Math.PI * Math.max(0, Math.min(1, u))) + (p ? 0.8 : 0);
                    pts.push([x1 + ux * t + nx * off, y1 + uy * t + ny * off]);
                }
                stroke(ctx, pts, w * (p ? 0.7 : 1), (o.alpha ?? 1) * (p ? 0.5 : 0.92));
            }
        }
        ctx.globalAlpha = 1;
    }
    // a free path through points (for rocks, waves, hills), drawn loosely
    function path(ctx, pts, o = {}) {
        ctx.strokeStyle = o.color ?? INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let p = 0; p < (o.passes ?? 1); p++) {
            const q = pts.map(([x, y]) => [x + j(o.jit ?? 1), y + j(o.jit ?? 1)]);
            stroke(ctx, q, (o.w ?? 1.1) * 0.85 * (p ? 0.7 : 1), (o.alpha ?? 1) * (p ? 0.5 : 0.92));
        }
        ctx.globalAlpha = 1;
    }
    // squiggly water: short back-and-forth strokes, like reflections scribbled with a pen
    function squiggle(ctx, x, y, w, rows, o = {}) {
        ctx.strokeStyle = o.color ?? INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.lineWidth = (o.w ?? 1) * 0.85; ctx.globalAlpha = o.alpha ?? 0.85;
        ctx.beginPath();
        let cx = x, cy = y;
        ctx.moveTo(cx, cy);
        for (let r = 0; r < rows; r++) {
            const ww = w * (1 - r / (rows + 1)) * (0.7 + R() * 0.5), dir = r % 2 ? -1 : 1;
            const nx = cx + dir * ww, ny = cy + (o.step ?? 4) + j(1);
            ctx.bezierCurveTo(cx + dir * ww * 0.3, cy - 2 + j(1), cx + dir * ww * 0.7, cy + 2 + j(1), nx, ny);
            cx = nx; cy = ny;
        }
        ctx.stroke(); ctx.globalAlpha = 1;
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
            const start = R() * 6.28, over = 0.35 + R() * 0.5, rx = r * (1 + j(0.03)), ry = (o.ry ?? r) * (1 + j(0.03));
            ctx.beginPath();
            for (let a = 0; a <= 6.28 + over; a += 0.12) {
                const wob = 1 + Math.sin(a * 3 + start) * 0.03 + a * 0.006;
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
            line(ctx, px - ca * L / 2, py - sa * L / 2, px + ca * L / 2, py + sa * L / 2, { w: o.w ?? 0.8, jit: 1.5, passes: 1, alpha: (o.alpha ?? 0.6) * (0.6 + R() * 0.4), color: o.color, breaks: true, over: 0 });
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
    return { INK, rng, seed, j, R: () => R(), line, path, squiggle, poly, rect, circle, hatch, star, paper, wash, ragged };
})();
