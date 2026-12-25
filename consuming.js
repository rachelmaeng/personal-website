// Consuming: a boat cabin. Each object opens a close-up: tape deck, corkboard, old computer, recipe book.

const SONGS = [
    ["Knockin' on Heaven's Door", "Guns N' Roses", "https://open.spotify.com/track/4JiEyzf0Md7KEFFGWDDdCr", "https://i.scdn.co/image/ab67616d00001e0292d21aef6c0d288cc4c05973"],
    ["Uptown Girl", "Billy Joel", "https://open.spotify.com/track/5zA8vzDGqPl2AzZkEYQGKh", "https://i.scdn.co/image/ab67616d00001e0229c68eb2726f08eca5ba8613"],
    ["Sleepyhead", "Passion Pit", "https://open.spotify.com/track/4prEPl61C8qZpeo3IkYSMl", "https://i.scdn.co/image/ab67616d00001e023437e8bbed340ca556c42c04"],
    ["Under Pressure", "Queen & David Bowie", "https://open.spotify.com/track/2fuCquhmrzHpu5xcA1ci9x", "https://i.scdn.co/image/ab67616d00001e02a1e05e1048e2cf2737adf742"],
    ["Southern Nights", "Glen Campbell", "https://open.spotify.com/track/7kv7zBjMtVf0eIJle2VZxn", "https://i.scdn.co/image/ab67616d00001e02461762c15f05e141fe6f3097"],
    ["Layla", "Derek & The Dominos", "https://open.spotify.com/track/2kkvB3RNRzwjFdGhaUA0tz", "https://i.scdn.co/image/ab67616d00001e02fbcaf7402f38faac27610efc"],
    ["November Rain", "Guns N' Roses", "https://open.spotify.com/track/3YRCqOhFifThpSRFJ1VWFM", "https://i.scdn.co/image/ab67616d00001e02e44963b8bb127552ac761873"],
    ["Pas de Deux", "Tchaikovsky", "https://open.spotify.com/track/2oF4mu55DPVyKqV5KGvB8s", "https://i.scdn.co/image/ab67616d00001e02388d94cc6a144675cf482e1b"],
];

const FILMS = {
    favorites: [
        ["Inglourious Basterds", "Quentin Tarantino, 2009", "https://www.imdb.com/title/tt0361748/", "https://image.tmdb.org/t/p/w342/7sfbEnaARXDDhKm0CZ7D7uc2sbo.jpg"],
        ["The Boy and the Heron", "Hayao Miyazaki, 2023", "https://www.imdb.com/title/tt6587046/", "https://image.tmdb.org/t/p/w342/f4oZTcfGrVTXKTWg157AwikXqmP.jpg"],
        ["The Godfather", "Francis Ford Coppola, 1972", "https://www.imdb.com/title/tt0068646/", "https://image.tmdb.org/t/p/w342/3bhkrj58Vtu7enYsRolD1fZdja1.jpg"],
        ["American Sniper", "Clint Eastwood, 2014", "https://www.imdb.com/title/tt2179136/", "https://image.tmdb.org/t/p/w342/i1U46OwMc6vlm7OoSUKfqUH615e.jpg"],
        ["Sunny", "Kang Hyeong-cheol, 2011", "https://www.imdb.com/title/tt1937339/", "https://image.tmdb.org/t/p/w342/m21yedsv5rGNmvOU0X9ARvxC0XM.jpg"],
        ["Scarface", "Brian De Palma, 1983", "https://www.imdb.com/title/tt0086250/", "https://image.tmdb.org/t/p/w342/iQ5ztdjvteGeboxtmRdXEChJOHh.jpg"],
    ],
    recent: [
        ["Gladiator", "Ridley Scott, 2000", "https://www.imdb.com/title/tt0172495/", "https://image.tmdb.org/t/p/w342/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg"],
        ["Taxi Driver", "Martin Scorsese, 1976", "https://www.imdb.com/title/tt0075314/", "https://image.tmdb.org/t/p/w342/ekstpH614fwDX8DUln1a2Opz0N8.jpg"],
        ["Vice", "Adam McKay, 2018", "https://www.imdb.com/title/tt6266538/", "https://image.tmdb.org/t/p/w342/1gCab6rNv1r6V64cwsU4oEr649Y.jpg"],
        ["The Patriot", "Roland Emmerich, 2000", "https://www.imdb.com/title/tt0187393/", "https://image.tmdb.org/t/p/w342/fWZd815QxUCUcrWQZwUkAp9ljG.jpg"],
        ["Train Dreams", "Clint Bentley, 2024", "https://www.imdb.com/title/tt29768334/", "https://image.tmdb.org/t/p/w342/wfzYOVdafdbD1d3SxNqiBtV2Yhx.jpg"],
        ["Oldboy", "Park Chan-wook, 2003", "https://www.imdb.com/title/tt0364569/", "https://image.tmdb.org/t/p/w342/pWDtjs568ZfOTMbURQBYuT4Qxka.jpg"],
        ["Letters from Iwo Jima", "Clint Eastwood, 2006", "https://www.imdb.com/title/tt0498380/", "https://image.tmdb.org/t/p/w342/kZokxQtzMPURvijWYFuvh1fAvnv.jpg"],
    ],
};

