// Consuming: a boat cabin in characters. Each object opens a close-up: cassettes, film posters, old computer, recipe book.
// Needs code-kit.js, code-pictures.js and code-closeups.js.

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

// Label colors for the tapes until their album cover loads
const LABELS = [[233, 223, 200], [217, 195, 176], [201, 211, 196], [227, 207, 164], [205, 212, 222], [230, 201, 195], [216, 208, 226], [233, 223, 200]];

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

// ===== Cassettes =====
let current = -1;
const rack = document.getElementById('tapeRack');
const covers = [];
rack.innerHTML = SONGS.map((s, i) => `
    <button class="tape" data-i="${i}" aria-label="${esc(s[0])} by ${esc(s[1])}">
        <span class="tape-art"><canvas class="art" aria-hidden="true"></canvas></span>${esc(s[0])}
    </button>`).join('');
rack.addEventListener('click', (e) => {
    const b = e.target.closest('.tape');
    if (b) insertTape(+b.dataset.i);
});
function drawRack(t) {
    rack.querySelectorAll('canvas').forEach((c, i) => CodeArt.cassette(c, { art: covers[i], tint: LABELS[i % LABELS.length], t, size: 5.6 }));
}
SONGS.forEach((s, i) => CodeArt.sample(s[3], (art) => { covers[i] = art; }));

function insertTape(i) {
    i = (i + SONGS.length) % SONGS.length;
    if (i === current) return;
    current = i;
    const [title, artist, url] = SONGS[current];
    document.getElementById('deckTitle').textContent = title;
    document.getElementById('deckArtist').textContent = artist;
    document.getElementById('deckListen').href = url;
    rack.querySelectorAll('.tape').forEach(b => b.classList.toggle('out', +b.dataset.i === current));
}
function tapeStep(d) { insertTape(current + d); }
insertTape(0);

// ===== Films: posters in characters that clear to the real one =====
document.getElementById('filmWall').innerHTML = [['favorites', 'favorites'], ['recent', 'lately']].map(([key, label]) => `
    <div class="film-row">
        <h2 class="film-label">${label}</h2>
        <div class="film-strip">${FILMS[key].map((f) => `
            <a class="film" href="${f[2]}" target="_blank" rel="noopener">
                <span class="code-pic" data-cell="5"><img src="${f[3]}?code" alt="" crossorigin="anonymous"></span>
                <span class="film-name">${esc(f[0])}</span><span class="film-by">${esc(f[1])}</span>
            </a>`).join('')}
        </div>
    </div>`).join('');
codePictures(document.getElementById('filmWall'));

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
        <p class="os-url">${esc(domain)}</p>
        <h3 class="os-name">${esc(name)}</h3>
        <p class="os-blurb">${esc(blurb)}</p>
        <a class="os-go" href="${url}" target="_blank" rel="noopener">open in a new tab &#8599;</a>`;
}
showSite(0);

// ===== Recipe book =====
let recipeIndex = 0;
const indexEl = document.getElementById('recipeIndex');
indexEl.innerHTML = RECIPES.map((r, i) => `<li><button data-i="${i}"><span>${esc(r[0])}</span><span class="dots"></span><span class="pg">${i + 1}</span></button></li>`).join('');
indexEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showRecipe(+b.dataset.i); });
function showRecipe(i) {
    recipeIndex = i;
    const [name, sub, domain, url] = RECIPES[i];
    indexEl.querySelectorAll('button').forEach((b, k) => b.classList.toggle('active', k === i));
    const page = document.getElementById('recipePage');
    page.innerHTML = `
        <h3 class="recipe-name">${esc(name)}</h3>
        ${sub ? `<p class="recipe-sub">${esc(sub)}</p>` : ''}
        <p class="recipe-from">from ${esc(domain)}</p>
        <a class="recipe-go" href="${url}" target="_blank" rel="noopener">read the recipe &#8599;</a>
        <div class="page-turn">
            <button onclick="showRecipe(${(i - 1 + RECIPES.length) % RECIPES.length})" aria-label="Previous recipe">&larr;</button>
            <button onclick="showRecipe(${(i + 1) % RECIPES.length})" aria-label="Next recipe">&rarr;</button>
        </div>`;
}
showRecipe(0);

// ===== Opening and closing close-ups =====
const VIEWS = ['music', 'films', 'websites', 'recipes'];
const viewer = document.getElementById('viewer');
const cabin = document.getElementById('cabin');
let openView = null, lastFocus = null;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function openClose(view, from) {
    if (openView) return;
    openView = view;
    lastFocus = document.activeElement;
    // zoom the cabin toward the object first
    const obj = from && from.closest('.scene') ? from : cabin.querySelector(`.hot[data-open="${view}"]`);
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
if (VIEWS.includes(fromHash)) setTimeout(() => openClose(fromHash), 500);

// The object in the open close-up keeps moving: reels turn, characters flicker
let rackAt = -9;
CodeKit.loop((t, now) => {
    if (!openView) { rackAt = -9; return; }
    if (openView === 'music') {
        CodeArt.cassette(document.getElementById('deckTape'), { art: covers[current], tint: LABELS[current % LABELS.length], t, size: 8, turning: true });
        if (now - rackAt > 500) { rackAt = now; drawRack(t); }
    }
    if (openView === 'websites') CodeArt.monitor(document.getElementById('monitorArt'), t);
    if (openView === 'recipes') CodeArt.book(document.getElementById('bookArt'), t);
}, 20);

// Phones: start the swipeable cabin centered on the computer
(function centerCabin() {
    const wrap = document.getElementById('cabinWrap');
    if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;
})();
