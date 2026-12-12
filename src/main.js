import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONFIG } from './config.js';
import { Store } from './store.js';

gsap.registerPlugin(ScrollTrigger);

/* ===========================
   STATE
   =========================== */
let siteData = null;
let trailPhotos = [];
let lastTrailTime = 0;

/* ===========================
   HELPERS
   =========================== */
function $(id) { return document.getElementById(id); }
function q(sel, ctx = document) { return ctx.querySelector(sel); }
function qa(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function placeholderImage(label = 'photo', i = 0) {
  const palettes = [
    ['#fde4df', '#f2c8cf', '#e6aeb8'],
    ['#f7eadf', '#ecd3bf', '#ddb291'],
    ['#efe7fb', '#ddd0f4', '#c8b3ea'],
    ['#e9f3ee', '#d3e6da', '#b8d5c5'],
    ['#fdeeed', '#f3d6d6', '#e7bcbc'],
    ['#f9f0dd', '#efe0b8', '#e3c98f'],
  ];
  const [a, b, c] = palettes[i % palettes.length];
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${a}"/>
        <stop offset="55%" stop-color="${b}"/>
        <stop offset="100%" stop-color="${c}"/>
      </linearGradient>
    </defs>
    <rect width="900" height="1200" fill="url(#g)"/>
    <circle cx="720" cy="180" r="120" fill="rgba(255,255,255,0.22)"/>
    <circle cx="180" cy="980" r="180" fill="rgba(255,255,255,0.18)"/>
    <text x="450" y="560" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="52" fill="rgba(74,40,32,0.55)">${escapeHtml(label)}</text>
    <text x="450" y="640" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="120" fill="rgba(74,40,32,0.16)">${i + 1}</text>
    <text x="450" y="1120" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" letter-spacing="10" fill="rgba(74,40,32,0.32)">BHONDUUU</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function setImgWithFallback(img, src, label, i) {
  if (!img) return;
  const fallback = placeholderImage(label, i);
  img.onerror = () => {
    if (img.dataset.fallback) return;
    img.dataset.fallback = '1';
    img.src = fallback;
  };
  img.src = src || fallback;
}

/* ===========================
   LOAD & APPLY DATA
   =========================== */
async function loadData() {
  try {
    siteData = await Store.load();
  } catch (err) {
    console.warn('Store load error, using defaults:', err);
    siteData = null;
  }
  if (!siteData) {
    siteData = await Store.load(); // will return default
  }
  return siteData;
}

function setText(id, value) {
  const el = $(id);
  if (el && value !== undefined && value !== null && value !== '') el.textContent = value;
}

// Renders "cute face, *chaotic* grace." => keeps *word* as script-accent span
function setFancyTitle(id, value) {
  const el = $(id);
  if (!el || !value) return;
  const parts = String(value).split(/(\*[^*]+\*)/g).filter(Boolean);
  if (parts.length === 1) { el.textContent = value; return; }
  el.innerHTML = parts.map(part => {
    if (part.startsWith('*') && part.endsWith('*')) {
      return `<span class="script-accent">${escapeHtml(part.slice(1, -1))}</span>`;
    }
    return escapeHtml(part);
  }).join('');
}

function applySettings() {
  const s = siteData.settings || {};
  const name = s.siteName || CONFIG.siteName || 'Bhonduuu';
  const tagline = s.tagline || CONFIG.tagline;
  const about = s.about || CONFIG.about;
  const igHandle = s.instagramHandle || CONFIG.instagramHandle || '@bhonduuu';
  const igUrl = s.instagramUrl || CONFIG.instagramUrl || '#';
  const email = s.contactEmail || CONFIG.contactEmail || 'hello@example.com';

  setText('hero-name-text', name);
  setText('hero-tagline', tagline);
  setText('about-text', about);
  setText('hero-eyebrow-text', s.heroEyebrow);
  setText('hero-title-top', s.heroTitleTop);
  setText('hero-sub-main', s.heroSub);
  setText('hero-sub-funny', s.heroSubFunny);
  setText('about-eyebrow', s.aboutEyebrow);
  setFancyTitle('about-title', s.aboutTitle || 'cute face, *chaotic* grace.');
  setText('gallery-eyebrow', s.galleryEyebrow);
  setFancyTitle('gallery-title', s.galleryTitle || 'frames full of *feelings*');
  setText('gallery-lead', s.galleryLead);
  setText('reels-eyebrow', s.reelsEyebrow);
  setFancyTitle('reels-title', s.reelsTitle || 'little moments in *motion*');
  setText('reels-lead', s.reelsLead);
  setText('cats-eyebrow', s.catsEyebrow);
  setFancyTitle('cats-title', s.catsTitle || 'my *purr-fect* little world');
  setText('cats-lead', s.catsLead);
  setText('contact-eyebrow', s.contactEyebrow);
  setFancyTitle('contact-title', s.contactTitle || 'wanna *collab*?');
  setText('contact-lead', s.contactLead);
  setText('contact-note', s.contactNote);
  setText('footer-note', s.footerNote);

  // Instagram links
  const igLink = $('instagram-link');
  if (igLink) igLink.href = igUrl;
  const contactIg = $('contact-instagram');
  if (contactIg) contactIg.href = igUrl;
  const contactIgHandle = $('contact-instagram-handle');
  if (contactIgHandle) contactIgHandle.textContent = igHandle;
  const footerIg = $('footer-instagram');
  if (footerIg) footerIg.href = igUrl;

  // Email
  const emailLink = $('contact-email-link');
  if (emailLink) emailLink.href = `mailto:${email}`;
  const emailValue = $('contact-email-value');
  if (emailValue) emailValue.textContent = email;

  // Footer year
  const year = $('footer-year');
  if (year) year.textContent = new Date().getFullYear();

  // Song
  applySong();
}

function getPlaylist() {
  const s = siteData.settings || {};
  let list = Array.isArray(s.playlist) ? s.playlist.filter(x => x && x.url) : [];
  if (!list.length) {
    const url = s.songUrl || CONFIG.defaultSong.url || '/song.mp3';
    const title = s.songTitle || CONFIG.defaultSong.title || "Bhonduuu’s vibe";
    if (url) list = [{ id: 'default', title, url }];
  }
  return list;
}

function isSpotifyUrl(url = '') {
  return /open\.spotify\.com\/(track|playlist|album|episode)/i.test(url);
}

function spotifyEmbedUrl(url = '') {
  try {
    const u = new URL(url);
    // convert open.spotify.com/track/ID -> open.spotify.com/embed/track/ID
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length >= 2) {
      return `https://open.spotify.com/embed/${parts[0]}/${parts[1]}?utm_source=generator&theme=0`;
    }
  } catch {}
  return url;
}