// Muted label colors for the tapes
const LABELS = ['#E9DFC8', '#D9C3B0', '#C9D3C4', '#E3CFA4', '#CDD4DE', '#E6C9C3', '#D8D0E2', '#E9DFC8'];

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

// ===== Tape deck =====
let current = -1;
const rack = document.getElementById('tapeRack');
rack.innerHTML = SONGS.map((s, i) => `
    <button class="cassette cassette-small" style="--label:${LABELS[i % LABELS.length]}; --tilt:${[-2, 1.5, -1, 2, -1.5, 1, -2.5, 1.8][i % 8]}deg" data-i="${i}" aria-label="${esc(s[0])} by ${esc(s[1])}">
        <span class="cassette-label"><span class="label-title">${esc(s[0])}</span></span>
        <span class="cassette-reels"><span class="reel"></span><span class="tape-window"></span><span class="reel"></span></span>
    </button>`).join('');
rack.addEventListener('click', (e) => {
    const b = e.target.closest('.cassette-small');
    if (b) insertTape(+b.dataset.i);
});

function insertTape(i) {
    if (i === current) return;
    current = (i + SONGS.length) % SONGS.length;
    const [title, artist, url, art] = SONGS[current];
    const tape = document.getElementById('deckTape');
    const deck = document.getElementById('deck');
    tape.classList.remove('inserting');
    void tape.offsetWidth;
    tape.style.setProperty('--label', LABELS[current % LABELS.length]);
    document.getElementById('deckTitle').textContent = title;
    document.getElementById('deckArtist').textContent = artist;
    const img = document.getElementById('deckArt');
    img.src = art;
    img.alt = title;
    document.getElementById('deckListen').href = url;
    tape.classList.add('inserting');
    deck.classList.add('playing');
    rack.querySelectorAll('.cassette-small').forEach(b => b.classList.toggle('out', +b.dataset.i === current));
}
function tapeStep(d) { insertTape(current + d); }
insertTape(0);

// ===== Corkboard =====
const PINS = ['#C8553D', '#E8C870', '#4F7CAC', '#7FA37A', '#D98AA0'];
function showBoard(which) {
    document.querySelectorAll('.sub-tab').forEach(t => t.classList.toggle('active', t.getAttribute('onclick').includes(`'${which}'`)));
    const board = document.getElementById('corkBoard');
    board.innerHTML = FILMS[which].map((f, i) => {
        const tilt = [-3, 2, -1.5, 3, -2.5, 1.5, -2][i % 7];
        const useTape = i % 3 === 1;
        const fasten = useTape
            ? `<span class="tape" style="--tape:${tilt > 0 ? -6 : 5}deg"></span>`
            : `<span class="pushpin" style="--pin:${PINS[i % PINS.length]}"></span>`;
        return `
        <a class="poster" href="${f[2]}" target="_blank" rel="noopener" style="--tilt:${tilt}deg; --d:${i * 60}ms">
            ${fasten}
            <img src="${f[3]}" alt="${esc(f[0])}" loading="lazy">
            <span class="poster-tag"><span class="hand">${esc(f[0])}</span><small>${esc(f[1])}</small></span>
        </a>`;
    }).join('') + `
        <div class="note-card" style="--tilt:${which === 'favorites' ? 3 : -3}deg; --d:${FILMS[which].length * 60}ms">
            <span class="pushpin" style="--pin:#E8C870"></span>
            <span class="hand">${which === 'favorites' ? 'all-time favorites, no notes' : 'watched lately'}</span>
        </div>`;
}
showBoard('favorites');

