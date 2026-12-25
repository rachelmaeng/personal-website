// A living drawing: one of the colored-pencil drawings (same style as the cabin) fills the screen,
// and the parts that would move in real life do: the sea ripples, stars twinkle, smoke drifts,
// the boat rides the water, the lantern flickers. Optional beam that follows the cursor (homepage).
// Usage: livingDrawing({ src, w, h, horizon, lantern:[x,y], boat:[x,y,w,h], chimney:[x,y], moon:[x,y,r], beam:true })
// All coordinates are pixels of the drawing. Needs sky-extras.js for shooting stars.
function livingDrawing(o) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cv = document.getElementById('constellation-canvas');
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const img = new Image();
    img.src = o.src;
    let s = 1, ox = 0, oy = 0, W = 0, H = 0, boatCv = null;

    function layout() {
        W = innerWidth; H = innerHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        s = Math.max(W / o.w, H / o.h);
        const focus = W < 768 ? (o.mobileFocus ?? 0.42) : 0.5;
        ox = Math.min(0, Math.max(W - o.w * s, W / 2 - o.w * s * focus));
        oy = Math.min(0, Math.max(H - o.h * s, H * (o.vFocus ?? 0.5) - o.h * s * (o.vFocus ?? 0.5)));
        if (o.moon) {
            const m = document.getElementById('moon-link');
            if (m) { m.style.left = (X(o.moon[0]) - 25) + 'px'; m.style.top = (Y(o.moon[1]) - 25) + 'px'; }
        }
    }
    const X = (x) => ox + x * s, Y = (y) => oy + y * s;
    addEventListener('resize', layout);
    layout();

    // the boat, cut out with soft edges so it can ride the waves without a visible box
    function makeBoat() {
        if (!o.boat) return;
        const [bx, by, bw, bh] = o.boat;
        boatCv = document.createElement('canvas');
        boatCv.width = bw; boatCv.height = bh;
        const b = boatCv.getContext('2d');
        b.drawImage(img, bx, by, bw, bh, 0, 0, bw, bh);
        b.globalCompositeOperation = 'destination-in';
        const g = b.createRadialGradient(bw / 2, bh * 0.55, Math.min(bw, bh) * 0.25, bw / 2, bh * 0.55, Math.max(bw, bh) * 0.55);
        g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
        b.fillStyle = g; b.fillRect(0, 0, bw, bh);
    }

    // twinkles: soft round glints scattered over the sky (no boxes)
    const twinkles = Array.from({ length: o.twinkles ?? 45 }, () => ({
        x: Math.random(), y: Math.random() * 0.9, r: 1.2 + Math.random() * 2.2, p: Math.random() * 6, sp: 0.6 + Math.random() * 1.6,
    }));
    const puffs = []; let nextPuff = 0;
    const mouse = { x: W * 0.72, y: H * 0.8 };
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

    function frame(now) {
        const t = now / 1000;
        if (!img.complete || !img.naturalWidth) return requestAnimationFrame(frame);
        if (o.boat && !boatCv) makeBoat();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const hz = o.horizon + 3;

        // sky and land stay put
        ctx.drawImage(img, 0, 0, o.w, hz, X(0), Y(0), o.w * s, hz * s);
        // the sea: thin bands slide side to side, more toward the front, so the water rolls
        const band = 2;
        for (let y = hz; y < o.h; y += band) {
            const d = (y - hz) / (o.h - hz);
            const amp = reduce ? 0 : (0.8 + d * 6);
            const dx = Math.sin(y * 0.06 - t * 1.0) * amp + Math.sin(y * 0.017 + t * 0.55) * amp * 0.7;
            ctx.drawImage(img, 0, y, o.w, band + 1, X(0) + dx * s - 8, Y(y), o.w * s + 16, (band + 1) * s);
        }
        // the boat stays still, so the water right around it doesn't tear
        if (boatCv) {
            const [bx, by, bw, bh] = o.boat;
            const bob = 0, tilt = 0; // the boat stays put: moving its cut-out looked pasted on
            ctx.save();
            ctx.translate(X(bx + bw / 2), Y(by + bh * 0.8 + bob));
            ctx.rotate(tilt);
            ctx.drawImage(boatCv, -bw / 2 * s, -bh * 0.8 * s, bw * s, bh * s);
            ctx.restore();
        }

        // twinkling stars
        const vis = o.starVis ?? 1;
        ctx.save(); ctx.globalCompositeOperation = 'screen';
        for (const k of twinkles) {
            const a = Math.pow(Math.max(0, Math.sin(t * k.sp + k.p)), 6) * vis;
            if (a < 0.04) continue;
            const x = X(k.x * o.w), y = Y(k.y * hz * 0.92), r = k.r * Math.max(1, s);
            const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.5);
            g.addColorStop(0, `rgba(255, 246, 215, ${a})`); g.addColorStop(0.3, `rgba(255, 240, 200, ${a * 0.4})`); g.addColorStop(1, 'rgba(255,240,200,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.5, 0, 7); ctx.fill();
        }
        // moon glow breathing
        if (o.moon) {
            const [mx, my, mr] = o.moon, b = 0.5 + 0.5 * Math.sin(t * 0.6);
            const g = ctx.createRadialGradient(X(mx), Y(my), mr * s * 0.8, X(mx), Y(my), mr * s * (2.2 + b * 0.4));
            g.addColorStop(0, `rgba(255, 236, 170, ${0.12 + b * 0.06})`); g.addColorStop(1, 'rgba(255, 236, 170, 0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X(mx), Y(my), mr * s * 3, 0, 7); ctx.fill();
        }
        ctx.restore();

        // chimney smoke: soft drifting wisps
        if (o.chimney && !reduce) {
            if (t > nextPuff) { puffs.push({ born: t, drift: 0.6 + Math.random() * 0.6 }); nextPuff = t + 0.8 + Math.random() * 0.5; }
            for (let i = puffs.length - 1; i >= 0; i--) {
                const p = puffs[i], age = t - p.born, life = 6;
                if (age > life) { puffs.splice(i, 1); continue; }
                const k = age / life;
                const x = X(o.chimney[0] + Math.sin(age * 0.8) * 4 + age * 6 * p.drift), y = Y(o.chimney[1] - age * 13);
                const r = (3 + k * 14) * s;
                const g = ctx.createRadialGradient(x, y, 0, x, y, r);
                g.addColorStop(0, `rgba(220, 220, 228, ${(1 - k) * 0.32})`); g.addColorStop(1, 'rgba(215,215,220,0)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
            }
        }

        // shooting stars
        if (!reduce && vis > 0.2 && typeof drawShootingStars === 'function') drawShootingStars(ctx, W, Y(o.horizon) * 0.8, vis);

        // lantern, and the beam on the homepage
        if (o.lantern) {
            const lx = X(o.lantern[0]), ly = Y(o.lantern[1]);
            ctx.save(); ctx.globalCompositeOperation = 'screen';
            if (o.beam) {
                const ang = Math.atan2(mouse.y - ly, mouse.x - lx), half = 0.16, len = Math.max(W, H) * 1.6;
                const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.6);
                g.addColorStop(0, 'rgba(255, 226, 150, 0.45)'); g.addColorStop(0.3, 'rgba(255, 220, 140, 0.14)'); g.addColorStop(1, 'rgba(255, 220, 140, 0)');
                ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len, ang - half, ang + half); ctx.closePath();
                ctx.fillStyle = g; ctx.fill();
                const c = ctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.35);
                c.addColorStop(0, 'rgba(255, 244, 210, 0.3)'); c.addColorStop(1, 'rgba(255, 244, 210, 0)');
                ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len, ang - half * 0.4, ang + half * 0.4); ctx.closePath();
                ctx.fillStyle = c; ctx.fill();
            }
            const fl = 0.9 + Math.sin(t * 8) * 0.05 + Math.sin(t * 21) * 0.04;
            const r = (o.lanternGlow ?? 40) * s * fl;
            const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
            lg.addColorStop(0, 'rgba(255, 228, 150, 0.6)'); lg.addColorStop(1, 'rgba(255, 228, 150, 0)');
            ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, r, 0, 7); ctx.fill();
            ctx.restore();
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

// Which drawing for the hour in Austin: sunset around dawn and dusk, the deep night otherwise
// (the bright day drawing was too much, she likes it darkish all day).
function drawingTime() {
    const h = typeof austinHour === 'function' ? austinHour() : 22;
    return ((h >= 17.5 && h < 20.5) || (h >= 5.5 && h < 7.5)) ? 'dusk' : 'night';
}
