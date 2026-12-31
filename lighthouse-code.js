// The lighthouse, made of code: the tower is built from characters, shaded like a lit cylinder,
// with two darker bands, a railed gallery and a gold lantern. Characters quietly change now and then,
// and the side facing the beam picks up warm light. The rest of the scene stays as it is.
// Uses effects.js globals: ctx, lhX, lhTopY, lhBaseY, mouse, W, H.
(function () {
    const RAMP = ' .:-=+*#%@';
    const CELLW = 5.5, CELLH = 7;
    const glyphs = new Map(); // cell -> { ch, next }
    const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function pick(level, key, t) {
        // a stable character for this cell that occasionally flickers to a neighbour in the ramp
        let g = glyphs.get(key);
        if (!g || (!reduce && t > g.next)) {
            const j = Math.random() < 0.7 ? 0 : (Math.random() < 0.5 ? -1 : 1);
            g = { off: j, next: t + 0.6 + Math.random() * 3 };
            glyphs.set(key, g);
        }
        const i = Math.max(1, Math.min(RAMP.length - 1, Math.round(level * (RAMP.length - 1)) + g.off));
        return RAMP[i];
    }

    window.drawLighthouseCode = function (time) {
        const t = typeof time === 'number' ? time : performance.now() / 1000;
        const x = lhX(), topY = lhTopY(), baseY = lhBaseY() - 18;
        const botW = 96, topW = 50;
        const galY = topY + 30, lanternTop = topY + 2;
        const left = Math.floor(x - botW / 2 - 20), top = Math.floor(topY - 30);
        const w = botW + 40, h = Math.ceil(baseY - top + 2);
        const dpr = Math.min(devicePixelRatio || 1, 2);
        if (layer.width !== w * dpr || layer.height !== h * dpr) { layer.width = w * dpr; layer.height = h * dpr; }
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lctx.clearRect(0, 0, w, h);
        lctx.font = `600 ${CELLH + 1}px ui-monospace, "SF Mono", Menlo, monospace`;
        lctx.textAlign = 'center'; lctx.textBaseline = 'middle';

        // which way the beam points, so that side of the tower warms up
        const ang = Math.atan2(mouse.y - (topY + 14), mouse.x - x);
        const beamSide = Math.cos(ang); // -1 left, +1 right

        // tower body
        for (let y = galY + 4; y < baseY; y += CELLH) {
            const u = (y - galY) / (baseY - galY);
            const half = (topW + (botW - topW) * u) / 2;
            const cols = Math.max(2, Math.floor((half * 2) / CELLW));
            const band = (u > 0.28 && u < 0.38) || (u > 0.6 && u < 0.7);
            for (let c = 0; c < cols; c++) {
                const s = (c + 0.5) / cols * 2 - 1; // -1..1 across the tower
                const cx = x + s * half * 0.96;
                // cylinder shading lit from the moon (upper right) plus a little from the beam side
                const lit = Math.max(0, Math.sqrt(1 - s * s) * 0.75 + s * 0.25);
                const warm = Math.max(0, s * beamSide) * 0.6;
                let level = 0.25 + lit * 0.65 + warm * 0.15;
                if (band) level *= 0.45;
                const ch = pick(level, `${c}|${Math.round(u * 400)}`, t);
                const a = 0.35 + level * 0.65;
                const r = Math.round(170 + warm * 70), g = Math.round(195 + warm * 20), b = Math.round(240 - warm * 110);
                lctx.fillStyle = band ? `rgba(120, 140, 190, ${a})` : `rgba(${r}, ${g}, ${b}, ${a})`;
                lctx.fillText(ch, cx - left, y - top);
            }
        }
        // the door
        lctx.fillStyle = 'rgba(232, 200, 112, 0.55)';
        lctx.fillText('n', x - left, baseY - top - 8);

        // gallery: a railing of bars, then a ledge
        const gw = topW + 26;
        lctx.fillStyle = 'rgba(190, 210, 245, 0.85)';
        for (let gx = -gw / 2; gx <= gw / 2; gx += CELLW) lctx.fillText('=', x + gx - left, galY - top);
        lctx.fillStyle = 'rgba(160, 185, 230, 0.7)';
        for (let gx = -gw / 2 + 3; gx <= gw / 2 - 3; gx += CELLW) lctx.fillText('|', x + gx - left, galY - CELLH - top);

        // lantern room: gold characters that breathe with the turning light
        const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
        const lw = topW * 0.9;
        for (let ly = lanternTop; ly < galY - CELLH; ly += CELLH * 0.9) {
            for (let lx2 = -lw / 2 + CELLW / 2; lx2 < lw / 2; lx2 += CELLW) {
                const s = Math.abs(lx2) / (lw / 2);
                lctx.fillStyle = `rgba(255, ${Math.round(220 - s * 30)}, ${Math.round(140 - s * 40)}, ${(0.95 - s * 0.35) * pulse})`;
                lctx.fillText(s < 0.35 ? '@' : '*', x + lx2 - left, ly - top);
            }
        }
        // the cap and its finial
        lctx.fillStyle = 'rgba(190, 210, 245, 0.85)';
        for (let k = 0; k < 4; k++) { lctx.fillText('/', x - 6 - k * 6 - left, lanternTop - 5 - (3 - k) * 4 + 6 - top); lctx.fillText('\\', x + 6 + k * 6 - left, lanternTop - 5 - (3 - k) * 4 + 6 - top); }
        lctx.fillText('^', x - left, lanternTop - 12 - top);
        lctx.fillText('|', x - left, lanternTop - 20 - top);

        // put it on the scene: a soft glow first, then the sharp characters
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.5;
        ctx.filter = 'blur(6px)';
        ctx.drawImage(layer, left, top, w, h);
        ctx.restore();
        ctx.drawImage(layer, left, top, w, h);

        // warm glow around the lantern, as before
        const gl = ctx.createRadialGradient(x, topY + 14, 2, x, topY + 14, 38);
        gl.addColorStop(0, `rgba(232, 200, 112, ${0.35 * pulse})`);
        gl.addColorStop(1, 'rgba(232, 200, 112, 0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, topY + 14, 38, 0, Math.PI * 2); ctx.fill();
    };
})();