const SITES = [
    ["17776", "sbnation.com", "https://www.sbnation.com/a/17776-football", "Jon Bois's story about what football looks like in the year 17776."],
    ["Spielberg OCR", "spielberg-ocr.com", "https://spielberg-ocr.com/index.html", "Catch Me If You Can, read through a machine."],
    ["Superbabies", "lesswrong.com", "https://www.lesswrong.com/posts/2uJsiQqHTjePTRqi4/superbabies-putting-the-pieces-together", "An essay on gene editing and embryo selection: putting the pieces together."],
    ["Meaningness", "meaningness.com", "https://meaningness.com/", "David Chapman's hypertext book about meaning."],
    ["Getting to Philosophy", "wikipedia.org", "https://en.wikipedia.org/wiki/Wikipedia:Getting_to_Philosophy", "Keep clicking the first link on any Wikipedia page and you end up at Philosophy."],
    ["Brutalist Websites", "brutalistwebsites.com", "https://brutalistwebsites.com/", "A gallery of raw, rough websites."],
    ["Cameron's World", "cameronsworld.net", "https://www.cameronsworld.net/", "A collage of old GeoCities pages."],
    ["Windows93", "windows93.net", "https://www.windows93.net/", "A whole fake operating system in your browser."],
    ["Typewolf", "typewolf.com", "https://www.typewolf.com/", "Fonts in the wild, and what to pair them with."],
    ["Stripe Press", "press.stripe.com", "https://press.stripe.com/", "Beautiful books about progress, from Stripe."],
];

const RECIPES = [
    ["Gyudon", "Japanese beef bowl", "justonecookbook.com", "https://www.justonecookbook.com/gyudon/"],
    ["LA Galbi", "Korean short ribs", "koreanbapsang.com", "https://www.koreanbapsang.com/la-galbi-korean-bbq-short-ribs/"],
    ["Chicken Shawarma", "", "themediterraneandish.com", "https://www.themediterraneandish.com/chicken-shawarma-recipe/"],
    ["Banana Loaf Cake", "", "allrecipes.com", "https://www.allrecipes.com/recipe/20144/banana-banana-bread/"],
    ["Cream Puffs", "homemade", "sugarspunrun.com", "https://sugarspunrun.com/cream-puffs/"],
];

// ===== Shelf: cassette spines stacked in cubbies =====
(function fillShelf() {
    const spine = ['#C8553D', '#E3CFA4', '#4F7CAC', '#7FA37A', '#D98AA0', '#E9DFC8', '#8C6BAE', '#D6A05A', '#5A6B7C', '#B7C4CC', '#2E2E33'];
    ['shelfRow1', 'shelfRow2', 'shelfRow3'].forEach((id, r) => {
        let html = '';
        for (let col = 0; col < 3; col++) {
            const n = [5, 4, 5, 3, 5, 4, 5, 5, 2][r * 3 + col];
            html += '<span class="stack">';
            for (let i = 0; i < n; i++) {
                const c = spine[(i * 4 + col * 3 + r * 5) % spine.length];
                html += `<span class="spine" style="--c:${c}; --w:${i === n - 1 && n < 5 ? 92 : 100}%"></span>`;
            }
            html += '</span>';
        }
        document.getElementById(id).innerHTML = html;
    });
})();