let currentSongIndex = 0;
let audioEl = null;
let musicState = { playing: false };

function getCurrentSong() {
  const list = getPlaylist();
  if (!list.length) return null;
  const s = siteData.settings || {};
  const def = Math.min(Math.max(0, Number(s.defaultSongIndex || 0)), list.length - 1);
  if (currentSongIndex < 0 || currentSongIndex >= list.length) currentSongIndex = def;
  return { song: list[currentSongIndex], index: currentSongIndex, list };
}

function applySong() {
  // handled by initMusic/player now
}

/* ===========================
   RENDER
   =========================== */
function getPhotos() {
  const photos = (siteData?.photos || []).filter(p => p && p.url);
  return photos.length ? photos : (CONFIG.demoPhotos || []).map((p, i) => ({ id: `demo-${i}`, ...p }));
}
function getCats() {
  const cats = (siteData?.cats || []).filter(p => p && p.url);
  return cats.length ? cats : (CONFIG.demoCats || []).map((p, i) => ({ id: `demo-cat-${i}`, ...p }));
}
function getReels() {
  return (siteData?.reels || []).filter(p => p && p.url);
}

function renderHeroImages() {
  const photos = getPhotos();
  const picks = [photos[0], photos[1], photos[2], photos[3], photos[4]].map((p, i) => p || photos[i % photos.length] || { url: `/photos/${i+1}.jpg`, caption: 'Bhonduuu' });
  setImgWithFallback($('hero-img-1'), picks[0]?.url, picks[0]?.caption || 'Bhonduuu', 0);
  setImgWithFallback($('hero-img-2'), picks[1]?.url, picks[1]?.caption || 'Bhonduuu', 1);
  setImgWithFallback($('hero-img-3'), picks[2]?.url, picks[2]?.caption || 'Bhonduuu', 2);
  setImgWithFallback($('about-img-1'), picks[4]?.url || picks[0]?.url, picks[4]?.caption || 'Bhonduuu', 4);
  setImgWithFallback($('about-img-2'), picks[3]?.url || picks[1]?.url, picks[3]?.caption || 'Bhonduuu', 3);
}

function renderGallery() {
  const grid = $('gallery-grid');
  if (!grid) return;
  const photos = getPhotos();
  trailPhotos = photos.map(p => p.url).filter(Boolean);

  if (!photos.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📸</div>
        <div class="empty-state-title">No photos yet</div>
        <p>Photos added from the admin panel will show up here.</p>
      </div>`;
    return;
  }

  grid.innerHTML = photos.map((p, i) => `
    <article class="gallery-card" data-index="${i}">
      <span class="gallery-card-tag">${escapeHtml(String(i + 1).padStart(2, '0'))}</span>
      <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.caption || 'Bhonduuu photo')}" loading="lazy" />
      <div class="gallery-card-overlay">
        <p class="gallery-card-caption">${escapeHtml(p.caption || 'cute moment ✨')}</p>
      </div>
    </article>
  `).join('');

  // attach fallbacks
  qa('img', grid).forEach((img, i) => {
    const photo = photos[i];
    const fallback = placeholderImage(photo?.caption || 'photo', i);
    img.onerror = () => { if (!img.dataset.fallback) { img.dataset.fallback = '1'; img.src = fallback; } };
  });
}

function renderCats() {
  const grid = $('cats-grid');
  if (!grid) return;
  const cats = getCats();
  if (!cats.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🐱</div>
        <div class="empty-state-title">No cat photos yet</div>
        <p>The cat bosses will appear here once added from admin.</p>
      </div>`;
    return;
  }
  grid.innerHTML = cats.map((c, i) => `
    <article class="cat-card">
      <div class="cat-card-media">
        <img src="${escapeHtml(c.url)}" alt="${escapeHtml(c.name || 'Cat')}" loading="lazy" />
        <div class="cat-card-paw">🐾</div>
      </div>
      <div class="cat-card-body">
        <h3 class="cat-card-name">${escapeHtml(c.name || `Cat ${i + 1}`)}</h3>
        <p class="cat-card-caption">${escapeHtml(c.caption || 'Professional cutie.')}</p>
      </div>
    </article>
  `).join('');

  qa('img', grid).forEach((img, i) => {
    const item = cats[i];
    const fallback = placeholderImage(item?.name || 'cat', i + 2);
    img.onerror = () => { if (!img.dataset.fallback) { img.dataset.fallback = '1'; img.src = fallback; } };
  });
}

