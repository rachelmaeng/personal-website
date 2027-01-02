// Shared pieces for everything drawn in characters on the inner pages, matching the homepage's lighthouse3d.js:
// the same character ramp, type, colors, sky, sea, lighthouse and bloom.
// Load after sky-extras.js. CodeKit.pen(ctx) gives a drawing pen for any canvas.
const CodeKit = (() => {
    const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
    const RAMP = ' .,:-=+*#%@';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mix = (a, b, t) => a + (b - a) * t;
    function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
    function noise(x, y) {
        const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
    }
    // brightness 0..1 to a character; each cell (a, b) now and then flickers one step up or down
    function glyph(level, a, b, t) {
        const h = hash(a * 0.73 + 5, b * 1.31 + 9), n = reduce ? 0 : Math.floor(t / (1 + h * 4) + h * 9);
        const o = hash(a + n * 3.7, b - n * 1.9), step = o < 0.75 ? 0 : o < 0.875 ? -1 : 1;
        return RAMP[clamp(Math.round(level * (RAMP.length - 1)) + step, 1, RAMP.length - 1)];
    }
    function rgb(c) {
        if (c[0] === '#') { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
        return c.match(/\d+/g).slice(0, 3).map(Number);
    }
    function inPoly(pts, x, y) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i], [xj, yj] = pts[j];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
    }

    function pen(ctx) {
        let last = '';
        const P = {
            ctx,
            reset() { last = ''; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; },
            font(px) { const f = `600 ${px.toFixed(1)}px ${MONO}`; if (f !== last) { ctx.font = f; last = f; } },
            put(ch, x, y, r, g, b, a) {
                if (a < 0.02 || ch === ' ') return;
                ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(2)})`;
                ctx.fillText(ch, x, y);
            },
            // characters along a line, each following its direction
            line(x0, y0, x1, y1, step, c, a, ch) {
                const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / step));
                const deg = ((Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI) + 180) % 180;
                const k = ch || (deg < 22 || deg > 158 ? '-' : deg < 68 ? '\\' : deg < 112 ? '|' : '/');
                for (let i = 0; i <= n; i++) P.put(k, mix(x0, x1, i / n), mix(y0, y1, i / n), c[0], c[1], c[2], a);
            },
            box(x, y, w, h, step, c, a) {
                P.line(x + step, y, x + w - step, y, step, c, a, '-'); P.line(x + step, y + h, x + w - step, y + h, step, c, a, '-');
                P.line(x, y + step, x, y + h - step, step * 1.25, c, a, '|'); P.line(x + w, y + step, x + w, y + h - step, step * 1.25, c, a, '|');
                for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) P.put('+', cx, cy, c[0], c[1], c[2], a);
            },
            // call fn(x, y, column, row) for every character cell in a rectangle
            cells(x, y, w, h, cw, ch, fn) {
                const nx = Math.max(1, Math.floor(w / cw)), ny = Math.max(1, Math.floor(h / ch)), sx = w / nx, sy = h / ny;
                for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) fn(x + (i + 0.5) * sx, y + (j + 0.5) * sy, i, j, nx, ny);
            },
            glowAt(x, y, r, c, a) {
                const g = ctx.createRadialGradient(x, y, 0, x, y, r);
                g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
            },
        };
        return P;
    }

    // how strongly the beam from lamp (lx, ly) at angle ang lights the point (x, y)
    function inBeam(lx, ly, x, y, ang, width) {
        let d = Math.abs(Math.atan2(y - ly, x - lx) - ang); if (d > Math.PI) d = 2 * Math.PI - d;
        return clamp(1 - d / width, 0, 1);
    }

    // the same sky of stars on every page, so it stays put as you move between tabs
    const STARS = Array.from({ length: 190 }, (_, i) => ({ x: hash(i, 1), y: hash(i, 2) * 0.94, s: hash(i, 3), p: hash(i, 4) * 6, sp: 0.5 + hash(i, 5) * 1.6 }));
    function stars(P, W, HZ, vis, t, calm) {
        const n = W < 768 ? 90 : STARS.length;
        for (let i = 0; i < n; i++) {
            const s = STARS[i], x = s.x * W, y = s.y * HZ, w = Math.sin(t * s.sp + s.p), c = calm(x, y);
            if (s.s > 0.45 && c < 0.6) continue; // only the faintest dots behind words
            const tw = reduce ? 0.7 : 0.5 + 0.5 * w, peak = reduce ? 0 : Math.pow(Math.max(0, w), 12);
            P.font(6 + s.s * 6 + peak * 5);
            P.put(s.s > 0.8 ? (peak > 0.4 ? '*' : '+') : s.s > 0.45 ? '·' : '.', x, y, 225, 232, 255, (0.25 + 0.75 * tw) * vis * (0.4 + s.s * 0.6) * c);
        }
    }

    // the moon at its real phase tonight
    function moon(P, mx, my, mr, t, size = 6.5) {
        P.glowAt(mx, my, mr * 4.5, '230,225,200', 0.15);
        const days = (Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000, phase = (days % 29.53058867) / 29.53058867;
        const lit = Math.cos(phase * Math.PI * 2), side = phase < 0.5 ? 1 : -1, k = size / 6.5;
        P.font(size);
        for (let yy = -mr; yy <= mr; yy += 5.5 * k) for (let xx = -mr; xx <= mr; xx += 4.2 * k) {
            if (Math.hypot(xx, yy) > mr) continue;
            const nx = xx / mr, nz = Math.sqrt(Math.max(0, 1 - nx * nx - (yy / mr) ** 2));
            const shade = clamp((nx * side * Math.sqrt(1 - lit * lit) + nz * -lit + 0.15) * 1.6, 0, 1);
            const crater = noise(nx * 5 + 3, (yy / mr) * 5) > 0.66 ? 0.72 : 1;
            if (shade < 0.08) P.put('.', mx + xx, my + yy, 120, 130, 160, 0.26);
            else P.put(glyph(shade * crater, xx, yy, t), mx + xx, my + yy, 245, 238, 210, 0.55 + 0.45 * shade);
        }
    }

    // perspective rows of wave characters with the moon's path and the beam on them
    function sea(P, { x0 = 0, W, HZ, H, t, rows, moonX, moonVis = 1, beam, calm = () => 1, size = 1 }) {
        for (let k = 0; k < rows; k++) {
            const q = (k + 1) / rows, y = HZ + 3 + (H - HZ) * Math.pow(q, 1.5), z = 1 / (0.05 + q);
            const fs = (5.5 + q * 7) * size, cw = fs * 0.8;
            P.font(fs);
            for (let x = x0; x < x0 + W + cw; x += cw) {
                const wx = (x - x0 - W / 2) / (cw * 1.2);
                const h = Math.sin(wx * 0.55 + t * 0.9 + z * 0.8) * 0.5 + Math.sin(wx * 0.23 - t * 0.6 + z * 1.9) * 0.35 + (noise(wx * 0.3 + t * 0.2, z * 0.7) - 0.5) * 0.6;
                const lv = clamp(0.2 + h * 0.45, 0, 1);
                const mp = moonX == null ? 0 : Math.max(0, 1 - Math.abs(x - moonX - Math.sin(t * 0.7 + k) * 6) / ((16 + q * 90) * size)) * moonVis;
                const b = beam ? beam(x, y) : 0;
                const bright = clamp(lv * 0.5 + mp * (0.5 + 0.5 * Math.max(0, h)) + b * 0.7, 0, 1);
                if (bright < 0.2) continue;
                P.put(bright > 0.75 ? '~' : bright > 0.5 ? '=' : bright > 0.3 ? '-' : '.', x, y,
                    Math.min(255, mix(110, 255, b) + mp * 110), Math.min(255, mix(140, 225, b) + mp * 85), Math.min(255, mix(200, 150, b) + mp * 10),
                    (0.2 + bright * 0.7) * (0.55 + q * 0.45) * calm(x, y));
            }
        }
    }

    // the homepage's 3D tower at any size: lx is its center, baseY its foot, s its scale (1 = homepage)
    const LAMP_UP = (s, tall) => (tall + 20) * s;
    function lighthouse(P, { lx, baseY, s, tall = 320, t, ang, yaw, flare = 0, small = 1 }) {
        const ctx = P.ctx, galY = baseY - tall * s, topY = galY - 42 * s, lanternTop = topY + 12 * s;
        const rBot = 34 * s, rTop = 21 * s, pitch = 0.16, lightA = 0.7 - yaw, lampA = Math.cos(ang) > 0 ? 0.9 : -0.9;
        const fs = 8.2 * small, CH = 7 * small, CW = 5.2 * small, bm = (x, y) => inBeam(lx, topY + 20 * s, x, y, ang, 0.14);
        const gR = rTop + 11 * s, posts = Math.max(10, Math.round(24 * Math.min(1, s * 1.3)));
        const rail = (front) => {
            for (let i = 0; i < posts; i++) {
                const va = (i / posts) * Math.PI * 2 - yaw, z = Math.cos(va);
                if ((z > 0) !== front) continue;
                const x = lx + Math.sin(va) * gR, y = galY + z * gR * Math.sin(pitch), a = front ? 0.8 : 0.55;
                P.put('|', x, y - 6 * s, 190, 210, 245, a); P.put('=', x, y, 190, 210, 245, a);
            }
        };
        P.font(fs); rail(false);
        for (let y = galY + 4 * s; y < baseY; y += CH) {
            const u = (y - galY) / (baseY - galY), r = mix(rTop, rBot, u), cols = Math.max(3, Math.round((r * 2) / CW));
            const band = (u > 0.22 && u < 0.33) || (u > 0.55 && u < 0.66);
            for (let c = 0; c < cols; c++) {
                const q = ((c + 0.5) / cols) * 2 - 1, phi = Math.asin(q), x = lx + q * r, world = phi + yaw;
                const wb = bm(x, y), lv = clamp(Math.cos(phi - lightA) * 0.62 + 0.18 + Math.pow(Math.abs(q), 6) * 0.15 + wb * 0.3, 0.05, 1);
                const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), hw = CH / (baseY - galY) * 0.9;
                if ([0.2, 0.45, 0.72].some((wu) => Math.abs(u - wu) < Math.max(0.03, hw * 0.6)) && Math.abs(wrap(world - 0.3)) < 0.25 / Math.min(1, s * 1.6) && Math.cos(phi) > 0.2) { P.put('▪', x, y, 255, 205, 120, 0.9); continue; }
                const [r0, g0, b0] = band ? [215, 110, 115] : [195, 212, 245];
                P.put(glyph(lv, c, Math.round(u * 300), t), x, y, mix(r0, 255, wb), mix(g0, 210, wb), mix(b0, 140, wb), 0.3 + lv * 0.7);
            }
        }
        const lR = rTop * 0.78, pulse = (0.82 + 0.18 * Math.sin(t * 2.2)) * (1 + flare * 0.8);
        for (let y = lanternTop; y < galY - 4 * s; y += 6 * small) {
            const cols = Math.max(2, Math.round((lR * 2) / (5 * small)));
            for (let c = 0; c < cols; c++) {
                const q = ((c + 0.5) / cols) * 2 - 1, lamp = clamp(0.35 + 0.65 * Math.cos(Math.asin(q) - lampA * 0.6), 0, 1);
                P.put(lamp > 0.75 ? '@' : lamp > 0.5 ? '*' : '+', lx + q * lR, y, 255, mix(185, 235, lamp), mix(90, 160, lamp), Math.min(1, (0.45 + lamp * 0.55) * pulse));
            }
        }
        for (let y = topY - 6 * s; y < lanternTop; y += 5.5 * small) {
            const u = (y - (topY - 6 * s)) / (lanternTop - topY + 6 * s), r = lR * 1.25 * u + 1, cols = Math.max(1, Math.round((r * 2) / (5 * small)));
            for (let c = 0; c < cols; c++) {
                const q = cols === 1 ? 0 : ((c + 0.5) / cols) * 2 - 1, lv = clamp(Math.cos(Math.asin(q) - lightA) * 0.6 + 0.25, 0.1, 1);
                P.put(glyph(lv, c, Math.round(u * 20), t), lx + q * r, y, 180, 200, 235, 0.35 + lv * 0.6);
            }
        }
        P.put('|', lx, topY - 11 * s, 190, 210, 245, 0.8);
        rail(true);
        P.glowAt(lx, topY + 22 * s, (70 + flare * 60) * Math.max(0.5, s), '255,214,130', 0.34 * Math.min(1.3, pulse));
        if (flare > 0.05) for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, rr = ((1 - flare) * 90 + 14) * Math.max(0.5, s); P.put('*', lx + Math.cos(a) * rr, topY + 22 * s + Math.sin(a) * rr * 0.8, 255, 226, 150, flare); }
        return { x: lx, y: topY + 22 * s };
    }

    function beam(P, { lx, ly, ang, len, strength = 1, half = 0.15 }) {
        const ctx = P.ctx;
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, len);
        g.addColorStop(0, `rgba(255,226,150,${0.4 * strength})`); g.addColorStop(0.3, `rgba(255,220,140,${0.12 * strength})`); g.addColorStop(1, 'rgba(255,220,140,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len, ang - half, ang + half); ctx.closePath(); ctx.fill();
        const c = ctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.55);
        c.addColorStop(0, `rgba(255,244,210,${0.28 * strength})`); c.addColorStop(1, 'rgba(255,244,210,0)');
        ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len * 0.6, ang - half * 0.4, ang + half * 0.4); ctx.closePath(); ctx.fill();
        ctx.restore();
    }

    // bloom: a blurred, brightened copy of the frame added back on top, as on the homepage
    function bloom(cv, ctx, glow, amount = 0.22) {
        const w = Math.ceil(cv.width / 6), h = Math.ceil(cv.height / 6);
        if (glow.width !== w || glow.height !== h) { glow.width = w; glow.height = h; }
        const g = glow.getContext('2d');
        g.clearRect(0, 0, w, h); g.filter = 'brightness(1.4) blur(1.6px)'; g.drawImage(cv, 0, 0, w, h); g.filter = 'none';
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = amount;
        ctx.drawImage(glow, 0, 0, cv.width, cv.height); ctx.restore();
    }

    // run fn(seconds) at up to fps; for people who prefer less motion time stands still and only the cursor's light moves
    function loop(fn, fps = 30) {
        let last = -1e9; const gap = 1000 / fps - 3;
        requestAnimationFrame(function f(now) { requestAnimationFrame(f); if (now - last < gap) return; last = now; fn(reduce ? 0 : now / 1000, now); });
    }

    return { MONO, RAMP, reduce, clamp, mix, hash, noise, glyph, rgb, inPoly, pen, inBeam, stars, moon, sea, lighthouse, LAMP_UP, beam, bloom, loop };
})();