// ===== Old computer =====
let siteIndex = 0;
const osTabs = document.getElementById('osTabs');
osTabs.innerHTML = SITES.map((s, i) => `<button class="os-tab" role="tab" data-i="${i}">${esc(s[0])}</button>`).join('');
osTabs.addEventListener('click', (e) => { const t = e.target.closest('.os-tab'); if (t) showSite(+t.dataset.i); });
function showSite(i) {
    siteIndex = (i + SITES.length) % SITES.length;
    const [name, domain, url, blurb] = SITES[siteIndex];
    osTabs.querySelectorAll('.os-tab').forEach((t, k) => {
        t.classList.toggle('active', k === siteIndex);
        t.setAttribute('aria-selected', k === siteIndex);
    });
    osTabs.querySelector('.os-tab.active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    document.getElementById('osPage').innerHTML = `
        <p class="os-url">&gt; http://${esc(domain)}</p>
        <h3 class="os-name">${esc(name)}</h3>
        <p class="os-blurb">${esc(blurb)}</p>
        <a class="os-go" href="${url}" target="_blank" rel="noopener">[ open in a new tab ]</a>
        <p class="os-foot">&larr; &rarr; to switch tabs</p>`;
}
showSite(0);
(function osClock() {
    const el = document.getElementById('osClock');
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
    const tick = () => { el.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 15000);
})();

// ===== Recipe book =====
let recipeIndex = 0;
const indexEl = document.getElementById('recipeIndex');
indexEl.innerHTML = RECIPES.map((r, i) => `<li><button data-i="${i}"><span class="hand">${esc(r[0])}</span><span class="dots"></span><span class="pg">${i + 1}</span></button></li>`).join('');
indexEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showRecipe(+b.dataset.i); });
function showRecipe(i) {
    recipeIndex = i;
    const [name, sub, domain, url] = RECIPES[i];
    indexEl.querySelectorAll('button').forEach((b, k) => b.classList.toggle('active', k === i));
    const page = document.getElementById('recipePage');
    page.classList.remove('flip');
    void page.offsetWidth;
    page.innerHTML = `
        <p class="page-num">${i + 1}</p>
        <h3 class="recipe-name hand">${esc(name)}</h3>
        ${sub ? `<p class="recipe-sub">${esc(sub)}</p>` : ''}
        <span class="recipe-rule"></span>
        <p class="recipe-from">from ${esc(domain)}</p>
        <a class="recipe-go" href="${url}" target="_blank" rel="noopener">read the recipe &#8599;</a>
        <div class="page-turn">
            <button onclick="showRecipe(${(i - 1 + RECIPES.length) % RECIPES.length})" aria-label="Previous recipe">&larr;</button>
            <button onclick="showRecipe(${(i + 1) % RECIPES.length})" aria-label="Next recipe">&rarr;</button>
        </div>`;
    page.classList.add('flip');
}
showRecipe(0);

// ===== Opening and closing close-ups =====
const TITLES = { music: 'on the tape deck', films: 'on the wall', websites: 'open tabs', recipes: 'the recipe book' };
const viewer = document.getElementById('viewer');
const cabin = document.getElementById('cabin');
let openView = null, lastFocus = null;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function openClose(view, from) {
    if (openView) return;
    openView = view;
    lastFocus = document.activeElement;
    // zoom the cabin toward the object first
    const obj = from && from.closest('.cabin') ? from : cabin.querySelector(`.obj[data-open="${view}"]`);
    if (obj && !reduce) {
        const c = cabin.getBoundingClientRect(), o = obj.getBoundingClientRect();
        cabin.style.transformOrigin = `${((o.left + o.width / 2 - c.left) / c.width) * 100}% ${((o.top + o.height / 2 - c.top) / c.height) * 100}%`;
        cabin.classList.add('zoom');
    }
    setTimeout(() => {
        viewer.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.dataset.view === view));
        viewer.hidden = false;
        requestAnimationFrame(() => viewer.classList.add('show'));
        document.body.classList.add('viewing');
        viewer.querySelector('.viewer-close').focus({ preventScroll: true });
        history.replaceState(null, '', '#' + view);
    }, reduce ? 0 : 380);
}
function closeView() {
    if (!openView) return;
    viewer.classList.remove('show');
    cabin.classList.remove('zoom');
    document.body.classList.remove('viewing');
    setTimeout(() => { viewer.hidden = true; }, reduce ? 0 : 300);
    openView = null;
    history.replaceState(null, '', location.pathname + location.search);
    lastFocus?.focus?.({ preventScroll: true });
}
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openClose(b.dataset.open, b)));
viewer.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeView));
document.addEventListener('keydown', (e) => {
    if (!openView) return;
    if (e.key === 'Escape') closeView();
    if (openView === 'websites' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) showSite(siteIndex + (e.key === 'ArrowRight' ? 1 : -1));
    if (openView === 'music' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) tapeStep(e.key === 'ArrowRight' ? 1 : -1);
    if (openView === 'recipes' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) showRecipe((recipeIndex + (e.key === 'ArrowRight' ? 1 : -1) + RECIPES.length) % RECIPES.length);
});
const fromHash = location.hash.slice(1);
if (TITLES[fromHash]) setTimeout(() => openClose(fromHash), 500);

// ===== Porthole: the sea outside, rocking a little =====
(function porthole() {
    const cv = document.getElementById('portholeSky');
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const stars = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: 0.3 + Math.random() * 0.9, t: Math.random() * 6 }));
    function size() { const r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; }
    window.addEventListener('resize', size); size();
    function hex(c) { const m = String(c).match(/\d+/g); return m ? '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('') : c; }
    function frame() {
        const w = cv.width, h = cv.height, t = performance.now() / 1000;
        const pal = getSkyPalette();
        ctx.save();
        ctx.clearRect(0, 0, w, h);
        ctx.translate(w / 2, h / 2);
        ctx.rotate(reduce ? 0 : Math.sin(t * 0.55) * 0.05);
        ctx.translate(-w / 2, -h / 2);
        const hz = h * (0.62 + (reduce ? 0 : Math.sin(t * 0.4) * 0.025));
        const g = ctx.createLinearGradient(0, -h * 0.2, 0, hz);
        g.addColorStop(0, hex(pal.sky[0])); g.addColorStop(0.6, hex(pal.sky[1])); g.addColorStop(1, hex(pal.sky[2]));
        ctx.fillStyle = g; ctx.fillRect(-w, -h, w * 3, hz + h);
        for (const s of stars) {
            const a = (0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + s.t))) * Math.max(0.25, pal.stars);
            ctx.fillStyle = `rgba(235,240,255,${a})`;
            ctx.beginPath(); ctx.arc(s.x * w, s.y * hz, s.r * dpr, 0, 7); ctx.fill();
        }
        ctx.fillStyle = hex(pal.ocean); ctx.fillRect(-w, hz, w * 3, h * 2);
        ctx.strokeStyle = 'rgba(120,150,185,0.18)'; ctx.lineWidth = dpr;
        for (let k = 1; k < 4; k++) { const y = hz + k * (h - hz) / 4; ctx.beginPath(); for (let x = -w; x < w * 2; x += 6) ctx.lineTo(x, y + Math.sin(x / (14 * dpr) + t * 1.3 + k) * dpr * 1.3); ctx.stroke(); }
        // the lighthouse, far off
        const lx = w * 0.72, lh = h * 0.14;
        ctx.fillStyle = '#0B1018';
        ctx.fillRect(lx - 1.4 * dpr, hz - lh, 2.8 * dpr, lh);
        ctx.beginPath(); ctx.ellipse(lx, hz, 9 * dpr, 2 * dpr, 0, Math.PI, 0); ctx.fill();
        const turn = Math.pow(Math.max(0, Math.cos(t * 0.7)), 6);
        const gl = ctx.createRadialGradient(lx, hz - lh, 0, lx, hz - lh, (6 + turn * 14) * dpr);
        gl.addColorStop(0, `rgba(232,200,112,${0.5 + turn * 0.5})`); gl.addColorStop(1, 'rgba(232,200,112,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(lx, hz - lh, (6 + turn * 14) * dpr, 0, 7); ctx.fill();
        ctx.restore();
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();

// Phones: start the swipeable cabin centered on the computer
(function centerCabin() {
    const wrap = document.getElementById('cabinWrap');
    if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;
})();

// The room is dark: the cursor carries a warm light, and the lamp keeps a small pool lit
(function lantern() {
    const dark = document.getElementById('darkness');
    let x = innerWidth * 0.5, y = innerHeight * 0.55, tx = x, ty = y;
    const touch = matchMedia('(hover: none)').matches;
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
    function frame() {
        x += (tx - x) * 0.18; y += (ty - y) * 0.18;
        const t = performance.now() / 1000;
        const flicker = 1 + Math.sin(t * 7.3) * 0.012 + Math.sin(t * 13.1) * 0.008;
        const lamp = document.querySelector('.lamp-bulb')?.getBoundingClientRect();
        dark.style.setProperty('--mx', x + 'px');
        dark.style.setProperty('--my', y + 'px');
        dark.style.setProperty('--r', (touch ? 0 : 340 * flicker) + 'px');
        const scr = document.querySelector('.crt-screen')?.getBoundingClientRect();
        const ph = document.querySelector('.porthole')?.getBoundingClientRect();
        if (scr) { dark.style.setProperty('--cx', (scr.left + scr.width / 2) + 'px'); dark.style.setProperty('--cy', (scr.top + scr.height / 2) + 'px'); }
        if (ph) { dark.style.setProperty('--px', (ph.left + ph.width / 2) + 'px'); dark.style.setProperty('--py', (ph.top + ph.height / 2) + 'px'); }
        if (lamp) {
            dark.style.setProperty('--lx', (lamp.left + lamp.width / 2) + 'px');
            dark.style.setProperty('--ly', (lamp.top + lamp.height / 2) + 'px');
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