function isDirectVideo(url = '') {
  return /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(url);
}

function getInstagramEmbedUrl(url = '') {
  try {
    const u = new URL(url);
    if (!u.hostname.includes('instagram.com')) return null;
    // normalize to /embed
    const parts = u.pathname.split('/').filter(Boolean);
    // expected: reel/ID or p/ID
    if (parts.length >= 2) {
      return `https://www.instagram.com/${parts[0]}/${parts[1]}/embed`;
    }
    return null;
  } catch {
    return null;
  }
}

function renderReels() {
  const grid = $('reels-grid');
  if (!grid) return;
  const reels = getReels();

  if (!reels.length) {
    // Show cute placeholders that encourage adding reels
    grid.innerHTML = `
      <article class="reel-card">
        <div class="reel-media">
          <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#fde4df,#f2c8cf);padding:24px;text-align:center;">
            <div>
              <div style="font-size:2.2rem;margin-bottom:10px;">🎬</div>
              <div style="font-family:'Baloo 2',sans-serif;font-size:1.3rem;font-weight:800;color:#4a3d3b;margin-bottom:6px;">Reels coming soon</div>
              <div style="font-size:0.84rem;color:#7a6a68;line-height:1.7;">Add your reel links or videos from the admin panel.</div>
            </div>
          </div>
        </div>
        <div class="reel-meta">
          <p class="reel-caption">Your cute reel era starts here ✨</p>
          <p class="reel-tag">#bhonduuu #reels</p>
        </div>
      </article>
      <article class="reel-card">
        <div class="reel-media">
          <div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#efe7fb,#ddd0f4);padding:24px;text-align:center;">
            <div>
              <div style="font-size:2.2rem;margin-bottom:10px;">📸</div>
              <div style="font-family:'Baloo 2',sans-serif;font-size:1.3rem;font-weight:800;color:#4a3d3b;margin-bottom:6px;">Aesthetic moments</div>
              <div style="font-size:0.84rem;color:#7a6a68;line-height:1.7;">Instagram reel links will embed beautifully here.</div>
            </div>
          </div>
        </div>
        <div class="reel-meta">
          <p class="reel-caption">Soft vibes, cute chaos, repeat.</p>
          <p class="reel-tag">#aesthetic #cute</p>
        </div>
      </article>
    `;
    return;
  }

  grid.innerHTML = reels.map((r, i) => {
    const caption = escapeHtml(r.caption || 'cute reel ✨');
    const embed = getInstagramEmbedUrl(r.url);
    if (embed) {
      return `
        <article class="reel-card">
          <div class="reel-embed-wrap">
            <iframe src="${escapeHtml(embed)}" title="${caption}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe>
          </div>
          <div class="reel-meta">
            <p class="reel-caption">${caption}</p>
            <p class="reel-tag">Instagram reel</p>
          </div>
        </article>`;
    }
    if (isDirectVideo(r.url)) {
      return `
        <article class="reel-card">
          <div class="reel-media">
            <video src="${escapeHtml(r.url)}" controls playsinline preload="metadata" poster="${escapeHtml(r.thumbnail || '')}"></video>
          </div>
          <div class="reel-meta">
            <p class="reel-caption">${caption}</p>
            <p class="reel-tag">video</p>
          </div>
        </article>`;
    }
    // generic link
    return `
      <article class="reel-card">
        <a class="reel-media" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;justify-content:center;text-decoration:none;">
          <div style="text-align:center;padding:24px;">
            <div style="font-size:2.4rem;margin-bottom:10px;">🎬</div>
            <div style="font-family:'Baloo 2',sans-serif;font-size:1.2rem;font-weight:800;color:#4a3d3b;">Watch reel</div>
          </div>
          <div class="reel-play"><div class="reel-play-btn">▶</div></div>
        </a>
        <div class="reel-meta">
          <p class="reel-caption">${caption}</p>
          <p class="reel-tag">tap to open</p>
        </div>
      </article>`;
  }).join('');
}

