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

    let ROCKS = [], BOATS = [], BOAT_IMG = [], G = {}, colorCv = null, LINE = null;
    const COLOR = true;
    const LEAVES = [];
    function layout() {
        W = innerWidth; H = innerHeight;
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        const n = narrow();
        hz = H * (n ? 0.6 : 0.66);
        const lx = W * (n ? 0.4 : 0.3);
        const tall = H * (n ? 0.26 : 0.33);
        LH = { x: lx, base: hz - H * 0.12, top: hz - H * 0.12 - tall };
        paperCv = S.paper(W * dpr, H * dpr);
        inkCv = document.createElement('canvas'); inkCv.width = W * dpr; inkCv.height = H * dpr;
        drawStatic(inkCv.getContext('2d'));
        colorCv = document.createElement('canvas'); colorCv.width = W * dpr; colorCv.height = H * dpr;
        drawColor(colorCv.getContext('2d'));
        const m = document.getElementById('moon-link');
        if (m) { m.style.left = (W * 0.84 - 25) + 'px'; m.style.top = (H * 0.12 - 25) + 'px'; }
    }

    // a boulder: an irregular hump sitting on a base line, drawn as an open contour with a crease or two
    function boulder(c, x, base, w, h, seed) {
        S.seed(seed);
        const pts = [];
        const n = 9;
        for (let i = 0; i <= n; i++) {
            const t = i / n, a = Math.PI * (1 - t);
            const r = 1 + S.j(0.18);
            pts.push([x + Math.cos(a) * w / 2 * r, base - Math.max(0, Math.sin(a)) * h * r]);
        }
        S.path(c, pts, { w: 1.2, jit: 0.8, passes: 2 });
        // creases
        for (let k = 0; k < 2; k++) {
            const sx = x + S.j(w * 0.25), sy = base - h * (0.5 + S.j(0.2));
            S.path(c, [[sx, sy], [sx + S.j(8) + w * 0.08, sy + h * 0.25], [sx + S.j(6) + w * 0.12, base - 2]], { w: 0.8, jit: 0.6, alpha: 0.7 });
        }
        return pts;
    }

    function drawStatic(c) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = narrow();
        // moon and a few doodled stars come from the frame loop; here: moon
        S.seed(3);
        const mx = W * 0.84, my = H * 0.12, mr = 18;
        S.path(c, Array.from({ length: 14 }, (_, i) => { const a = -1.9 + (i / 13) * 3.8; return [mx + Math.cos(a + Math.PI) * mr, my + Math.sin(a + Math.PI) * mr]; }), { w: 1.3, passes: 2 });
        S.path(c, Array.from({ length: 12 }, (_, i) => { const a = -1.5 + (i / 11) * 3; return [mx - 7 + Math.cos(a + Math.PI) * mr * 0.85, my + Math.sin(a + Math.PI) * mr * 0.9]; }), { w: 1, alpha: 0.8 });

        // a cloud outline, like the reference
        const cx0 = W * (n ? 0.62 : 0.6), cy0 = H * 0.16;
        S.seed(4);
        S.path(c, [[cx0 - 70, cy0 + 12], [cx0 - 50, cy0 + 2], [cx0 - 40, cy0 - 14], [cx0 - 18, cy0 - 20], [cx0 - 2, cy0 - 10], [cx0 + 14, cy0 - 24], [cx0 + 40, cy0 - 18], [cx0 + 50, cy0 - 2], [cx0 + 74, cy0 + 4], [cx0 + 90, cy0 + 12]], { w: 1.1, passes: 1 });
        S.line(c, cx0 - 40, cy0 + 16, cx0 + 60, cy0 + 16, { w: 0.9, passes: 1, alpha: 0.7 });
        S.line(c, cx0 + 66, cy0 + 16, cx0 + 92, cy0 + 16, { w: 0.9, passes: 1, alpha: 0.7 });

        // birds: little ticks
        S.seed(6);
        for (const [fx, fy, s] of [[0.5, 0.25, 9], [0.56, 0.29, 7], [0.47, 0.31, 6]]) {
            const px = W * fx, py = H * fy;
            S.path(c, [[px - s, py - s * 0.2], [px - s * 0.45, py - s * 0.55], [px, py]], { w: 1.2 });
            S.path(c, [[px, py], [px + s * 0.4, py - s * 0.6], [px + s, py - s * 0.35]], { w: 1.2 });
        }

        // distant hills along the horizon on the right
        S.seed(8);
        const hx0 = W * (n ? 0.62 : 0.52), hx1 = W * 0.97;
        const hills = [];
        for (let i = 0; i <= 16; i++) { const t = i / 16, x = hx0 + (hx1 - hx0) * t; hills.push([x, hz - (Math.sin(t * Math.PI) * 34 + Math.sin(t * 9) * 6 + S.j(2)) * (t < 0.1 ? t / 0.1 : 1)]); }
        S.path(c, hills, { w: 0.9, alpha: 0.75 });
        S.line(c, W * (n ? 0.55 : 0.46), hz, W * 0.98, hz, { w: 0.9, alpha: 0.8 });

        // the rocks the lighthouse stands on
        const lx = LH.x, base = LH.base;
        const left = lx - W * (n ? 0.3 : 0.22), right = lx + W * (n ? 0.18 : 0.14);
        S.seed(10);
        // the grassy top ledge
        const ledge = [];
        for (let i = 0; i <= 14; i++) { const t = i / 14, x = left + 30 + (right - left - 60) * t; ledge.push([x, base + S.j(3) + Math.sin(t * 7) * 2]); }
        S.path(c, ledge, { w: 1.2, passes: 2 });
        for (let i = 0; i < 26; i++) { const x = left + 40 + S.R() * (right - left - 80), y = base + S.j(2); S.line(c, x, y, x + S.j(3), y - 4 - S.R() * 6, { w: 0.7, passes: 1, alpha: 0.7, over: 0, breaks: false }); }
        // the cliff under the ledge: an outline down to the water, cracks, and boulders at its foot
        S.seed(12);
        const drop = hz - base;
        const leftEdge = [[left + 30, base], [left + 14, base + drop * 0.2], [left + 4, base + drop * 0.42], [left - 12, base + drop * 0.62], [left - 20, base + drop * 0.8], [left - 34, hz]];
        const rightEdge = [[right - 30, base], [right - 18, base + drop * 0.18], [right + 6, base + drop * 0.3], [right + 14, base + drop * 0.55], [right + 40, base + drop * 0.7], [right + 70, base + drop * 0.82], [right + 96, hz]];
        S.path(c, leftEdge, { w: 1.3, passes: 2, jit: 1 });
        S.path(c, rightEdge, { w: 1.3, passes: 2, jit: 1 });
        // the face is a jumble of rocks: rounded humps of different sizes stacked up the slope
        const inside = (x, y) => {
            const t = (y - base) / drop;
            const lx0 = (left + 30) + ((left - 30) - (left + 30)) * t, rx0 = (right - 30) + ((right + 96) - (right - 30)) * t;
            return x > lx0 + 6 && x < rx0 - 6;
        };
        c.save(); c.beginPath();
        [...rightEdge].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
        [...leftEdge].reverse().forEach(([x, y]) => c.lineTo(x, y));
        c.closePath(); c.clip();
        S.seed(14);
        for (let row = 0; row < 2; row++) {
            const y = base + drop * (0.5 + row * 0.42);
            for (let x = left + 20 + (row % 2) * 70; x < right + 100; x += 120 + S.R() * 90) {
                if (!inside(x, y) || S.R() < 0.3) continue;
                const w = 90 + S.R() * 80, hh = drop * (0.22 + S.R() * 0.16);
                const pts = [];
                for (let i = 0; i <= 7; i++) { const a2 = Math.PI * (1.05 - i / 7 * 1.1); pts.push([x + Math.cos(a2) * w / 2 * (1 + S.j(0.15)), y - Math.sin(a2) * hh * (1 + S.j(0.2))]); }
                S.path(c, pts, { w: 0.9, alpha: 0.75, jit: 0.7 });
                S.path(c, [[x + S.j(10), y - hh * 0.8], [x + 6 + S.j(6), y - hh * 0.45], [x + 14 + S.j(6), y - hh * 0.05]], { w: 0.7, alpha: 0.55 });
                if (S.R() < 0.6) S.path(c, [[x - w * 0.3, y - hh * 0.5], [x - w * 0.15, y - hh * 0.35]], { w: 0.7, alpha: 0.5 });
            }
        }
        c.restore();
        // shadow: loose diagonal strokes on the right of the cliff
        for (let i = 0; i < 70; i++) {
            const t = S.R(), x = right - 60 + t * 140, y = base + drop * (0.2 + S.R() * 0.78);
            if (y < base + (x - right + 30) * 0.9) continue;
            S.line(c, x, y, x + 6, y + 8, { w: 0.6, passes: 1, alpha: 0.5, over: 0, breaks: false });
        }
        const rocks = [[left - 10, hz, 70, 26], [left + 70, hz, 60, 18], [right + 40, hz, 80, 28], [right + 120, hz + 2, 44, 14], [lx - 20, hz, 90, 22]];
        ROCKS = rocks;
        rocks.forEach(([x, bb, w, hh], i) => boulder(c, x, bb, w, hh, 20 + i));
        S.line(c, left - 50, hz, right + 150, hz, { w: 1, alpha: 0.9 });
        // a few small stones in the water
        S.seed(31);
        for (const [x, y, w] of [[right + 95, hz + 22, 22], [left + 40, hz + 30, 18], [right + 30, hz + 40, 26]]) S.path(c, [[x - w / 2, y], [x - w / 4, y - 6], [x + w / 4, y - 7], [x + w / 2, y]], { w: 1 });

        // a twiggy tree beside the cottage
        S.seed(40);
        LEAVES.length = 0;
        const tx = left + 125;
        const twig = (x, y, len, ang, depth) => {
            const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
            S.line(c, x, y, x2, y2, { w: 0.6 + depth * 0.3, passes: 1, over: 1, breaks: false });
            if (depth > 0) { twig(x2, y2, len * 0.72, ang - 0.45 + S.j(0.2), depth - 1); twig(x2, y2, len * 0.68, ang + 0.4 + S.j(0.2), depth - 1); }
            else for (let k = 0; k < 3; k++) { const px = x2 + S.j(5), py = y2 + S.j(5); LEAVES.push([px, py]); S.circle(c, px, py, 2.2, { w: 0.7, passes: 1 }); }
        };
        twig(tx, base, H * 0.06, -Math.PI / 2 - 0.08, 3);
        twig(tx + 18, base, H * 0.045, -Math.PI / 2 + 0.15, 3);

        // the cottage
        const cw = Math.min(90, W * 0.06), ch = cw * 0.55, cx = lx - cw * 0.95;
        S.seed(50);
        S.line(c, cx - cw / 2, base, cx - cw / 2, base - ch, { w: 1.2 });
        S.line(c, cx + cw / 2, base, cx + cw / 2, base - ch, { w: 1.2 });
        S.line(c, cx - cw / 2 - 8, base - ch, cx - cw * 0.05, base - ch - cw * 0.42, { w: 1.3 });
        S.line(c, cx - cw * 0.05, base - ch - cw * 0.42, cx + cw / 2 + 6, base - ch, { w: 1.3 });
        S.line(c, cx - cw / 2 - 6, base - ch, cx + cw / 2 + 6, base - ch, { w: 1 });
        S.line(c, cx + cw * 0.15, base - ch - cw * 0.3, cx + cw * 0.15, base - ch - cw * 0.52, { w: 1 });
        S.line(c, cx + cw * 0.28, base - ch - cw * 0.2, cx + cw * 0.28, base - ch - cw * 0.52, { w: 1 });
        S.line(c, cx + cw * 0.13, base - ch - cw * 0.52, cx + cw * 0.3, base - ch - cw * 0.52, { w: 1 });
        for (const [wx, wy] of [[-0.3, -0.62], [0.05, -0.62]]) { S.rect(c, cx + cw * wx, base + ch * wy, cw * 0.14, ch * 0.3, { w: 0.9, passes: 1 }); S.line(c, cx + cw * (wx + 0.07), base + ch * wy, cx + cw * (wx + 0.07), base + ch * (wy + 0.3), { w: 0.6, passes: 1 }); }
        S.rect(c, cx + cw * 0.25, base - ch * 0.55, cw * 0.14, ch * 0.55, { w: 0.9, passes: 1 });
        // fence posts
        for (let fx = cx - cw / 2 - 20; fx < cx - cw / 2; fx += 7) S.line(c, fx, base, fx, base - 8, { w: 0.7, passes: 1, over: 1 });
        S.line(c, cx - cw / 2 - 22, base - 5, cx - cw / 2, base - 5, { w: 0.6, passes: 1 });

        // the lighthouse
        const top = LH.top, bw = Math.max(44, W * 0.038), tw = bw * 0.66, galY = top + 34;
        S.seed(60);
        S.line(c, lx - bw / 2, base, lx - tw / 2, galY, { w: 1.4 });
        S.line(c, lx + bw / 2, base, lx + tw / 2, galY, { w: 1.4 });
        S.line(c, lx - bw / 2 - 3, base, lx + bw / 2 + 3, base, { w: 1.2 });
        S.line(c, lx - bw / 2 - 2, base - 6, lx + bw / 2 + 2, base - 6, { w: 0.8, passes: 1 });
        // arched windows up the tower
        for (const t of [0.22, 0.5, 0.76]) {
            const wy = base + (galY - base) * t, ww = 7;
            S.path(c, [[lx - ww / 2, wy + 9], [lx - ww / 2, wy], [lx, wy - 4], [lx + ww / 2, wy], [lx + ww / 2, wy + 9]], { w: 0.9 });
            S.line(c, lx - ww / 2, wy + 9, lx + ww / 2, wy + 9, { w: 0.8, passes: 1 });
        }
        // door
        S.path(c, [[lx - 6, base], [lx - 6, base - 15], [lx, base - 19], [lx + 6, base - 15], [lx + 6, base]], { w: 1 });
        // gallery with railing
        const gw = tw + 18;
        S.line(c, lx - gw / 2, galY, lx + gw / 2, galY, { w: 1.4 });
        S.line(c, lx - gw / 2, galY + 4, lx + gw / 2, galY + 4, { w: 0.9, passes: 1 });
        S.line(c, lx - gw / 2 + 2, galY - 12, lx + gw / 2 - 2, galY - 12, { w: 1 });
        for (let k = -gw / 2 + 3; k <= gw / 2 - 2; k += 5) S.line(c, lx + k, galY - 12, lx + k, galY, { w: 0.6, passes: 1, over: 0.5, breaks: false });
        // lantern room
        const lw = tw * 0.72, lh = 20, ly0 = galY - 12;
        S.line(c, lx - lw / 2, ly0, lx - lw / 2, ly0 - lh, { w: 1.1 });
        S.line(c, lx + lw / 2, ly0, lx + lw / 2, ly0 - lh, { w: 1.1 });
        S.line(c, lx, ly0, lx, ly0 - lh, { w: 0.7, passes: 1 });
        S.line(c, lx - lw / 2 - 3, ly0 - lh, lx + lw / 2 + 3, ly0 - lh, { w: 1.1 });
        // dome and finial
        S.path(c, [[lx - lw / 2 - 2, ly0 - lh], [lx - lw / 3, ly0 - lh - 9], [lx, ly0 - lh - 13], [lx + lw / 3, ly0 - lh - 9], [lx + lw / 2 + 2, ly0 - lh]], { w: 1.2, passes: 2 });
        S.line(c, lx, ly0 - lh - 13, lx, ly0 - lh - 26, { w: 1 });
        S.circle(c, lx, ly0 - lh - 15, 1.6, { w: 0.8, passes: 1 });
        LH.lamp = [lx, ly0 - lh / 2];

        // a tall cliff at the left edge with a little house on top, and a laundry line strung to the lighthouse
        S.seed(120);
        const ctop = H * (n ? 0.34 : 0.3), cx1 = W * (n ? 0.16 : 0.12), cface = [];
        for (let i = 0; i <= 10; i++) { const t = i / 10; cface.push([cx1 + Math.sin(t * 9) * 8 + t * 26 + S.j(4), ctop + (hz - ctop) * t]); }
        S.path(c, [[-20, ctop + 4], [cx1 * 0.4, ctop - 3], [cx1 - 6, ctop]], { w: 1.3, passes: 2 });
        S.path(c, [[cx1 - 6, ctop], ...cface], { w: 1.4, passes: 2 });
        for (let i = 0; i < 7; i++) { const y = ctop + 30 + i * (hz - ctop - 40) / 7, x = cx1 * (0.3 + S.R() * 0.5); S.path(c, [[x, y], [x + S.j(8), y + 24], [x + 6 + S.j(6), y + 46]], { w: 0.8, alpha: 0.7 }); }
        for (let i = 0; i < 40; i++) { const y = ctop + 20 + S.R() * (hz - ctop - 30), x = cx1 - 24 + S.R() * 34; S.line(c, x, y, x + 6, y + 8, { w: 0.6, passes: 1, alpha: 0.5, over: 0, breaks: false }); }
        for (let i = 0; i < 14; i++) { const x = S.R() * (cx1 - 10), y = ctop + S.j(2); S.line(c, x, y, x + S.j(2), y - 4 - S.R() * 5, { w: 0.7, passes: 1, alpha: 0.7, over: 0, breaks: false }); }
        const hx = cx1 * 0.5, hw = Math.min(56, W * 0.04), hh = hw * 0.7;
        S.rect(c, hx - hw / 2, ctop - hh, hw, hh, { w: 1.2 });
        S.poly(c, [[hx - hw / 2 - 5, ctop - hh], [hx, ctop - hh - hw * 0.55], [hx + hw / 2 + 5, ctop - hh]], { w: 1.3 });
        S.rect(c, hx - hw * 0.25, ctop - hh * 0.65, hw * 0.2, hh * 0.3, { w: 0.9, passes: 1 });
        S.rect(c, hx + hw * 0.08, ctop - hh * 0.6, hw * 0.18, hh * 0.6, { w: 0.9, passes: 1 });
        const pole = [hx + hw / 2 + 12, ctop];
        S.line(c, pole[0], pole[1], pole[0], pole[1] - hh * 1.4, { w: 1.1 });
        LINE = { ax: pole[0], ay: pole[1] - hh * 1.4, bx: lx - gw / 2, by: galY - 6, sag: 46 };
        Object.assign(G, { ctop, cx1, cface, hx, hw, hh });
        c.strokeStyle = S.INK; c.lineWidth = 1; c.beginPath(); c.moveTo(LINE.ax, LINE.ay);
        c.quadraticCurveTo((LINE.ax + LINE.bx) / 2, Math.max(LINE.ay, LINE.by) + LINE.sag, LINE.bx, LINE.by); c.stroke();
        Object.assign(G, { lx, base, galY, bw, tw, gw, lw, lh, ly0, cx, cw, ch, left, right, drop, tx, hx0, hx1 });
        // two dark bands, scribbled in
        for (const [t1, t2] of [[0.34, 0.42], [0.62, 0.7]]) {
            for (let y = base + (galY - base) * t1; y > base + (galY - base) * t2; y -= 2.4) {
                const t = (y - base) / (galY - base), half = bw / 2 + (tw / 2 - bw / 2) * t;
                S.line(c, lx - half + 1, y, lx + half - 1, y - 1.5, { w: 0.7, passes: 1, alpha: 0.8, over: 0, breaks: false, jit: 0.6 });
            }
        }
        // a band of loose shading on one side of the tower
        S.seed(66);
        for (let k = 0; k < 18; k++) { const t = 0.05 + k * 0.05, y = base + (galY - base) * t, half = bw / 2 + (tw / 2 - bw / 2) * t; S.line(c, lx + half * 0.35, y, lx + half - 1, y - 3, { w: 0.6, passes: 1, alpha: 0.55, over: 0, breaks: false }); }

        // sailboats: one near, one far
        BOATS = [[W * (n ? 0.2 : 0.47), hz + H * 0.09, 1], [W * (n ? 0.75 : 0.6), hz - 2, 0.45]];
        BOAT_IMG = BOATS.map(([, , s], i) => {
            const bc = document.createElement('canvas'), pad = 10, bw = 80 * s + pad * 2, bh = 92 * s + pad * 2;
            bc.width = bw * dpr; bc.height = bh * dpr;
            const q = bc.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0);
            const bx = bw / 2, by = bh - pad - 4 * s, L = 56 * s;
            // red hull, painted inside the lines
            if (COLOR) { q.fillStyle = 'rgba(200, 80, 70, 0.55)'; q.beginPath(); q.moveTo(bx - L / 2 + 2, by - 5 * s); q.lineTo(bx + L / 2 + 2, by - 6 * s); q.lineTo(bx + L / 2 - 6 * s, by + 1); q.lineTo(bx - L / 2 + 8 * s, by + 1); q.closePath(); q.fill(); }
            S.seed(70 + i);
            S.path(q, [[bx - L / 2, by - 6 * s], [bx - L / 2 + 8 * s, by + 2], [bx + L / 2 - 6 * s, by + 2], [bx + L / 2 + 4 * s, by - 7 * s]], { w: 1.2 });
            S.line(q, bx - L / 2, by - 6 * s, bx + L / 2 + 4 * s, by - 7 * s, { w: 1, passes: 1, breaks: false });
            S.line(q, bx + 2 * s, by - 7 * s, bx + 2 * s, by - 78 * s, { w: 1.2, breaks: false });
            S.path(q, [[bx + 3 * s, by - 74 * s], [bx + 14 * s, by - 40 * s], [bx + 27 * s, by - 10 * s]], { w: 1 });
            S.line(q, bx + 4 * s, by - 10 * s, bx + 27 * s, by - 10 * s, { w: 0.9, passes: 1, breaks: false });
            S.path(q, [[bx, by - 62 * s], [bx - 14 * s, by - 30 * s], [bx - 22 * s, by - 10 * s]], { w: 1 });
            S.line(q, bx - 22 * s, by - 10 * s, bx, by - 10 * s, { w: 0.9, passes: 1, breaks: false });
            if (s > 0.6) S.rect(q, bx + 8, by - 13, 9, 6, { w: 0.8, passes: 1 });
            return { c: bc, w: bw, h: bh, ax: bx, ay: by };
        });
    }

    // ---- watercolor washes, painted once under the ink ----
    const tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
    // a soft band between two gently wavy edges
    function band(x0, x1, yTop, yBot, rough, step = 110) {
        const top = [], bot = [];
        for (let x = x0; x <= x1 + 1; x += step) { top.push([x, (typeof yTop === 'function' ? yTop(x) : yTop) + S.j(rough)]); bot.push([x, (typeof yBot === 'function' ? yBot(x) : yBot) + S.j(rough)]); }
        top[0][0] += S.j(6); bot[0][0] += S.j(6);
        return [...top, ...bot.reverse()];
    }
    function smoothPath(t, pts) {
        t.beginPath();
        const n = pts.length;
        const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        let m0 = mid(pts[n - 1], pts[0]); t.moveTo(m0[0], m0[1]);
        for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); t.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
        t.closePath();
    }
    // paint: a soft wet wash. fill is a gradient (or flat), the edges bleed a little,
    // the inside is mottled, and the drying line shows faintly at the rim
    function paint(c, pts, fill, alpha, soft = 3, opts = {}) {
        tmp.width = c.canvas.width; tmp.height = c.canvas.height;
        tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const ys = pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const xs = pts.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
        const style = () => {
            if (!Array.isArray(fill[0])) return `rgba(${fill[0]},${fill[1]},${fill[2]},1)`;
            const g = tctx.createLinearGradient(0, y0, 0, y1);
            fill.forEach(([r, gg, bb, at], i) => g.addColorStop(at ?? i / (fill.length - 1), `rgba(${r},${gg},${bb},1)`));
            return g;
        };
        const shape = (t) => { if (opts.sharp) { t.beginPath(); pts.forEach(([x, y], i) => i ? t.lineTo(x, y) : t.moveTo(x, y)); t.closePath(); } else smoothPath(t, pts); };
        tctx.filter = opts.sharp ? 'none' : `blur(${soft}px)`;
        tctx.globalAlpha = alpha * 0.75; tctx.fillStyle = style(); shape(tctx); tctx.fill();
        tctx.filter = 'none';
        // mottling: lighter and darker blooms inside
        tctx.save(); shape(tctx); tctx.clip();
        const area = (x1 - x0) * (y1 - y0), blooms = Math.min(140, Math.max(4, area / 9000));
        for (let i = 0; i < blooms; i++) {
            const bx = x0 + S.R() * (x1 - x0), by = y0 + S.R() * (y1 - y0), br = 20 + S.R() * Math.min(160, (y1 - y0) * 0.8);
            const gr = tctx.createRadialGradient(bx, by, 0, bx, by, br);
            const dark = S.R() < 0.55;
            gr.addColorStop(0, dark ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
            tctx.globalAlpha = 1; tctx.globalCompositeOperation = dark ? 'source-atop' : 'destination-out';
            tctx.fillStyle = gr; tctx.beginPath(); tctx.arc(bx, by, br, 0, 7); tctx.fill();
        }
        tctx.restore(); tctx.globalCompositeOperation = 'source-over';
        // the faint drying line
        if (opts.rim !== false && !opts.sharp) { tctx.globalAlpha = alpha * 0.35; tctx.strokeStyle = style(); tctx.lineWidth = 1.2; shape(tctx); tctx.stroke(); }
        tctx.globalAlpha = 1;
        // paper grain showing through
        tctx.setTransform(1, 0, 0, 1, 0, 0);
        tctx.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < (tmp.width * tmp.height) / 4000; i++) { tctx.fillStyle = `rgba(0,0,0,${S.R() * 0.3})`; tctx.beginPath(); tctx.arc(S.R() * tmp.width, S.R() * tmp.height, S.R() * 1.8, 0, 7); tctx.fill(); }
        tctx.globalCompositeOperation = 'source-over';
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.drawImage(tmp, 0, 0); c.restore();
    }
    // a rectangle with points along its edges, so smoothing never rounds it off
    function rectPts(x0, y0, x1, y1, rough = 0) {
        const p = [];
        for (let x = x0; x < x1; x += 90) p.push([x, y0 + S.j(rough)]);
        for (let x = x1; x > x0; x -= 90) p.push([x, y1 + S.j(rough)]);
        return p;
    }
    function drawColor(c) {
        const g = G;
        S.seed(500);
        const m = -60; // let the big washes run off the page so they never look like a box
        // sky: one wash fading from blue through rose to a warm glow at the horizon
        paint(c, rectPts(-200, -200, W + 200, hz + 3, 0), [[110, 160, 220, 0], [175, 165, 215, 0.38], [240, 160, 165, 0.68], [250, 185, 110, 1]], 0.8, 0, { sharp: true });
        // a second, smaller wash of rose drifting across, like the reference
        // sea: pale blue to deeper teal, then a few soft streaks
        paint(c, rectPts(-200, hz - 1, W + 200, H + 200, 0), [[120, 175, 215, 0], [55, 125, 175, 1]], 0.72, 0, { sharp: true });
        for (let i = 0; i < 14; i++) {
            const y = hz + 16 + (H - hz - 40) * (i / 14) + S.j(8), x0 = -20 + S.R() * W * 0.7, x1 = Math.min(W + 20, x0 + W * (0.08 + S.R() * 0.25));
            const th = 2 + S.R() * 3;
            paint(c, band(x0, x1, y, y + th, 0.6, 30), i % 2 ? [45, 105, 170] : [40, 140, 150], 0.22, 0, { sharp: true });
        }
        // far hills
        paint(c, band(g.hx0, g.hx1, (x) => hz - Math.sin(((x - g.hx0) / (g.hx1 - g.hx0)) * Math.PI) * 30, hz, 3, 60), [120, 115, 165], 0.5, 0, { sharp: true });
        // the island: ochre rock, cool shadow on the right, green grass on top
        const L = g.left, Rr = g.right, b = g.base;
        paint(c, [[L + 30, b], [(L + Rr) / 2, b - 2], [Rr - 30, b], [Rr + 10, b + g.drop * 0.4], [Rr + 70, b + g.drop * 0.8], [Rr + 96, hz], [(L + Rr) / 2, hz + 2], [L - 34, hz], [L - 10, b + g.drop * 0.6], [L + 10, b + g.drop * 0.25]], [[215, 170, 100, 0], [175, 125, 80, 1]], 0.8, 0, { sharp: true });
        paint(c, [[Rr - 40, b + 14], [Rr + 10, b + g.drop * 0.4], [Rr + 70, b + g.drop * 0.8], [Rr + 96, hz], [Rr + 10, hz], [Rr - 30, b + g.drop * 0.5]], [85, 85, 125], 0.45, 0, { sharp: true });
        paint(c, band(L + 32, Rr - 32, b - 7, b + 3, 1, 60), [95, 155, 70], 0.75, 0, { sharp: true });
        // the tree, a soft green cloud of leaves
        for (const [x, y] of LEAVES) { c.save(); c.globalCompositeOperation = 'multiply'; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = 'rgba(120, 165, 85, 0.75)'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); c.restore(); }
        // left cliff: grey-violet rock with an ochre face, green on top; the little house
        if (g.cface) {
            paint(c, [[-40, g.ctop + 2], [g.cx1 - 6, g.ctop], ...g.cface, [-40, hz]], [[150, 140, 165, 0], [120, 110, 140, 1]], 0.7, 0, { sharp: true });
            paint(c, [[g.cx1 * 0.55, g.ctop + 10], [g.cx1 - 6, g.ctop], ...g.cface, [g.cx1 * 0.6, hz]], [200, 160, 100], 0.4, 0, { sharp: true });
            paint(c, [[-40, g.ctop - 4], [g.cx1 - 4, g.ctop - 3], [g.cx1 - 8, g.ctop + 9], [-40, g.ctop + 10]], [95, 155, 70], 0.75, 0, { sharp: true });
            paint(c, [[g.hx - g.hw / 2 - 4, g.ctop - g.hh], [g.hx, g.ctop - g.hh - g.hw * 0.55 + 2], [g.hx + g.hw / 2 + 4, g.ctop - g.hh]], [70, 120, 190], 0.8, 0, { sharp: true });
            paint(c, [[g.hx - g.hw / 2, g.ctop - g.hh], [g.hx + g.hw / 2, g.ctop - g.hh], [g.hx + g.hw / 2, g.ctop], [g.hx - g.hw / 2, g.ctop]], [245, 215, 140], 0.6, 0, { sharp: true });
        }
        // cottage
        paint(c, [[g.cx - g.cw / 2 - 5, b - g.ch - 1], [g.cx - g.cw * 0.05, b - g.ch - g.cw * 0.42 + 3], [g.cx + g.cw / 2 + 3, b - g.ch - 1]], [200, 75, 60], 0.82, 0, { sharp: true });
        paint(c, [[g.cx - g.cw / 2, b - g.ch], [g.cx + g.cw / 2, b - g.ch], [g.cx + g.cw / 2, b], [g.cx - g.cw / 2, b]], [240, 225, 190], 0.4, 0, { sharp: true });
        // lighthouse: red bands, a warm lantern, a red cap
        for (const [t1, t2] of [[0.34, 0.42], [0.62, 0.7]]) {
            const y1 = b + (g.galY - b) * t1, y2 = b + (g.galY - b) * t2;
            const h1 = g.bw / 2 + (g.tw / 2 - g.bw / 2) * t1, h2 = g.bw / 2 + (g.tw / 2 - g.bw / 2) * t2;
            paint(c, [[g.lx - h1 + 2, y1], [g.lx + h1 - 2, y1], [g.lx + h2 - 2, y2], [g.lx - h2 + 2, y2]], [205, 45, 45], 0.85, 0, { sharp: true });
        }
        paint(c, [[g.lx - g.lw / 2, g.ly0], [g.lx + g.lw / 2, g.ly0], [g.lx + g.lw / 2, g.ly0 - g.lh], [g.lx - g.lw / 2, g.ly0 - g.lh]], [250, 200, 70], 0.9, 0, { sharp: true });
        paint(c, [[g.lx - g.lw / 2 - 2, g.ly0 - g.lh], [g.lx, g.ly0 - g.lh - 13], [g.lx + g.lw / 2 + 2, g.ly0 - g.lh]], [190, 55, 50], 0.75, 0, { sharp: true });
        // shade on the tower's right side
        paint(c, [[g.lx + g.bw * 0.15, b], [g.lx + g.bw / 2, b], [g.lx + g.tw / 2, g.galY], [g.lx + g.tw * 0.1, g.galY]], [150, 160, 190], 0.25, 0, { sharp: true });
    }

    const stars = [];
    function makeStars() {
        stars.length = 0; S.seed(21);
        for (let i = 0; i < (narrow() ? 12 : 20); i++) {
            const x = 20 + Math.abs(S.j(1)) * (W - 40), y = 20 + Math.abs(S.j(1)) * (hz * 0.72);
            if (Math.hypot(x - LH.x, y - LH.top) < 90 || Math.hypot(x - W * 0.84, y - H * 0.12) < 50 || (Math.abs(x - W * 0.6) < 120 && Math.abs(y - H * 0.16) < 40)) continue;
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
        if (colorCv) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(colorCv, 0, 0); ctx.restore(); }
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
        // water: squiggly reflections under the rocks, the lighthouse and the boats, plus loose waves
        const box = document.querySelector('.home-content')?.getBoundingClientRect();
        S.seed(200 + boilSeed % 4);
        for (const [x, b, w] of ROCKS) S.squiggle(ctx, x - w * 0.35, b + 6, w * 0.6, 4, { w: 0.9, alpha: 0.6, step: 5 });
        S.squiggle(ctx, LH.x - 12, hz + 26, 24, 6, { w: 0.9, alpha: 0.6, step: 6 });
        const live = BOATS.map(([bx0, by, s], i) => {
            const span = W * 0.9, speed = (i ? 5 : 9) * (reduce ? 0 : 1);
            let bx = ((bx0 + t * speed) % (span + 200));
            if (bx > W + 100) bx -= span + 200;
            return [bx, by + (reduce ? 0 : Math.sin(t * 1.3 + i) * 1.6 * s), s, i ? 0 : Math.sin(t * 1.3 + 0.8) * 0.04];
        });
        for (const [bx, by, s] of live) S.squiggle(ctx, bx - 18 * s, by + 6, 36 * s, s > 0.6 ? 6 : 3, { w: 0.9, alpha: 0.75, step: 5 * s + 1 });
        live.forEach(([bx, by, s, tilt], i) => {
            const im = BOAT_IMG[i]; if (!im) return;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt);
            ctx.drawImage(im.c, -im.ax, -im.ay, im.w, im.h);
            ctx.restore();
        });
        S.seed(250 + boilSeed % 4);
        for (let row = 0; row < 7; row++) {
            const d = row / 6, y = hz + 12 + Math.pow(d, 1.6) * (H - hz - 30);
            const gap = 200 + d * 160, drift = reduce ? 0 : (t * (3 + d * 6)) % gap;
            for (let x = -gap + drift + (row % 2) * gap * 0.5; x < W; x += gap) {
                if (S.R() < 0.3) continue;
                const len = 30 + S.R() * (40 + d * 70);
                if (box && x + len > box.left - 14 && x < box.right + 14 && y > box.top - 8 && y < box.bottom + 8) continue;
                S.line(ctx, x, y, x + len, y + S.j(1.5), { w: 0.9, passes: 1, alpha: 0.35 + d * 0.25, jit: 0.8, breaks: true, over: 2 });
                if (S.R() < 0.4) S.line(ctx, x + len * 0.3, y + 4, x + len * 0.8, y + 4, { w: 0.7, passes: 1, alpha: 0.3, jit: 0.6, over: 1 });
            }
        }
        // laundry on the line, fluttering
        if (LINE) {
            const { ax, ay, bx, by, sag } = LINE, mx = (ax + bx) / 2, my = Math.max(ay, by) + sag;
            const COLS = [[200, 70, 70], [240, 190, 70], [90, 140, 200], [130, 175, 100], [200, 110, 160], [235, 140, 80]];
            const n = 9;
            for (let i = 1; i < n; i++) {
                const u = i / n, x = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * mx + u * u * bx, y = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * my + u * u * by;
                const sway = reduce ? 0 : Math.sin(t * 1.8 + i * 0.9) * 0.12, fw = 12 + (i % 3) * 2, fh = 15 + (i % 2) * 5;
                ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
                const col = COLS[i % COLS.length];
                ctx.globalCompositeOperation = 'multiply';
                ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.7)`;
                ctx.beginPath(); ctx.moveTo(-fw / 2, 0); ctx.lineTo(fw / 2, 0); ctx.lineTo(fw / 2 - 2, fh); ctx.lineTo(-fw / 2 + 1, fh - 2); ctx.closePath(); ctx.fill();
                ctx.globalCompositeOperation = 'source-over';
                S.seed(300 + i);
                S.poly(ctx, [[-fw / 2, 0], [fw / 2, 0], [fw / 2 - 2, fh], [-fw / 2 + 1, fh - 2]], { w: 0.9, passes: 1, closed: true, breaks: false, over: 1 });
                ctx.restore();
            }
        }
        // chimney smoke: a loose ink curl
        if (!reduce) {
            const cw = Math.min(90, W * 0.06), sx = LH.x - cw * 0.95 + cw * 0.22, sy = LH.base - cw * 0.55 - cw * 0.52;
            ctx.strokeStyle = S.INK; ctx.lineWidth = 1; ctx.globalAlpha = 0.6; ctx.beginPath();
            for (let q = 0; q <= 1; q += 0.04) { const x = sx + Math.sin(q * 8 - t * 1.4) * (3 + q * 7) + q * 22, y = sy - q * 60; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke(); ctx.globalAlpha = 1;
        }
        // shooting stars from sky-extras, inked
        if (!reduce && typeof drawShootingStars === 'function') {
            if (shoot.width !== W || shoot.height !== H) { shoot.width = W; shoot.height = H; }
            sctx.clearRect(0, 0, W, H); drawShootingStars(sctx, W, hz * 0.7, 1);
            ctx.save(); ctx.filter = 'brightness(0.12)'; ctx.drawImage(shoot, 0, 0, W, H); ctx.restore();
        }

        // the beam: a yellow watercolor wash from the lantern toward the cursor
        const lx = LH.lamp[0], ly = LH.lamp[1];
        const ang = Math.atan2(mouse.y - ly, mouse.x - lx), half = 0.12, len = Math.hypot(W, H) * 1.1;
        S.wash(ctx, (w, k) => {
            const sp = half * (1 + (k - 2) * 0.05);
            w.setTransform(dpr, 0, 0, dpr, 0, 0);
            w.moveTo(lx + Math.cos(ang) * 4, ly + Math.sin(ang) * 4);
            const steps = 24;
            for (let i = 1; i <= steps; i++) { const r = (i / steps) * len, e = 1 + Sketch.ragged(i / steps, k) * 0.06; w.lineTo(lx + Math.cos(ang - sp * e) * r, ly + Math.sin(ang - sp * e) * r); }
            for (let i = steps; i >= 1; i--) { const r = (i / steps) * len, e = 1 + Sketch.ragged(i / steps, k + 3) * 0.06; w.lineTo(lx + Math.cos(ang + sp * e) * r, ly + Math.sin(ang + sp * e) * r); }
            w.closePath();
        }, { alpha: 0.42, from: [lx, ly], to: [lx + Math.cos(ang) * len * 0.75, ly + Math.sin(ang) * len * 0.75], dpr });
        // a little wash bloom on the lantern itself
        S.wash(ctx, (w, k) => { w.setTransform(dpr, 0, 0, dpr, 0, 0); w.arc(lx, ly, 12 + k * 1.5, 0, 7); }, { alpha: 0.7 });

        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
