// Consuming: tape deck for music, corkboard for films, simple tabs.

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

// ===== Tabs =====
function switchMainTab(tab) {
    document.querySelectorAll('.main-tab').forEach(t => t.classList.toggle('active', t.getAttribute('onclick').includes(`'${tab}'`)));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === `${tab}-tab`));
}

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