/* ===========================
   CUSTOM CURSOR
   =========================== */
function initCursor() {
  const dot = $('cursor-dot');
  const ring = $('cursor-ring');
  if (!dot || !ring || window.matchMedia('(pointer: coarse)').matches) {
    document.body.classList.add('no-custom-cursor');
    return;
  }

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });

  function animateRing() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // hover state
  const hoverTargets = 'a, button, .gallery-card, .cat-card, .reel-card, input, textarea, select, .collage-card';
  document.addEventListener('pointerover', (e) => {
    if (e.target.closest(hoverTargets)) document.body.classList.add('cursor-hover');
  });
  document.addEventListener('pointerout', (e) => {
    if (e.target.closest(hoverTargets)) document.body.classList.remove('cursor-hover');
  });
}

/* ===========================
   CAT EYES FOLLOW CURSOR
   =========================== */
function initCatEyes() {
  const mascot = $('cat-mascot');
  const speech = $('cat-speech');
  if (!mascot) return;

  const pupils = qa('.cat-pupil', mascot);
  const messages = [
    "i'm watching you.",
    "got snacks?",
    "nice scrolling.",
    "pet me. maybe.",
    "cute, right?",
    "i run this place.",
    "meow. obviously."
  ];
  let msgIndex = 0;

  window.addEventListener('pointermove', (e) => {
    const rect = mascot.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.min(5, Math.hypot(dx, dy) / 35);
    const angle = Math.atan2(dy, dx);
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    pupils.forEach((p) => {
      p.style.transform = `translate(${tx}px, ${ty}px)`;
    });
  });

  mascot.addEventListener('click', () => {
    msgIndex = (msgIndex + 1) % messages.length;
    if (speech) {
      speech.textContent = messages[msgIndex];
      speech.style.animation = 'none';
      // force reflow
      void speech.offsetHeight;
      speech.style.animation = '';
    }
    gsap.fromTo(mascot, { rotate: 0 }, { rotate: -6, yoyo: true, repeat: 3, duration: 0.08, ease: 'power1.inOut', onComplete: () => gsap.set(mascot, { rotate: 0 }) });
  });
}

/* ===========================
   PHOTO RAIL TRAIL (gallery)
   =========================== */
function initPhotoTrail() {
  const stage = $('gallery-stage');
  const layer = $('photo-trail-layer');
  if (!stage || !layer) return;

  stage.addEventListener('pointermove', (e) => {
    const now = Date.now();
    if (now - lastTrailTime < 140) return; // throttle
    if (!trailPhotos.length) return;
    lastTrailTime = now;

    const rect = layer.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // don't spawn too close to edges
    if (x < 20 || y < 20 || x > rect.width - 20 || y > rect.height - 20) return;

    const img = document.createElement('img');
    img.className = 'trail-photo';
    const src = trailPhotos[Math.floor(Math.random() * trailPhotos.length)];
    img.src = src;
    img.alt = '';
    img.style.left = x + 'px';
    img.style.top = y + 'px';
    img.style.setProperty('--rot', `${(Math.random() - 0.5) * 24}deg`);
    img.onerror = () => img.remove();
    layer.appendChild(img);

    setTimeout(() => img.remove(), 1000);
  });
}

/* ===========================
   FLASHLIGHT MODE
   =========================== */
function initFlashlight() {
  const flashlight = $('flashlight');
  const toggle = $('flashlight-toggle');
  if (!flashlight || !toggle) return;

  let active = false;

  const update = (x, y) => {
    flashlight.style.setProperty('--fx', x + 'px');
    flashlight.style.setProperty('--fy', y + 'px');
  };

  window.addEventListener('pointermove', (e) => {
    if (!active) return;
    update(e.clientX, e.clientY);
  });

  toggle.addEventListener('click', () => {
    active = !active;
    flashlight.classList.toggle('active', active);
    toggle.classList.toggle('active', active);
    toggle.textContent = active ? '💡' : '🔦';
    if (active) {
      // set initial position to center
      update(window.innerWidth / 2, window.innerHeight / 2);
    }
  });
}

/* ===========================
   SCROLL GLASS
   =========================== */
