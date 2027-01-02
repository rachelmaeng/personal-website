// About: two small things turning in 3D, drawn in characters and lit like the lighthouse.
// The first is a strand of DNA that becomes a stack of books (biology, then history).
// The second is a pot on the boil that becomes a flute. Needs code-kit.js.
(function () {
    const { clamp, mix, hash, glyph, reduce } = CodeKit, dpr = Math.min(devicePixelRatio || 1, 2), N = 9000, TAU = Math.PI * 2;
    const BLUE = [222, 233, 255], ROSE = [222, 122, 122], GOLD = [250, 208, 128], CREAM = [240, 230, 205], SEA = [160, 198, 255];
    const cloud = (fn) => Array.from({ length: N }, (_, i) => fn(hash(i, 1.3), hash(i, 2.7), hash(i, 4.1), i));
    const turnY = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
    const turnZ = ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];
    // a point on a ball, for knobs and keys
    const ball = (a, b, c, r) => { const th = a * TAU, z = b * 2 - 1, q = Math.sqrt(1 - z * z), n = [q * Math.cos(th), z, q * Math.sin(th)]; return { p: [c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r], n }; };

    const helix = cloud((a, b, c) => {
        const th = (y) => y * 4.1;
        if (c < 0.66) { // the two strands: thin tubes winding round each other
            const y = a * 2 - 1, s = c < 0.33 ? 0 : Math.PI, q = th(y) + s, v = b * TAU, n = [Math.cos(q) * Math.cos(v), Math.sin(v), Math.sin(q) * Math.cos(v)];
            return { p: [Math.cos(q) * 0.5 + n[0] * 0.12, y * 0.98 + n[1] * 0.12, Math.sin(q) * 0.5 + n[2] * 0.12], n, c: s ? BLUE : SEA };
        }
        const y = (Math.floor(a * 12) + 0.5) / 12 * 2 - 1, q = th(y), u = b * 2 - 1, v = hash(a * 99, b * 57) * TAU;
        return { p: [Math.cos(q) * 0.46 * u, y * 0.98 + Math.sin(v) * 0.03, Math.sin(q) * 0.46 * u], n: [0, Math.sin(v), Math.cos(v)], c: u > 0 ? GOLD : ROSE };
    });
    const BOOKS = [{ y: -0.52, w: 0.86, h: 0.2, d: 0.62, a: 0.12, c: ROSE }, { y: -0.13, w: 0.76, h: 0.17, d: 0.56, a: -0.28, c: SEA }, { y: 0.22, w: 0.68, h: 0.16, d: 0.5, a: 0.3, c: GOLD }];
    const books = cloud((a, b, c, i) => {
        const B = BOOKS[i % 3], f = c * 6, u = a * 2 - 1, v = b * 2 - 1; let p, n, col = B.c;
        if (f < 3.1) { const s = f < 1.9 ? 1 : -1; p = [u * B.w, s * B.h, v * B.d]; n = [0, s, 0]; }
        else if (f < 4.4) { const s = f < 3.75 ? 1 : -1; p = [u * B.w, v * B.h, s * B.d]; n = [0, 0, s]; if (s > 0 && Math.abs(v) < 0.72) col = CREAM; } // pages on the long open side
        else { const s = f < 5.2 ? 1 : -1; p = [s * B.w, v * B.h, u * B.d]; n = [s, 0, 0]; if (Math.abs(v) < 0.72) col = CREAM; }
        return { p: turnY([p[0], p[1] + B.y, p[2]], B.a), n: turnY(n, B.a), c: col };
    });
    const pot = cloud((a, b, c) => {
        const q = a * TAU, C = Math.cos(q), S = Math.sin(q);
        if (c < 0.5) { const y = -0.72 + b * 0.74, r = 0.64 - Math.pow(1 - b, 6) * 0.1; return { p: [C * r, y, S * r], n: [C, 0, S], c: ROSE }; }
        if (c < 0.6) { const v = b * TAU; return { p: [C * (0.68 + Math.cos(v) * 0.04), 0.05 + Math.sin(v) * 0.045, S * (0.68 + Math.cos(v) * 0.04)], n: [C * Math.cos(v), Math.sin(v), S * Math.cos(v)], c: CREAM }; }
        if (c < 0.82) { const r = Math.sqrt(b) * 0.64, y = 0.09 + 0.2 * Math.sqrt(1 - (r / 0.66) ** 2); return { p: [C * r, y, S * r], n: [C * r * 0.9, 0.85, S * r * 0.9], c: ROSE }; }
        if (c < 0.88) return { ...ball(a, b, [0, 0.37, 0], 0.085), c: GOLD };
        const s = c < 0.94 ? 1 : -1, h = b * Math.PI - Math.PI / 2, v = a * TAU, R = 0.17 + Math.cos(v) * 0.05; // handles
        return { p: [s * (0.63 + Math.cos(h) * R), -0.18 + Math.sin(h) * R, Math.sin(v) * 0.05], n: [s * Math.cos(h) * Math.cos(v), Math.sin(h) * Math.cos(v), Math.sin(v)], c: CREAM };
    });
    const flute = cloud((a, b, c) => {
        const lean = 0.52, v = a * TAU; let o;
        if (c < 0.76) { const x = b * 2.36 - 1.18, band = Math.abs(x + 0.5) < 0.03 || Math.abs(x - 0.72) < 0.03, r = band ? 0.125 : 0.1; o = { p: [x, Math.cos(v) * r, Math.sin(v) * r], n: [0, Math.cos(v), Math.sin(v)], c: band ? GOLD : BLUE }; }
        else if (c < 0.83) { const q = b * TAU, r = Math.sqrt(a); o = { p: [-0.82 + Math.cos(q) * 0.16 * r, 0.125, Math.sin(q) * 0.12 * r + 0.02], n: [0, 1, 0.35], c: CREAM }; } // lip plate
        else { const k = Math.floor((c - 0.83) / 0.17 * 9); o = { ...ball(a, b, [-0.32 + k * 0.155 + (k > 4 ? 0.06 : 0), 0.12, 0.06], 0.062), c: GOLD }; }
        return { p: turnZ(o.p, lean), n: turnZ(o.n, lean), c: o.c };
    });

    const JIT = Array.from({ length: N }, (_, i) => [hash(i, 5) - 0.5, hash(i, 6) - 0.5, hash(i, 7) - 0.5, hash(i, 8) * 0.5]); // how each point strays on its way from one shape to the next
    const mouse = { x: 0.5, y: 0.5 }; addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; });
    const HOLD = 5.5, MORPH = 1.9;
    function thing(cv, A, B, { spin, air, lag }) {
        const ctx = cv.getContext('2d'), P = CodeKit.pen(ctx), puffs = []; let w = 0, h = 0, yaw = 0, near = true;
        new IntersectionObserver((e) => { near = e[0].isIntersecting; }).observe(cv);
        const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; }; new ResizeObserver(size).observe(cv); size();
        const cw = 4.1, ch = 5.5;
        return (t) => {
            if (!near || !w) return;
            const c = ((t + lag) % (2 * (HOLD + MORPH))), half = HOLD + MORPH, u = c < HOLD ? 0 : c < half ? (c - HOLD) / MORPH : c < half + HOLD ? 1 : 1 - (c - half - HOLD) / MORPH;
            yaw += ((spin ? t * 0.55 : Math.sin(t * 0.5) * 0.55) + (mouse.x - 0.5) * 1.4 - yaw) * 0.15;
            const pitch = 0.3 + (mouse.y - 0.5) * 0.3, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), S = Math.min(w, h) * 0.46;
            const nx = Math.ceil(w / cw), ny = Math.ceil(h / ch), Z = new Float32Array(nx * ny).fill(-9), Q = new Array(nx * ny);
            for (let i = 0; i < N; i++) {
                const a = A[i], b = B[i], J = JIT[i], k = clamp(u * 1.5 - J[3], 0, 1), e = k * k * (3 - 2 * k), drift = Math.sin(e * Math.PI) * 0.32;
                const x = mix(a.p[0], b.p[0], e) + J[0] * drift, y = mix(a.p[1], b.p[1], e) + J[1] * drift, z = mix(a.p[2], b.p[2], e) + J[2] * drift;
                const X = x * cy + z * sy, z1 = -x * sy + z * cy, Y = y * cp - z1 * sp, D = y * sp + z1 * cp;
                const gx = Math.floor((w / 2 + X * S) / cw), gy = Math.floor((h * 0.54 - Y * S) / ch); if (gx < 0 || gy < 0 || gx >= nx || gy >= ny) continue;
                const q = gy * nx + gx; if (D <= Z[q]) continue; Z[q] = D;
                const n0 = mix(a.n[0], b.n[0], e), n1 = mix(a.n[1], b.n[1], e), n2 = mix(a.n[2], b.n[2], e), NX = n0 * cy + n2 * sy, nz = -n0 * sy + n2 * cy, NY = n1 * cp - nz * sp, NZ = n1 * sp + nz * cp;
                Q[q] = [clamp(0.3 + Math.max(0, NX * 0.5 + NY * 0.55 + NZ * 0.5) * 0.85 + D * 0.12, 0.14, 1), e < 0.5 ? a.c : b.c];
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); P.reset(); P.font(6.8);
            for (let q = 0; q < Q.length; q++) { const o = Q[q]; if (!o) continue; const gx = q % nx, gy = (q / nx) | 0; P.put(glyph(o[0], gx, gy, t), (gx + 0.5) * cw, (gy + 0.5) * ch, ...o[1], 0.62 + o[0] * 0.38); }
            if (!air || reduce) return;
            // steam from the pot, notes from the flute
            if (Math.random() < (u < 0.15 ? 0.2 : u > 0.9 ? 0.045 : 0)) puffs.push(u < 0.5 ? { x: w / 2 + (Math.random() - 0.5) * S * 0.7, y: h * 0.54 - S * 0.5, v: 0.5, a: 1 } : { x: w / 2 - S * 0.72, y: h * 0.54 + S * 0.2, v: 0.55, a: 1, note: Math.random() < 0.5 ? '♪' : '♫' });
            for (let i = puffs.length - 1; i >= 0; i--) {
                const p = puffs[i]; p.y -= p.v; p.x += Math.sin(t * 1.8 + i) * 0.28 + (p.note ? 0.25 : 0); p.a -= p.note ? 0.011 : 0.016; if (p.a <= 0) { puffs.splice(i, 1); continue; }
                P.font(p.note ? 15 : 9); if (p.note) P.put(p.note, p.x, p.y, 255, 222, 150, Math.min(1, p.a * 1.6)); else P.put(p.a > 0.6 ? 'o' : p.a > 0.3 ? '°' : '.', p.x, p.y, 215, 225, 245, p.a * 0.75);
            }
        };
    }
    const a = thing(document.getElementById('thingStudy'), helix, books, { spin: true, lag: 0 }), b = thing(document.getElementById('thingHome'), pot, flute, { air: true, lag: 3 });
    CodeKit.loop((t) => { a(t); b(t); }, 24);
})();
