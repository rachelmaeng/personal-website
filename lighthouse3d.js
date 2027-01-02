// Lighthouse 3D: the whole homepage scene, built in code and drawn as characters.
// - the lighthouse is a real 3D tower (tapered cylinder, gallery ring, glass lantern room, cone cap)
//   seen by a camera that drifts with your cursor; moonlight and the turning lamp shade it
// - the sea is a perspective field of wave characters with the moon's path and the beam on it
// - the island has lit hills, round trees and a little 3D cottage with smoke; a sailboat turns in 3D
// - fog, gulls, character shooting stars (still catchable), winter snow, bloom
// - click the lantern to make it flare; nav links sweep the beam before the next page opens
// Needs sky-extras.js first (getSkyPalette, austinHour, shootingStars, drawShootingStars, drawHorizonGlow).
(function () {
    const cv = document.getElementById('constellation-canvas');
    const ctx = cv.getContext('2d');
    const glow = document.createElement('canvas'), gctx = glow.getContext('2d');
    const scratch = document.createElement('canvas'), sctx = scratch.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
    const RAMP = ' .,:-=+*#%@';
    let W = 0, H = 0, dpr = 1, narrow = false, HZ = 0;

    // ---------- small helpers ----------
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mix = (a, b, t) => a + (b - a) * t;
    function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
    function noise(x, y) {
        const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
    }
    const flick = new Map();
    function glyph(level, key, t) {
        let f = flick.get(key);
        if (!f || (!reduce && t > f.next)) { f = { o: Math.random() < 0.75 ? 0 : (Math.random() < 0.5 ? -1 : 1), next: t + 0.8 + Math.random() * 4 }; flick.set(key, f); }
        return RAMP[clamp(Math.round(level * (RAMP.length - 1)) + f.o, 1, RAMP.length - 1)];
    }
    function hexRgb(c) {
        if (c[0] === '#') { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
        const m = c.match(/\d+/g); return m ? m.slice(0, 3).map(Number) : [16, 24, 40];
    }
    let lastFont = '';
    function font(px) { const f = `600 ${px.toFixed(1)}px ${MONO}`; if (f !== lastFont) { ctx.font = f; lastFont = f; } }
    function put(ch, x, y, r, g, b, a) {
        if (a < 0.02 || ch === ' ') return;
        ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(3)})`;
        ctx.fillText(ch, x, y);
    }

    // ---------- layout ----------
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    function layout() {
        dpr = Math.min(devicePixelRatio || 1, 2);
        W = innerWidth; H = innerHeight; narrow = W < 768;
        HZ = H * (narrow ? 0.56 : 0.72);
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        glow.width = Math.ceil(W / 4); glow.height = Math.ceil(H / 4);
        scratch.width = 4; scratch.height = 4;
        if (!mouse.x) { mouse.x = W * 0.72; mouse.y = H * 0.8; mouse.sx = mouse.x; mouse.sy = mouse.y; }
        buildStars();
    }
    addEventListener('resize', layout);
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; if (typeof shootMouse !== 'undefined') { shootMouse.x = e.clientX; shootMouse.y = e.clientY; } });

    // scene anchors
    const LX = () => W * (narrow ? 0.42 : 0.42);
    const TOP = () => H * (narrow ? 0.2 : 0.23);
    const islandTop = (x) => {
        // the island ridge height above the horizon at screen x (0 where there's no island)
        const a = -0.03 * W, b = (narrow ? 0.7 : 0.58) * W;
        if (x < a || x > b) return 0;
        const u = (x - a) / (b - a);
        const hump = Math.sin(Math.min(1, u * 1.08) * Math.PI);
        const bumps = 0.12 * Math.sin(u * 23) + 0.08 * Math.sin(u * 51 + 1.3);
        const k = narrow ? 0.7 : 1;
        return Math.max(0, (hump * 78 + bumps * 14) * k * (u > 0.9 ? (1 - u) / 0.1 : 1));
    };
    const TREES = [[0.05, 15], [0.085, 19], [0.125, 14], [0.165, 18], [0.21, 13]];

    // ---------- stars ----------
    let stars = [];
    function buildStars() {
        stars = Array.from({ length: narrow ? 90 : 170 }, () => ({ x: Math.random(), y: Math.random() * 0.62, s: Math.random(), p: Math.random() * 6, sp: 0.5 + Math.random() * 1.6 }));
    }

    // ---------- state ----------
    const born = performance.now();
    let flare = 0, sweep = null;
    const gulls = []; let nextGull = 2;
    const snow = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.05, d: Math.random() * 6, s: Math.random() }));
    const month = new Date().getMonth(), winter = month === 11 || month <= 1;
    const boat = { x: 0.16, dir: 1, head: 0, turning: 0 };
    const smoke = [];

    // ---------- the beam ----------
    function beamAngle() {
        const lx = LX(), ly = TOP() + 4;
        if (sweep) {
            const p = clamp((performance.now() - sweep.t0) / sweep.dur, 0, 1), e = p * p * (3 - 2 * p);
            return mix(sweep.from, sweep.to, e);
        }
        return Math.atan2(mouse.sy - ly, mouse.sx - lx);
    }
    function inBeam(x, y, ang, width) {
        const lx = LX(), ly = TOP() + 4;
        let d = Math.abs(Math.atan2(y - ly, x - lx) - ang); if (d > Math.PI) d = 2 * Math.PI - d;
        return clamp(1 - d / width, 0, 1);
    }

    // ---------- sky ----------
    function drawSky(pal, t) {
        const g = ctx.createLinearGradient(0, 0, 0, HZ);
        g.addColorStop(0, pal.sky[0]); g.addColorStop(0.55, pal.sky[1]); g.addColorStop(1, pal.sky[2]);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 1);
        if (typeof drawHorizonGlow === 'function') drawHorizonGlow(ctx, W, HZ);
        // stars as characters that swell and dim
        const vis = pal.stars;
        for (const s of stars) {
            const x = s.x * W, y = s.y * HZ;
            const tw = reduce ? 0.7 : 0.5 + 0.5 * Math.sin(t * s.sp + s.p), peak = Math.pow(Math.max(0, Math.sin(t * s.sp + s.p)), 12);
            const size = 6 + s.s * 6 + peak * 5;
            font(size);
            put(s.s > 0.8 ? (peak > 0.4 ? '*' : '+') : s.s > 0.45 ? '·' : '.', x, y, 225, 232, 255, (0.25 + 0.75 * tw) * vis * (0.4 + s.s * 0.6));
        }
        // the moon: a disc of characters shaded by its real phase, with a soft halo
        const mx = W * 0.82, my = H * 0.12, mr = narrow ? 20 : 28;
        const halo = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 5);
        halo.addColorStop(0, 'rgba(230,225,200,0.16)'); halo.addColorStop(1, 'rgba(230,225,200,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, mr * 5, 0, 7); ctx.fill();
        const days = (Date.now() - new Date(2000, 0, 6, 18, 14)) / 86400000, phase = (days % 29.53058867) / 29.53058867;
        const lit = Math.cos(phase * Math.PI * 2); // 1 new, -1 full
        font(6.5);
        for (let yy = -mr; yy <= mr; yy += 5.5) for (let xx = -mr; xx <= mr; xx += 4.2) {
            const d = Math.hypot(xx, yy); if (d > mr) continue;
            const nx = xx / mr, nz = Math.sqrt(Math.max(0, 1 - nx * nx - (yy / mr) ** 2));
            // terminator: light comes from the right while waxing, the left while waning
            const side = phase < 0.5 ? 1 : -1;
            const shade = clamp((nx * side * Math.sqrt(1 - lit * lit) * 1.0 + nz * -lit + 0.15) * 1.6, 0, 1);
            const crater = noise(xx * 0.18 + 3, yy * 0.18) > 0.68 ? 0.75 : 1;
            if (shade < 0.08) { put('.', mx + xx, my + yy, 120, 130, 160, 0.18); continue; }
            put(glyph(shade * crater, `m${xx}|${yy}`, t), mx + xx, my + yy, 245, 238, 210, 0.55 + 0.45 * shade);
        }
        const link = document.getElementById('moon-link');
        if (link) { link.style.left = (mx - 25) + 'px'; link.style.top = (my - 25) + 'px'; }
    }

    // ---------- shooting stars, as character trails ----------
    function drawMeteors(pal) {
        if (typeof drawShootingStars !== 'function' || typeof shootingStars === 'undefined') return;
        sctx.clearRect(0, 0, 4, 4);
        drawShootingStars(sctx, W, HZ * 0.7, reduce ? 0 : pal.stars); // moves them and keeps them catchable
        font(10);
        for (const s of shootingStars) {
            const p = s.life / s.maxLife, a = Math.sin(clamp(p, 0, 1) * Math.PI) * pal.stars;
            for (let k = 0; k < 14; k++) {
                const x = s.x - s.vx * k * 9, y = s.y - s.vy * k * 9;
                put(k === 0 ? '*' : k < 4 ? '+' : k < 8 ? '-' : '.', x, y, 255, 246, 220, a * (1 - k / 14));
            }
        }
    }

    // ---------- sea ----------
    function drawSea(pal, t, ang) {
        const base = hexRgb(pal.ocean);
        const g = ctx.createLinearGradient(0, HZ, 0, H);
        g.addColorStop(0, `rgb(${base.map((v) => v + 8)})`); g.addColorStop(1, `rgb(${base.map((v) => Math.max(0, v - 6))})`);
        ctx.fillStyle = g; ctx.fillRect(0, HZ, W, H - HZ);
        const mx = W * 0.82, rows = narrow ? 22 : 30;
        const box = document.querySelector('.home-content')?.getBoundingClientRect();
        const par = 0;
        for (let k = 0; k < rows; k++) {
            const q = (k + 1) / rows, y = HZ + 3 + (H - HZ) * Math.pow(q, 1.7);
            const size = 5 + q * 10, cw = size * 0.78, z = 1 / (0.05 + q);
            font(size);
            const shift = par * q * 40;
            for (let x = -cw + (shift % cw); x < W + cw; x += cw) {
                const wx = (x - W / 2) / (cw * 1.2);
                const h = Math.sin(wx * 0.55 + t * 0.9 + z * 0.8) * 0.5 + Math.sin(wx * 0.23 - t * 0.6 + z * 1.9) * 0.35 + (noise(wx * 0.3 + t * 0.2, z * 0.7) - 0.5) * 0.6;
                let lv = clamp(0.2 + h * 0.45, 0, 1);
                // the moon's path, wider as it comes toward you
                const moonW = 18 + q * 160;
                const mp = Math.max(0, 1 - Math.abs(x - mx - Math.sin(t * 0.7 + k) * 6) / moonW) * pal.stars;
                // the beam where it falls on the water
                const b = inBeam(x, y, ang, 0.16 + flare * 0.1);
                const bright = clamp(lv * 0.5 + mp * (0.5 + 0.5 * Math.max(0, h)) + b * 0.7, 0, 1);
                if (bright < 0.2) continue;
                const quiet = calm(box, x, y); // fades gently behind the text, with no edges
                const ch = bright > 0.75 ? '~' : bright > 0.5 ? '=' : bright > 0.3 ? '-' : '.';
                const r = mix(110, 255, b) + mp * 60, gg = mix(140, 225, b) + mp * 60, bb = mix(200, 150, b) + mp * 30;
                put(ch, x, y, Math.min(255, r), Math.min(255, gg), Math.min(255, bb), (0.18 + bright * 0.7) * (0.5 + q * 0.5) * quiet);
            }
        }
    }

    // ---------- fog drifting low over the water ----------
    // 1 = full strength, lower near the text: a wide, soft falloff so it never reads as a panel
    function calm(box, x, y) {
        if (!box) return 1;
        const dx = (x - (box.left + box.right) / 2) / (box.width * 0.75), dy = (y - (box.top + box.bottom) / 2) / (box.height * 0.8);
        return 1 - 0.55 * Math.exp(-(dx * dx + dy * dy));
    }
    function drawFog(t) {
        font(8);
        const box = document.querySelector('.home-content')?.getBoundingClientRect();
        for (let y = HZ - 40; y < HZ + 30; y += 7) for (let x = 0; x < W; x += 8) {
            const n = noise(x * 0.012 - t * 0.06, y * 0.05 + t * 0.02);
            if (n < 0.62) continue;
            const a = (n - 0.62) * 0.9 * (1 - Math.abs(y - HZ) / 45);
            const c = calm(box, x, y);
            put(n > 0.78 ? ':' : '.', x, y, 200, 212, 235, a * c * c);
        }
    }

    // ---------- island, trees, cottage ----------
    function drawIsland(pal, t, ang) {
        const par = 0;
        const CW = 5.5, CH = 7;
        font(8);
        const a = -0.03 * W, b = (narrow ? 0.7 : 0.58) * W;
        const hg = houseGeom(), hx0 = hg.cx - hg.w / 2 - 8, hx1 = hg.cx + hg.w + 10;
        const underHouse = (x, y) => x > hx0 && x < hx1 && [hg.f, hg.s, hg.rf, hg.rs].some((p) => inPoly(p, x, y) || inPoly(p, x - 3, y) || inPoly(p, x + 3, y) || inPoly(p, x, y - 3));
        for (let x = Math.floor(a / CW) * CW; x < b; x += CW) {
            const top = islandTop(x), slope = (islandTop(x + 6) - islandTop(x - 6)) / 12;
            if (top < 2) continue;
            // moonlight from the upper right: slopes facing right are brighter
            const facing = clamp(0.45 - slope * 1.2, 0.05, 1);
            for (let y = HZ - top; y < HZ; y += CH) {
                const depth = (y - (HZ - top)) / Math.max(12, top);
                let lv = depth < 0.12 ? 0.6 + facing * 0.4 : clamp(0.5 * facing + 0.3 - depth * 0.18, 0.18, 0.7);
                const bm = inBeam(x, y, ang, 0.14);
                lv = clamp(lv + bm * 0.35, 0, 1);
                if (underHouse(x, y)) continue;
                const rough = noise(x * 0.08, y * 0.12) > 0.66 ? 0.8 : 1;
                put(glyph(lv * rough, `i${x | 0}|${y | 0}`, t), x + par, y, mix(150, 255, bm), mix(175, 215, bm), mix(220, 130, bm), 0.4 + lv * 0.6);
            }
        }
        // round trees: spheres of characters lit from the upper right
        for (const [fx, r0] of TREES) {
            const r = r0 * (narrow ? 0.8 : 1), tx = fx * W, gy = HZ - islandTop(tx);
            const cx = tx + par, cy = gy - r * 1.55;
            for (let yy = -r; yy <= r; yy += 6) for (let xx = -r; xx <= r; xx += 5) {
                const d = Math.hypot(xx, yy) / r; if (d > 1) continue;
                const nz = Math.sqrt(1 - d * d), lv = clamp(0.2 + (xx / r) * 0.35 - (yy / r) * 0.3 + nz * 0.35, 0.08, 1);
                const sway = reduce ? 0 : Math.sin(t * 0.9 + fx * 17) * (r - yy) * 0.06;
                put(glyph(lv, `t${fx}|${xx}|${yy}`, t), cx + xx + sway, cy + yy, 150, 190, 175, 0.35 + lv * 0.6);
            }
            for (let yy = cy + r * 0.8; yy < gy; yy += 6) put('|', cx, yy, 150, 165, 200, 0.6);
        }
        drawCottage(t, ang, par);
    }

    function fillPoly(pts, fn) {
        // run fn(x, y) for character cells inside a polygon
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        const CW = 5, CH = 6.5;
        for (let y = Math.min(...ys) + CH / 2; y < Math.max(...ys); y += CH) {
            for (let x = Math.min(...xs) + CW / 2; x < Math.max(...xs); x += CW) {
                let inside = false;
                for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
                    const [xi, yi] = pts[i], [xj, yj] = pts[j];
                    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
                }
                if (inside) fn(x, y);
            }
        }
    }

    function houseGeom() {
        const cx = LX() - W * 0.07;
        const w = narrow ? 44 : 62, h = w * 0.55, dpt = w * 0.45, roof = w * 0.42;
        let lowest = Infinity; for (let k = -0.6; k <= 0.9; k += 0.1) lowest = Math.min(lowest, islandTop(cx + k * w));
        const gy = HZ - lowest + 3;
        const f = [[cx - w / 2, gy], [cx + w / 2, gy], [cx + w / 2, gy - h], [cx - w / 2, gy - h]];
        const s = [[cx + w / 2, gy], [cx + w / 2 + dpt * 0.6, gy - dpt * 0.35], [cx + w / 2 + dpt * 0.6, gy - h - dpt * 0.35], [cx + w / 2, gy - h]];
        const rf = [[cx - w / 2 - 4, gy - h], [cx + w / 2 + 4, gy - h], [cx + 4 + dpt * 0.3, gy - h - roof], [cx - 4, gy - h - roof]];
        const rs = [[cx + w / 2 + 4, gy - h], [cx + w / 2 + dpt * 0.6 + 4, gy - h - dpt * 0.35], [cx + 4 + dpt * 0.6, gy - h - roof - dpt * 0.2], [cx + 4 + dpt * 0.3, gy - h - roof]];
        return { cx, gy, w, h, dpt, roof, f, s, rf, rs };
    }
    function inPoly(pts, x, y) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i], [xj, yj] = pts[j];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
    }
    function drawCottage(t, ang, par) {
        const { cx, gy, w, h, dpt, roof, f, s, rf, rs } = houseGeom();
        font(7.5);
        const bm = inBeam(cx, gy - h, ang, 0.16);
        const tone = (lv) => [mix(160, 255, bm), mix(180, 220, bm), mix(225, 140, bm), 0.35 + lv * 0.6];
        fillPoly(s, (x, y) => { const lv = 0.65; const c = tone(lv); put(glyph(lv, `cs${x | 0}|${y | 0}`, t), x, y, c[0], c[1], c[2], c[3]); });
        fillPoly(f, (x, y) => { const lv = 0.38; const c = tone(lv); put(glyph(lv, `cf${x | 0}|${y | 0}`, t), x, y, c[0], c[1], c[2], c[3]); });
        fillPoly(rs, (x, y) => put(glyph(0.8, `rs${x | 0}|${y | 0}`, t), x, y, 210, 140, 130, 0.9));
        fillPoly(rf, (x, y) => put(glyph(0.5, `rf${x | 0}|${y | 0}`, t), x, y, 180, 110, 110, 0.85));
        // windows and door
        font(9);
        const flickr = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
        put('@', cx - w * 0.25, gy - h * 0.55, 255, 212, 120, flickr);
        put('@', cx + w * 0.22, gy - h * 0.55, 255, 212, 120, flickr);
        put('n', cx, gy - 4, 255, 200, 110, 0.7);
        const glowG = ctx.createRadialGradient(cx, gy - h * 0.5, 2, cx, gy - h * 0.5, w * 0.9);
        glowG.addColorStop(0, 'rgba(255,200,110,0.12)'); glowG.addColorStop(1, 'rgba(255,200,110,0)');
        ctx.fillStyle = glowG; ctx.beginPath(); ctx.arc(cx, gy - h * 0.5, w * 0.9, 0, 7); ctx.fill();
        // chimney and smoke made of dots
        const chx = cx + w * 0.22, chy = gy - h - roof * 0.55;
        font(7);
        for (let yy = 0; yy < 14; yy += 6) put('#', chx, chy - yy, 160, 165, 190, 0.85);
        if (!reduce && Math.random() < 0.12) smoke.push({ x: chx, y: chy - 16, a: 1, vx: 0.15 + Math.random() * 0.2 });
        font(8);
        for (let i = smoke.length - 1; i >= 0; i--) {
            const p = smoke[i]; p.x += p.vx + Math.sin(t + i) * 0.1; p.y -= 0.35; p.a -= 0.006;
            if (p.a <= 0) { smoke.splice(i, 1); continue; }
            put(p.a > 0.6 ? 'o' : p.a > 0.3 ? '°' : '.', p.x, p.y, 205, 215, 235, p.a * 0.55);
        }
    }

    // ---------- the 3D lighthouse ----------
    function drawLighthouse(pal, t, ang) {
        const lx = LX(), topY = TOP(), baseY = HZ - islandTop(lx) + 4;
        const galY = topY + 42, lanternTop = topY + 12;
        const rBot = narrow ? 24 : 34, rTop = narrow ? 15 : 21;
        // camera: drifts slowly, follows your cursor a little
        const yaw = (reduce ? 0 : Math.sin(t * 0.12) * 0.25) + ((mouse.sx / W) - 0.5) * 1.1;
        const pitch = 0.16 + ((mouse.sy / H) - 0.5) * 0.08;
        const lightA = 0.7 - yaw; // moonlight from the front right, in view space
        const lampA = Math.atan2(Math.sin(ang), Math.cos(ang)) > -Math.PI / 2 && Math.cos(ang) > 0 ? 0.9 : -0.9;
        const CH = 7, size = 8.2;
        font(size);
        const bandAt = (u) => (u > 0.22 && u < 0.33) || (u > 0.55 && u < 0.66);
        const bm = (x, y) => inBeam(x, y, ang, 0.14);

        // back half of the gallery railing (behind the tower)
        const gR = rTop + 11;
        const rail = (front) => {
            for (let i = 0; i < 24; i++) {
                const a = (i / 24) * Math.PI * 2, va = a - yaw, z = Math.cos(va);
                if ((z > 0) !== front) continue;
                const x = lx + Math.sin(va) * gR, y = galY + z * gR * Math.sin(pitch);
                const lv = front ? 0.75 : 0.35;
                put('|', x, y - 6, 190, 210, 245, 0.35 + lv * 0.6);
                put('=', x, y, 190, 210, 245, 0.35 + lv * 0.6);
            }
        };
        rail(false);

        // tower body: for each row, the visible half of a circle of radius r(y)
        for (let y = galY + 4; y < baseY; y += CH) {
            const u = (y - galY) / (baseY - galY), r = mix(rTop, rBot, u);
            const cols = Math.max(3, Math.round((r * 2) / 5.2));
            const band = bandAt(u);
            for (let c = 0; c < cols; c++) {
                const s = ((c + 0.5) / cols) * 2 - 1, phi = Math.asin(s); // angle on the surface, in view space
                const x = lx + s * r, world = phi + yaw;
                let lv = clamp(Math.cos(phi - lightA) * 0.62 + 0.18 + Math.pow(Math.abs(s), 6) * 0.15, 0.05, 1);
                const wb = bm(x, y); lv = clamp(lv + wb * 0.3, 0, 1);
                // windows and the door travel around the tower as the camera turns
                const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
                const win = [0.2, 0.45, 0.72].some((wu) => Math.abs(u - wu) < 0.035) && Math.abs(wrap(world - 0.3)) < 0.22;
                const door = u > 0.9 && Math.abs(wrap(world + 0.2)) < 0.3;
                if (win || door) { if (Math.cos(phi) > 0.2) put(door ? '▯' : '▪', x, y, 255, 205, 120, 0.55 + 0.35 * Math.cos(phi)); continue; }
                const [r0, g0, b0] = band ? [205, 105, 110] : [195, 212, 245];
                put(glyph(lv, `L${c}|${Math.round(u * 300)}`, t), x, y, mix(r0, 255, wb), mix(g0, 210, wb), mix(b0, 140, wb), 0.3 + lv * 0.7);
            }
        }
        // gallery floor: a ring seen slightly from below
        for (let i = 0; i < 40; i++) {
            const a = (i / 40) * Math.PI * 2, va = a - yaw, z = Math.cos(va);
            const x = lx + Math.sin(va) * gR, y = galY + 3 + z * gR * Math.sin(pitch);
            put('_', x, y, 170, 190, 230, z > 0 ? 0.8 : 0.3);
        }
        // lantern room: a glass cylinder of gold characters, brightest where the lamp faces
        const lR = rTop * 0.78;
        const pulse = (0.82 + 0.18 * Math.sin(t * 2.2)) * (1 + flare * 0.8);
        for (let y = lanternTop; y < galY - 6; y += 6) {
            const cols = Math.round((lR * 2) / 5);
            for (let c = 0; c < cols; c++) {
                const s = ((c + 0.5) / cols) * 2 - 1, phi = Math.asin(s), x = lx + s * lR;
                const lamp = clamp(0.35 + 0.65 * Math.cos(phi - lampA * 0.6), 0, 1);
                put(lamp > 0.75 ? '@' : lamp > 0.5 ? '*' : '+', x, y, 255, mix(185, 235, lamp), mix(90, 160, lamp), Math.min(1, (0.45 + lamp * 0.55) * pulse));
            }
        }
        // cap: a cone of characters, and its finial
        for (let y = topY - 6; y < lanternTop; y += 5.5) {
            const u = (y - (topY - 6)) / (lanternTop - topY + 6), r = lR * 1.25 * u + 1;
            const cols = Math.max(1, Math.round((r * 2) / 5));
            for (let c = 0; c < cols; c++) {
                const s = cols === 1 ? 0 : ((c + 0.5) / cols) * 2 - 1, phi = Math.asin(clamp(s, -1, 1));
                const lv = clamp(Math.cos(phi - lightA) * 0.6 + 0.25, 0.1, 1);
                put(glyph(lv, `C${c}|${Math.round(u * 20)}`, t), lx + s * r, y, 180, 200, 235, 0.35 + lv * 0.6);
            }
        }
        font(9);
        put('|', lx, topY - 12, 190, 210, 245, 0.8);
        font(size);
        rail(true);
        // warm light around the lantern
        const gl = ctx.createRadialGradient(lx, topY + 22, 2, lx, topY + 22, 70 + flare * 60);
        gl.addColorStop(0, `rgba(255,214,130,${0.32 * pulse})`); gl.addColorStop(1, 'rgba(255,214,130,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(lx, topY + 22, 70 + flare * 60, 0, 7); ctx.fill();
        // flare burst: a ring of sparks
        if (flare > 0.05) {
            font(10);
            for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, rr = (1 - flare) * 90 + 14; put('*', lx + Math.cos(a) * rr, topY + 22 + Math.sin(a) * rr * 0.8, 255, 226, 150, flare); }
        }
    }

    function drawBeam(ang) {
        const lx = LX(), ly = TOP() + 22;
        const half = 0.15 + flare * 0.1, len = Math.max(W, H) * 1.6;
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.62);
        g.addColorStop(0, `rgba(255,226,150,${0.4 + flare * 0.3})`); g.addColorStop(0.3, 'rgba(255,220,140,0.12)'); g.addColorStop(1, 'rgba(255,220,140,0)');
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len, ang - half, ang + half); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
        const c = ctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.35);
        c.addColorStop(0, 'rgba(255,244,210,0.28)'); c.addColorStop(1, 'rgba(255,244,210,0)');
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len, ang - half * 0.4, ang + half * 0.4); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
        ctx.restore();
        // dust in the beam: drifting characters
        font(7);
        const tt = performance.now() / 1000;
        for (let i = 0; i < 60; i++) {
            const d = ((i * 97.3 + tt * 18) % (len * 0.5)) + 30, off = (hash(i, 3) - 0.5) * half * 1.6;
            const x = lx + Math.cos(ang + off) * d, y = ly + Math.sin(ang + off) * d;
            put(hash(i, 9) > 0.5 ? '.' : '·', x, y, 255, 236, 180, 0.5 * (1 - d / (len * 0.5)));
        }
    }

    // ---------- sailboat that turns in 3D at the ends of its run ----------
    function drawBoat(t, ang) {
        const x0 = 0.06, x1 = narrow ? 0.34 : 0.3;
        if (!reduce) {
            if (!boat.turning) { boat.x += boat.dir * 0.00009; if (boat.x > x1 || boat.x < x0) { boat.turning = 1; } }
            else { boat.head += 0.018 * boat.dir; if (Math.abs(boat.head) >= Math.PI / 2 * 0.999 && Math.sign(boat.head) === boat.dir) { } if (Math.abs(boat.head) >= Math.PI) { boat.head = 0; boat.dir *= -1; boat.turning = 0; boat.x = clamp(boat.x, x0, x1); } }
        }
        const cx = boat.x * W, by = HZ + 30 + Math.sin(t * 1.3) * 1.6, s = narrow ? 0.75 : 1;
        const face = Math.cos(boat.head) * boat.dir; // +1 sailing right, -1 left, 0 edge-on mid-turn
        const L = 46 * s * Math.max(0.18, Math.abs(Math.cos(boat.head))), dir = face >= 0 ? 1 : -1;
        const bmv = inBeam(cx, by - 20, ang, 0.18);
        const tone = (lv) => [mix(175, 255, bmv), mix(195, 220, bmv), mix(235, 140, bmv), 0.4 + lv * 0.55];
        font(7.5);
        // hull
        fillPoly([[cx - L / 2, by - 7 * s], [cx + L / 2 + 4 * dir * s, by - 8 * s], [cx + L / 2 - 6 * s, by], [cx - L / 2 + 6 * s, by]], (x, y) => { const c = tone(0.45); put(glyph(0.45, `bh${Math.round(x - cx)}|${Math.round(y - by)}`, t), x, y, c[0], c[1], c[2], c[3]); });
        // mast and sail: the sail narrows as the boat turns edge-on
        const mh = 54 * s;
        for (let y = by - 8 * s; y > by - 8 * s - mh; y -= 6) put('|', cx, y, 200, 215, 245, 0.85);
        const sw = 30 * s * Math.abs(Math.cos(boat.head)) + 2;
        const sailLit = Math.sin(boat.head * 2) > 0 ? 0.85 : 0.55;
        fillPoly([[cx + 2 * dir, by - 10 * s - mh + 4], [cx + 2 * dir, by - 12 * s], [cx + (2 + sw) * dir, by - 12 * s]], (x, y) => { const c = tone(sailLit); put(glyph(sailLit, `bs${Math.round(x - cx)}|${Math.round(y - by)}`, t), x, y, c[0], c[1], c[2], c[3]); });
        // reflection
        font(8);
        for (let k = 0; k < 3; k++) put('~-~'.slice(0, 3 - k), cx + Math.sin(t * 2 + k) * 3, by + 8 + k * 7, 170, 190, 230, 0.35 - k * 0.08);
    }

    // ---------- gulls ----------
    function drawGulls(t, pal) {
        if (reduce) return;
        if (t > nextGull) {
            const dir = Math.random() < 0.5 ? 1 : -1, n = 1 + Math.floor(Math.random() * 3), y = HZ * (0.25 + Math.random() * 0.45);
            for (let i = 0; i < n; i++) gulls.push({ x: dir > 0 ? -30 - i * 30 : W + 30 + i * 30, y: y + i * 9 * (i % 2 ? 1 : -1), vx: dir * (0.4 + Math.random() * 0.3), p: Math.random() * 6 });
            nextGull = t + 7 + Math.random() * 9;
        }
        font(11);
        for (let i = gulls.length - 1; i >= 0; i--) {
            const g = gulls[i]; g.x += g.vx;
            const f = Math.sin(t * 6 + g.p);
            put(f > 0.3 ? 'v' : f < -0.3 ? '^' : '-', g.x, g.y + Math.sin(t * 0.8 + g.p) * 4, 225, 232, 250, 0.7 * Math.max(0.35, pal.stars));
            if (g.x < -60 || g.x > W + 60) gulls.splice(i, 1);
        }
    }

    // ---------- winter snow ----------
    function drawSnow(t) {
        if (!winter || reduce) return;
        font(8);
        for (const f of snow) {
            f.y += f.v * 0.016; if (f.y > 1) { f.y = 0; f.x = Math.random(); }
            const x = (f.x * W + Math.sin(t * 0.6 + f.d) * 14) % W, y = f.y * H;
            put(f.s > 0.7 ? '*' : '.', x, y, 235, 240, 255, 0.25 + f.s * 0.35);
        }
    }


    // ================= life: dolphins, a whale, a buoy, fish, fireflies, a wanderer =================
    const pods = []; let nextPod = new URLSearchParams(location.search).has('dolphins') ? 0.5 : 3;
    const DOLPHIN = [[0.52, 0.01], [0.44, -0.04], [0.34, -0.06], [0.28, -0.11], [0.1, -0.15], [0.02, -0.16], [-0.06, -0.33], [-0.02, -0.15], [-0.2, -0.12], [-0.38, -0.06], [-0.48, -0.02], [-0.6, -0.15], [-0.55, 0], [-0.6, 0.13], [-0.47, 0.03], [-0.3, 0.07], [-0.05, 0.13], [0.2, 0.12], [0.34, 0.06], [0.44, 0.04]];
    function textBox() { return document.querySelector('.home-content')?.getBoundingClientRect(); }
    function spawnPod(t) {
        const box = textBox();
        for (let tries = 0; tries < 8; tries++) {
            const q = 0.3 + Math.random() * 0.5, wy = HZ + 8 + (H - HZ) * Math.pow(q, 1.5);
            const dir = Math.random() < 0.5 ? 1 : -1, scale = 0.75 + q * 1.1;
            const x0 = W * (0.08 + Math.random() * 0.6), D = 280 * scale;
            if (box && x0 + D > box.left - 40 && x0 - D < box.right + 40 && wy > box.top - 60 && wy < box.bottom + 40) continue;
            const n = Math.random() < 0.6 ? 1 : 2;
            for (let i = 0; i < n; i++) pods.push({ x0: x0 - dir * i * 110 * scale, wy: wy + i * 6 * scale, dir, scale: scale * (1 - i * 0.12), t0: t + i * 0.7, dur: 1.9 + Math.random() * 0.3, D, A: 62 * scale });
            return;
        }
    }
    function drawDolphins(t, ang) {
        if (reduce) return;
        if (t > nextPod) { spawnPod(t); nextPod = t + 7 + Math.random() * 8; }
        for (let i = pods.length - 1; i >= 0; i--) {
            const d = pods[i], p = (t - d.t0) / d.dur;
            if (p < 0) continue;
            if (p > 1.25) { pods.splice(i, 1); continue; }
            const s = d.scale;
            // splash where it leaves and where it lands
            font(7 + s * 4);
            for (const [sp, pp] of [[0, p], [1, p - 1]]) {
                if (pp < 0 || pp > 0.35) continue;
                const sx = d.x0 + d.dir * d.D * sp, k = pp / 0.35;
                for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j - 3) * 0.35; const rr = k * 26 * s; put(k < 0.5 ? "'" : '.', sx + Math.cos(a) * rr, d.wy + Math.sin(a) * rr * 1.4 + k * k * 30 * s, 220, 235, 255, (1 - k) * 0.9); }
                put('~', sx, d.wy + 2, 220, 235, 255, 0.7 * (1 - k));
            }
            if (p > 1) continue;
            const x = d.x0 + d.dir * d.D * p, y = d.wy - d.A * Math.sin(Math.PI * p);
            const dx = d.dir * d.D, dy = -d.A * Math.PI * Math.cos(Math.PI * p);
            const a = Math.atan2(dy, Math.abs(dx)), L = 96 * s;
            // body in its own frame, flipped for direction, rotated to the arc
            const poly = DOLPHIN.map(([u, v]) => { const vx = u * L, vy = v * L; return [x + (vx * Math.cos(a) - vy * Math.sin(a)) * d.dir, y + vx * Math.sin(a) + vy * Math.cos(a)]; });
            const bm = inBeam(x, y, ang, 0.16);
            font(6 + s * 3.5);
            const cw = 4 + s * 2.6, chh = 5 + s * 3.2;
            const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
            for (let yy = Math.min(...ys) + chh / 2; yy < Math.max(...ys); yy += chh) for (let xx = Math.min(...xs) + cw / 2; xx < Math.max(...xs); xx += cw) {
                if (yy > d.wy - 1 || !inPoly(poly, xx, yy)) continue;
                const up = (d.wy - yy) / d.A, lv = clamp(0.35 + up * 0.2, 0.2, 0.7);
                put(glyph(lv, `d${i}|${Math.round((xx - x) / cw)}|${Math.round((yy - y) / chh)}`, t), xx, yy, mix(150, 255, bm), mix(180, 215, bm), mix(230, 150, bm), 0.4 + lv * 0.4);
            }
            // a crisp outline: characters that follow each edge's direction
            font(7 + s * 4);
            for (let k = 0; k < poly.length; k++) {
                const [ax, ay] = poly[k], [bx, by] = poly[(k + 1) % poly.length];
                const len = Math.hypot(bx - ax, by - ay), steps = Math.max(1, Math.round(len / (cw * 0.9)));
                const e = Math.atan2(by - ay, bx - ax), deg = ((e * 180 / Math.PI) + 180) % 180;
                const ch = deg < 22 || deg > 158 ? '-' : deg < 68 ? '\\' : deg < 112 ? '|' : '/';
                for (let j = 0; j < steps; j++) {
                    const px = ax + (bx - ax) * (j / steps), py = ay + (by - ay) * (j / steps);
                    if (py > d.wy - 1) continue;
                    put(ch, px, py, mix(215, 255, bm), mix(230, 225, bm), 255 - bm * 90, 0.95);
                }
            }
            // its eye
            { const ex = x + (0.36 * Math.cos(a) + 0.02 * Math.sin(a)) * L * d.dir, ey = y + 0.36 * Math.sin(a) * L - 0.02 * Math.cos(a) * L; if (ey < d.wy) { font(6 + s * 3); put('•', ex, ey, 20, 30, 60, 0.9); } }
            // drips trailing off the tail
            font(7);
            for (let j = 1; j < 4; j++) { const tx = x - Math.cos(a) * d.dir * L * (0.5 + j * 0.12), ty = y - Math.sin(a) * L * 0.55 + j * 8; if (ty < d.wy) put('.', tx, ty, 220, 235, 255, 0.6 - j * 0.15); }
        }
    }
    // a whale far out: a dark back rolls up, blows a spout, and slips under again
    let whale = null, nextWhale = 12;
    function drawWhale(t) {
        if (reduce) return;
        if (!whale && t > nextWhale) whale = { x: W * (0.62 + Math.random() * 0.33), t0: t };
        if (!whale) return;
        const p = (t - whale.t0) / 7;
        if (p > 1) { whale = null; nextWhale = t + 18 + Math.random() * 14; return; }
        const y = HZ + 7, up = Math.sin(Math.PI * clamp(p * 1.3, 0, 1));
        font(7);
        for (let k = -6; k <= 6; k++) { const h = Math.sqrt(Math.max(0, 1 - (k / 6.5) ** 2)) * 7 * up; if (h < 1) continue; put(h > 4 ? '#' : '=', whale.x + k * 4.5, y - h, 120, 140, 185, 0.7); }
        if (p > 0.25 && p < 0.7) {
            const q = (p - 0.25) / 0.45;
            for (let j = 0; j < 14; j++) { const a = -Math.PI / 2 + (hash(j, 1) - 0.5) * 0.9; const rr = q * (18 + hash(j, 2) * 16); put(hash(j, 3) > 0.5 ? ':' : '.', whale.x - 8 + Math.cos(a) * rr, y - 10 + Math.sin(a) * rr + q * q * 10, 225, 235, 255, (1 - q) * 0.8); }
        }
    }
    // little fish that flip out of the water near the island
    const fish = []; let nextFish = 5;
    function drawFish(t) {
        if (reduce) return;
        if (t > nextFish) { fish.push({ x: W * (0.05 + Math.random() * 0.5), y: HZ + 14 + Math.random() * 60, t0: t, dir: Math.random() < 0.5 ? 1 : -1 }); nextFish = t + 3 + Math.random() * 5; }
        font(8);
        for (let i = fish.length - 1; i >= 0; i--) {
            const f = fish[i], p = (t - f.t0) / 0.8; if (p > 1.4) { fish.splice(i, 1); continue; }
            if (p <= 1) font(11); put(f.dir > 0 ? '><>' : '<><', f.x + f.dir * p * 26, f.y - Math.sin(Math.PI * p) * 18, 200, 225, 255, 0.85);
            if (p > 0.9) { const k = (p - 0.9) / 0.5; put('°', f.x + f.dir * 26, f.y - k * 6, 220, 235, 255, 1 - k); put('~', f.x + f.dir * 26, f.y + 1, 220, 235, 255, 0.6 * (1 - k)); }
        }
    }
    // a buoy with a red light, rocking on the swell
    function drawBuoy(t, ang) {
        const x = W * (narrow ? 0.78 : 0.56), y = HZ + (H - HZ) * 0.2 + Math.sin(t * 1.2) * 2, tilt = Math.sin(t * 1.2 + 0.7) * 0.12;
        const box = textBox(); if (box && x > box.left - 30 && x < box.right + 30 && y > box.top - 30 && y < box.bottom + 30) return;
        const bm = inBeam(x, y, ang, 0.16);
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
        font(11);
        put('/\\', 0, -26, 200, 215, 245, 0.85); put('||', 0, -17, 200, 215, 245, 0.85);
        put('[##]', 0, -7, mix(205, 255, bm), mix(95, 200, bm), mix(100, 120, bm), 0.9);
        put('~~~~~', 0, 3, 200, 225, 255, 0.5);
        const on = Math.sin(t * 2.4) > 0.55;
        if (on) { font(12); put('●', 0, -36, 255, 90, 80, 1); const g = ctx.createRadialGradient(0, -36, 0, 0, -36, 28); g.addColorStop(0, 'rgba(255,90,80,0.4)'); g.addColorStop(1, 'rgba(255,90,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -36, 28, 0, 7); ctx.fill(); }
        ctx.restore();
    }
    // fireflies around the trees at night
    const flies = Array.from({ length: 16 }, () => ({ fx: Math.random(), dy: Math.random(), p: Math.random() * 6, s: 0.3 + Math.random() * 0.6 }));
    function drawFireflies(t, pal) {
        if (pal.stars < 0.4) return;
        font(9);
        for (const f of flies) {
            const tx = W * (0.03 + f.fx * 0.27), gy = HZ - islandTop(tx);
            const x = tx + Math.sin(t * f.s + f.p) * 14, y = gy - 10 - f.dy * 40 + Math.cos(t * f.s * 1.3 + f.p) * 8;
            const a = Math.pow(Math.max(0, Math.sin(t * 1.5 * f.s + f.p * 2)), 4) * pal.stars;
            if (a < 0.05) continue;
            put('•', x, y, 255, 225, 130, a);
        }
    }
    // someone with a lantern, walking from the cottage to the lighthouse and back
    function drawWalker(t) {
        const hg = houseGeom(), x0 = hg.cx + hg.w * 0.2, x1 = LX() - 30;
        const period = 26, ph = reduce ? 0.25 : ((t % period) / period);
        const out = ph < 0.5, p = out ? ph * 2 : (1 - ph) * 2;
        const e = p * p * (3 - 2 * p), x = mix(x0, x1, e);
        const pausing = (p < 0.08 || p > 0.92);
        const y = HZ - islandTop(x) - 1, step = pausing || reduce ? 0 : Math.sin(t * 7) * 1.2;
        font(10);
        put('o', x, y - 22, 225, 232, 250, 0.95);
        put('|', x, y - 13, 225, 232, 250, 0.95);
        put(step > 0 ? '/\\' : '||', x, y - 4, 225, 232, 250, 0.9);
        const lx = x + (out ? 7 : -7), ly = y - 11 + Math.abs(step) * 0.5;
        put('*', lx, ly, 255, 214, 130, 1);
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 26); g.addColorStop(0, 'rgba(255,210,120,0.3)'); g.addColorStop(1, 'rgba(255,210,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 26, 0, 7); ctx.fill();
    }

    // ---------- frame ----------
    let last = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        if (narrow && now - last < 32) return; // phones: about 30fps
        last = now;
        const t = now / 1000;
        mouse.sx += (mouse.x - mouse.sx) * 0.12; mouse.sy += (mouse.y - mouse.sy) * 0.12;
        flare *= 0.96;
        const pal = typeof getSkyPalette === 'function' ? getSkyPalette() : { sky: ['#0A0B0F', '#0F1B4A', '#1E3F9E'], ocean: '#0C1228', stars: 1, day: 0 };
        const ang = beamAngle();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lastFont = '';
        drawSky(pal, t);
        drawMeteors(pal);
        drawSea(pal, t, ang);
        drawWhale(t); drawBuoy(t, ang); drawFish(t); drawDolphins(t, ang);
        drawFog(t);
        drawIsland(pal, t, ang);
        drawFireflies(t, pal); drawWalker(t);
        drawLighthouse(pal, t, ang);
        drawBoat(t, ang);
        drawBeam(ang);
        drawSnow(t);
        // bloom: a blurred, brightened copy of the frame added back on top
        gctx.setTransform(1, 0, 0, 1, 0, 0);
        gctx.clearRect(0, 0, glow.width, glow.height);
        gctx.filter = 'brightness(1.4) blur(2px)';
        gctx.drawImage(cv, 0, 0, glow.width, glow.height);
        gctx.filter = 'none';
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22; ctx.imageSmoothingEnabled = true;
        ctx.drawImage(glow, 0, 0, cv.width, cv.height);
        ctx.restore();
       
        // nav sweep: the beam crosses to the right and the light rises before the next page
        if (sweep) {
            const p = clamp((now - sweep.t0) / sweep.dur, 0, 1);
            ctx.fillStyle = `rgba(255, 236, 190, ${Math.max(0, p - 0.55) * 0.9})`;
            ctx.fillRect(0, 0, W, H);
            if (p >= 1 && !sweep.gone) { sweep.gone = true; location.href = sweep.href; }
        }
    }

    // ---------- interactions ----------
    addEventListener('click', (e) => {
        const lx = LX(), ly = TOP() + 22;
        if (Math.hypot(e.clientX - lx, e.clientY - ly) < 40) { flare = 1; }
    });
    document.querySelectorAll('.simple-nav a').forEach((a) => {
        a.addEventListener('click', (e) => {
            if (reduce || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            const lx = LX(), ly = TOP() + 4, r = a.getBoundingClientRect();
            sweep = { t0: performance.now(), dur: 650, from: beamAngle(), to: Math.atan2(r.top + r.height / 2 - ly, r.left + r.width / 2 - lx) - 0.02, href: a.href };
        });
    });
    addEventListener('pageshow', () => { sweep = null; });

    layout();
    requestAnimationFrame(frame);
})();