function initScrollGlass() {
  const fill = $('scroll-fill');
  const percent = $('scroll-percent');
  if (!fill) return;

  function update() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const p = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
    fill.style.height = (p * 100) + '%';
    if (percent) percent.textContent = Math.round(p * 100) + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ===========================
   MUSIC
   =========================== */
function initMusic() {
  audioEl = $('bg-music');
  const toggle = $('music-toggle');
  const icon = $('music-icon');
  if (!audioEl) return;

  // Player UI
  const player = document.createElement('div');
  player.className = 'music-player';
  player.innerHTML = `
    <div class="music-player-main">
      <div class="music-controls">
        <button class="music-btn-sm" id="music-prev" aria-label="Previous song">⏮</button>
        <button class="music-btn-sm play" id="music-play" aria-label="Play or pause">▶</button>
        <button class="music-btn-sm" id="music-next" aria-label="Next song">⏭</button>
      </div>
      <div class="music-title-wrap">
        <span class="music-label">now playing</span>
        <span class="music-title" id="now-playing-title">Bhonduuu’s vibe</span>
      </div>
      <button class="music-btn-sm" id="music-search-toggle" aria-label="Search songs">⌕</button>
    </div>
  `;
  document.body.appendChild(player);

  // Search panel
  const panel = document.createElement('div');
  panel.className = 'music-search-panel';
  panel.id = 'music-search-panel';
  panel.innerHTML = `
    <div class="music-search-head">
      <input id="music-search-input" class="music-search-input" type="text" placeholder="Search a song..." />
      <button class="music-btn-sm" id="music-search-close" aria-label="Close">✕</button>
    </div>
    <div class="music-search-results" id="music-search-results">
      <div class="music-search-hint">Search a song name to play it.</div>
    </div>
  `;
  document.body.appendChild(panel);

  const titleEl = player.querySelector('#now-playing-title');
  const playBtn = player.querySelector('#music-play');
  const prevBtn = player.querySelector('#music-prev');
  const nextBtn = player.querySelector('#music-next');
  const searchToggle = player.querySelector('#music-search-toggle');
  const searchClose = panel.querySelector('#music-search-close');
  const searchInput = panel.querySelector('#music-search-input');
  const resultsEl = panel.querySelector('#music-search-results');

  function getList() { return getPlaylist().filter(x => x && x.url && !isSpotifyUrl(x.url) || (x && x.previewUrl)); }

  // For playback we use playable URLs (mp3/direct or previewUrl). Spotify page links may be resolved to preview.
  function getPlayableList() {
    const raw = getPlaylist();
    return raw.map(item => {
      if (!item) return null;
      if (isSpotifyUrl(item.url) && item.previewUrl) return { ...item, playUrl: item.previewUrl };
      if (isSpotifyUrl(item.url)) return { ...item, playUrl: '', needsResolve: true }; // try resolve
      return { ...item, playUrl: item.url };
    }).filter(Boolean);
  }

  function setTitle(name) { if (titleEl) titleEl.textContent = name || "Bhonduuu’s vibe"; }
  function updatePlayIcon() {
    if (playBtn) playBtn.textContent = musicState.playing ? '❚❚' : '▶';
    if (toggle) toggle.classList.toggle('active', musicState.playing);
    if (icon) icon.textContent = musicState.playing ? '❚❚' : '♫';
  }

  function playableSongs() { return getPlayableList(); }

  async function resolveSpotifyPreview(song) {
    if (!song || !song.url) return '';
    try {
      const res = await fetch(`/api/spotify/resolve?url=${encodeURIComponent(song.url)}`);
      const json = await res.json();
      if (json && json.ok && json.item && json.item.previewUrl) return json.item.previewUrl;
    } catch (e) { console.warn('resolve failed', e); }
    return '';
  }

  async function loadCurrent(autoplay = false) {
    const list = playableSongs();
    if (!list.length) {
      setTitle('Add a song from admin');
      return;
    }
    if (currentSongIndex < 0) currentSongIndex = 0;
    if (currentSongIndex >= list.length) currentSongIndex = 0;
    const song = list[currentSongIndex];
    setTitle(song.title || "Bhonduuu’s vibe");

    let playUrl = song.playUrl;
    if (!playUrl && song.needsResolve && isSpotifyUrl(song.url)) {
      playUrl = await resolveSpotifyPreview(song);
      if (playUrl) song.playUrl = playUrl; // cache
    }

    // If still not playable (spotify link without preview), skip to next playable
    if (!playUrl) {
      const nextPlayable = list.find((s, i) => i !== currentSongIndex && (s.playUrl));
      if (nextPlayable) {
        // try resolving others quickly
        for (let i = 0; i < list.length; i++) {
          const idx = (currentSongIndex + 1 + i) % list.length;
          const cand = list[idx];
          let u = cand.playUrl;
          if (!u && cand.needsResolve) { u = await resolveSpotifyPreview(cand); if (u) cand.playUrl = u; }
          if (u) { currentSongIndex = idx; return loadCurrent(autoplay); }
        }
      }
      setTitle(song.title || 'Song unavailable');
      return;
    }

    const source = $('bg-music-source');
    if (source) source.src = playUrl;
    audioEl.load();
    if (autoplay) tryPlay();
  }

  function tryPlay() {
    const p = audioEl.play();
    if (p && p.then) {
      p.then(() => { musicState.playing = true; updatePlayIcon(); }).catch(() => { musicState.playing = false; updatePlayIcon(); });
    }
  }

  async function playPause() {
    if (audioEl.paused) {
      if (!audioEl.src || audioEl.src === window.location.href || audioEl.readyState === 0) {
        await loadCurrent(true);
      } else {
        tryPlay();
      }
    } else {
      audioEl.pause();
      musicState.playing = false;
      updatePlayIcon();
    }
  }

  async function nextSong() {
    const list = playableSongs();
    if (!list.length) return;
    currentSongIndex = (currentSongIndex + 1) % list.length;
    await loadCurrent(true);
  }
  async function prevSong() {
    const list = playableSongs();
    if (!list.length) return;
    currentSongIndex = (currentSongIndex - 1 + list.length) % list.length;
    await loadCurrent(true);
  }

  playBtn.addEventListener('click', playPause);
  nextBtn.addEventListener('click', nextSong);
  prevBtn.addEventListener('click', prevSong);
  if (toggle) toggle.addEventListener('click', playPause);

  audioEl.addEventListener('ended', nextSong);
  audioEl.addEventListener('play', () => { musicState.playing = true; updatePlayIcon(); });
  audioEl.addEventListener('pause', () => { musicState.playing = false; updatePlayIcon(); });

  // Search
  searchToggle.addEventListener('click', () => {
    panel.classList.toggle('show');
    if (panel.classList.contains('show')) searchInput.focus();
  });
  searchClose.addEventListener('click', () => panel.classList.remove('show'));

  let searchTimer = null;
  async function doSearch(q) {
    if (!q || q.trim().length < 2) {
      resultsEl.innerHTML = '<div class="music-search-hint">Type at least 2 letters to search.</div>';
      return;
    }
    resultsEl.innerHTML = '<div class="music-search-hint">Searching...</div>';
    try {
      const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(q.trim())}`);
      const json = await res.json();
      const items = json.items || [];
      if (!items.length) {
        resultsEl.innerHTML = '<div class="music-search-hint">No songs found.</div>';
        return;
      }
      resultsEl.innerHTML = items.map((item, i) => `
        <button class="music-result" data-idx="${i}">
          <span class="music-result-title">${escapeHtml(item.title)}</span>
          <span class="music-result-sub">${item.previewUrl ? 'Play' : 'No preview'}</span>
        </button>
      `).join('');
      qa('.music-result', resultsEl).forEach((btn, i) => {
        btn.addEventListener('click', () => {
          const item = items[i];
          if (item.previewUrl) {
            // play preview immediately
            setTitle(item.title);
            const source = $('bg-music-source');
            if (source) source.src = item.previewUrl;
            audioEl.load();
            tryPlay();
            // also add to local playlist in memory for next/prev
            const playable = { id: item.id, title: item.title, url: item.previewUrl, playUrl: item.previewUrl };
            // insert after current
            const list = playableSongs();
            // simplest: just play it now
          } else if (item.url) {
            // no preview, open spotify link
            window.open(item.url, '_blank');
          }
        });
      });
    } catch (err) {
      console.warn(err);
      resultsEl.innerHTML = '<div class="music-search-hint">Search not available right now. Add songs from admin.</div>';
    }
  }

  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => doSearch(searchInput.value), 350);
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); clearTimeout(searchTimer); doSearch(searchInput.value); }
  });

  // initialize
  const s = siteData.settings || {};
  const list = playableSongs();
  const def = Math.min(Math.max(0, Number(s.defaultSongIndex || 0)), Math.max(0, list.length - 1));
  currentSongIndex = def;

  // Tap-to-start prompt (for mobile autoplay restrictions)
  const tapPrompt = document.createElement('button');
  tapPrompt.className = 'tap-music';
  tapPrompt.innerHTML = '<span>🎵</span><span>Tap to start music</span>';
  document.body.appendChild(tapPrompt);
  const hideTap = () => tapPrompt.classList.remove('show');
  const showTap = () => { if (audioEl.paused) tapPrompt.classList.add('show'); };
  tapPrompt.addEventListener('click', async () => { await loadCurrent(false); tryPlay(); hideTap(); });

  audioEl.addEventListener('play', hideTap);

  loadCurrent(false);

  // Auto-play on open (best effort) + retry on first interaction
  const attemptAutoplay = async () => {
    if (!audioEl.src || audioEl.src === window.location.href || audioEl.readyState === 0) {
      await loadCurrent(true);
    } else {
      tryPlay();
    }
  };

  // show prompt early on mobile
  setTimeout(() => { if (audioEl.paused) showTap(); }, 800);
  setTimeout(() => attemptAutoplay(), 300);

  let retried = false;
  const onFirst = async () => {
    if (retried) return;
    retried = true;
    hideTap();
    if (audioEl.paused) {
      await loadCurrent(true);
    }
    window.removeEventListener('pointerdown', onFirst);
    window.removeEventListener('touchstart', onFirst);
    window.removeEventListener('keydown', onFirst);
    window.removeEventListener('click', onFirst);
  };
  window.addEventListener('pointerdown', onFirst);
  window.addEventListener('touchstart', onFirst);
  window.addEventListener('keydown', onFirst);
  window.addEventListener('click', onFirst);
}

/* ===========================
   NAV / ANCHORS
   =========================== */
function initNav() {
  const nav = $('nav');
  const toggle = $('nav-toggle');
  const links = $('nav-links');

  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    qa('a', links).forEach(a => a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // smooth anchors
  qa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ===========================
   MAGNETIC BUTTONS
   =========================== */
function initMagnetic() {
  // enabled on all devices
  qa('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

/* ===========================
   CONTACT FORM
   =========================== */
function initContactForm() {
  const form = $('contact-form');
  const status = $('form-status');
  const btn = $('submit-btn');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const subject = String(fd.get('subject') || 'Collaboration').trim();
    const message = String(fd.get('message') || '').trim();
    const toEmail = siteData?.settings?.contactEmail || CONFIG.contactEmail || '';

    if (!name || !email || !message) {
      if (status) { status.textContent = 'Please fill in all the cute little details ✨'; status.className = 'form-status error'; }
      return;
    }

    if (btn) { btn.disabled = true; btn.querySelector('span').textContent = 'sending...'; }
    if (status) { status.textContent = ''; status.className = 'form-status'; }

    const { serviceId, templateId, publicKey } = CONFIG.emailjs || {};
    const canEmail = Boolean(serviceId && templateId && publicKey);

    try {
      if (canEmail) {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            template_params: {
              from_name: name,
              from_email: email,
              subject: subject,
              message: message,
              to_email: toEmail,
              reply_to: email,
            },
          }),
        });
        if (!res.ok) {
          const t = await res.text();
          throw new Error(t || 'Email send failed');
        }
        if (status) { status.textContent = 'Yay! Your message was sent 💌 Bhonduuu will see it soon.'; status.className = 'form-status success'; }
        form.reset();
      } else {
        // Mailto fallback
        const mailSubject = encodeURIComponent(`[Portfolio] ${subject} — from ${name}`);
        const mailBody = encodeURIComponent(
          `Hi Bhonduuu!\n\nName: ${name}\nEmail: ${email}\nWhat they want: ${subject}\n\nMessage:\n${message}\n`
        );
        window.location.href = `mailto:${toEmail}?subject=${mailSubject}&body=${mailBody}`;
        if (status) { status.textContent = 'Opened your email app with the message ready to send 💌'; status.className = 'form-status success'; }
        form.reset();
      }
    } catch (err) {
      console.error('Contact form error:', err);
      if (status) { status.textContent = 'Oops, something went wrong. You can try emailing directly 💌'; status.className = 'form-status error'; }
    } finally {
      if (btn) { btn.disabled = false; btn.querySelector('span').textContent = 'send the vibes'; }
    }
  });
}

/* ===========================
   CURSOR FOLLOW HEADLINE
   =========================== */
function initCursorFollowHeadline() {
  const el = $('hero-name-text');
  const wrap = $('cursor-follow-text');
  if (!el || !wrap) return;

  window.addEventListener('pointermove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (window.innerWidth / 2);
    const dy = (e.clientY - cy) / (window.innerHeight / 2);
    const maxX = 18;
    const maxY = 10;
    el.style.transform = `translate(${dx * maxX}px, ${dy * maxY}px) rotate(${dx * 2}deg)`;
  });
  window.addEventListener('pointerleave', () => {
    el.style.transform = '';
  });
}

/* ===========================
   ANIMATIONS (GSAP)
   =========================== */
function initAnimations() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  // Hero entrance
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero-eyebrow', { y: 20, opacity: 0, duration: 0.8 })
    .from('.hero-title-top', { y: 30, opacity: 0, duration: 0.8 }, '-=0.5')
    .from('.hero-name-text', { y: 80, opacity: 0, duration: 1, ease: 'power4.out' }, '-=0.55')
    .from('.hero-name-sticker', { scale: 0, opacity: 0, rotation: -30, duration: 0.7, ease: 'back.out(1.8)' }, '-=0.6')
    .from('.hero-tagline', { y: 24, opacity: 0, duration: 0.8 }, '-=0.5')
    .from('.hero-sub', { y: 24, opacity: 0, duration: 0.8 }, '-=0.6')
    .from('.hero-cta-row', { y: 20, opacity: 0, duration: 0.7 }, '-=0.55')
    .from('.hero-social-proof', { y: 16, opacity: 0, duration: 0.7 }, '-=0.5')
    .from('.collage-card-main', { x: 60, y: 40, opacity: 0, rotation: 8, duration: 1.1 }, '-=1.1')
    .from('.collage-card-float-a', { x: 40, y: -30, opacity: 0, rotation: 18, duration: 1 }, '-=0.9')
    .from('.collage-card-float-b', { x: 30, y: 40, opacity: 0, rotation: -14, duration: 0.9 }, '-=0.8')
    .from('.hero-badge', { scale: 0, opacity: 0, rotation: -30, duration: 0.8, ease: 'back.out(1.7)' }, '-=0.7')
    .from('.hero-doodle', { opacity: 0, scale: 0.5, stagger: 0.15, duration: 0.6 }, '-=0.7')
    .from('.scroll-cue', { opacity: 0, y: -10, duration: 0.6 }, '-=0.4');

  // Floating collage cards
  gsap.to('.collage-card-float-a', { y: -10, rotation: 9, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.collage-card-float-b', { y: 8, rotation: -8, duration: 3.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 0.4 });
  gsap.to('.hero-badge', { y: -6, rotation: -9, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 0.2 });

  // Parallax on hero collage based on scroll
  gsap.to('.collage-card-main', {
    yPercent: -10, rotation: -2,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
  });
  gsap.to('.collage-card-float-a', {
    yPercent: -18, xPercent: 6,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 }
  });
  gsap.to('.collage-card-float-b', {
    yPercent: -25, xPercent: -4,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.4 }
  });

  // Book-flip / 3D section reveals
  qa('.section-book').forEach((section, i) => {
    if (section.id === 'home') return; // hero handled separately
    gsap.fromTo(section,
      { opacity: 0.85, rotateX: 4, transformPerspective: 1200, transformOrigin: 'center top' },
      {
        opacity: 1, rotateX: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          end: 'top 35%',
          scrub: 1,
        }
      }
    );
  });

  // Section headings
  qa('.section-head').forEach((head) => {
    const items = head.querySelectorAll('.eyebrow, .section-title, .section-lead, .photo-rail-hint, .cats-badge');
    gsap.from(items, {
      scrollTrigger: { trigger: head, start: 'top 82%', once: true },
      y: 28, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out'
    });
  });

  // About
  gsap.from('.about-photo-back', {
    scrollTrigger: { trigger: '.about-photo-stack', start: 'top 80%', once: true },
    x: -40, y: 30, rotation: -14, opacity: 0, duration: 1, ease: 'power3.out'
  });
  gsap.from('.about-photo-front', {
    scrollTrigger: { trigger: '.about-photo-stack', start: 'top 80%', once: true },
    x: 40, y: 40, rotation: 10, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.15
  });
  gsap.from('.about-floating-note', {
    scrollTrigger: { trigger: '.about-photo-stack', start: 'top 75%', once: true },
    scale: 0.7, opacity: 0, duration: 0.8, ease: 'back.out(1.7)', delay: 0.4
  });
  gsap.from('.pill', {
    scrollTrigger: { trigger: '.about-pills', start: 'top 85%', once: true },
    y: 16, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'power2.out'
  });
  gsap.from('.stat', {
    scrollTrigger: { trigger: '.about-stats', start: 'top 88%', once: true },
    y: 20, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'power2.out'
  });

  // Gallery cards
  qa('.gallery-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      y: 50, opacity: 0, rotation: (i % 2 === 0 ? -2 : 2), duration: 0.8, ease: 'power3.out',
      delay: (i % 4) * 0.06
    });
  });

  // Reel cards
  qa('.reel-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      y: 60, opacity: 0, scale: 0.96, duration: 0.9, ease: 'power3.out',
      delay: (i % 4) * 0.08
    });
  });

  // Cat cards
  qa('.cat-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      y: 60, opacity: 0, rotation: (i % 2 === 0 ? -3 : 3), duration: 0.9, ease: 'power3.out',
      delay: i * 0.1
    });
  });

  // Contact
  gsap.from('.contact-card', {
    scrollTrigger: { trigger: '.contact-cards', start: 'top 85%', once: true },
    x: -30, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out'
  });
  gsap.from('.contact-form', {
    scrollTrigger: { trigger: '.contact-form', start: 'top 85%', once: true },
    y: 40, opacity: 0, duration: 1, ease: 'power3.out'
  });
}

/* ===========================
   3D TILT ON CARDS
   =========================== */
function initTiltCards() {
  // enabled on all devices
  const cards = qa('.gallery-card, .cat-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const rx = (0.5 - y) * 8;
      const ry = (x - 0.5) * 8;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

/* ===========================
   HERO COLLAGE MOUSE PARALLAX
   =========================== */
function initHeroParallax() {
  const visual = $('hero-visual');
  if (!visual) return;
  const layers = qa('[data-depth]', visual);
  visual.addEventListener('pointermove', (e) => {
    const r = visual.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    layers.forEach((el) => {
      const d = parseFloat(el.dataset.depth || '0.05');
      const moveX = x * d * 120;
      const moveY = y * d * 120;
      el.style.translate = `${moveX}px ${moveY}px`;
    });
  });
  visual.addEventListener('pointerleave', () => {
    layers.forEach((el) => { el.style.translate = ''; });
  });
}

/* ===========================
   INIT
   =========================== */
async function init() {
  await loadData();
  applySettings();
  renderHeroImages();
  renderGallery();
  renderCats();
  renderReels();

  initNav();
  initCursor();
  initCatEyes();
  initPhotoTrail();
  initFlashlight();
  initScrollGlass();
  initMusic();
  initMagnetic();
  initContactForm();
  initCursorFollowHeadline();
  initHeroParallax();
  initTiltCards();

  // Wait a tick for layout/images
  requestAnimationFrame(() => {
    initAnimations();
    ScrollTrigger.refresh();
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
  setTimeout(() => ScrollTrigger.refresh(), 600);
  setTimeout(() => ScrollTrigger.refresh(), 1600);
}

init();
