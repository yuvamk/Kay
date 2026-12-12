import { CONFIG } from './config.js';
import { Store } from './store.js';
import { hasCloudinary, uploadToCloudinary } from './cloudinary.js';

let data = null;

function $(id) { return document.getElementById(id); }
function qa(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }
function uid(prefix = 'id') { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }

function esc(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function setStatus(id, msg, type = '') {
  const el = $(id);
  if (!el) return;
  el.textContent = msg;
  el.className = `form-status ${type}`.trim();
}

function showProgress(wrapId, barId, textId, percent, text) {
  const wrap = $(wrapId);
  const bar = $(barId);
  const t = $(textId);
  if (wrap) wrap.classList.add('show');
  if (bar) bar.style.width = `${percent}%`;
  if (t) t.textContent = text || `${percent}%`;
}
function hideProgress(wrapId, barId, textId) {
  const wrap = $(wrapId);
  const bar = $(barId);
  const t = $(textId);
  if (wrap) wrap.classList.remove('show');
  if (bar) bar.style.width = '0%';
  if (t) t.textContent = '';
}

/* ------------------ AUTH ------------------ */
function isAuthed() {
  return sessionStorage.getItem('bhonduuu_admin_auth') === '1';
}
function setAuthed(v, password = '') {
  if (v) {
    sessionStorage.setItem('bhonduuu_admin_auth', '1');
    if (password) sessionStorage.setItem('bhonduuu_admin_password', password);
  } else {
    sessionStorage.removeItem('bhonduuu_admin_auth');
    sessionStorage.removeItem('bhonduuu_admin_password');
  }
}

function initLogin() {
  const form = $('login-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const pw = $('password-input').value;
    // Client-side gate; server also validates on API calls.
    if (pw && pw === CONFIG.adminPassword) {
      setAuthed(true, pw);
      $('login-wrap').classList.add('hidden');
      $('admin-app').classList.remove('hidden');
      bootAdmin();
    } else {
      setStatus('login-status', 'Wrong password. Try again, Bhonduuu 😼', 'error');
    }
  });
}

function logout() {
  setAuthed(false);
  location.reload();
}

/* ------------------ DATA ------------------ */
async function load() {
  data = await Store.load();
  // Ensure shape
  data.settings = data.settings || {};
  data.photos = data.photos || [];
  data.reels = data.reels || [];
  data.cats = data.cats || [];
}

async function save() {
  await Store.save(data);
}

/* ------------------ RENDER ------------------ */
function renderStatus() {
  // status UI removed for simplicity
}

function renderPhotos() {
  const list = $('photos-list');
  const items = data.photos || [];
  $('photos-count').textContent = String(items.length);
  if (!items.length) {
    list.innerHTML = '<div class="empty-list">No photos yet. Add your first cute pic ✨</div>';
    return;
  }
  list.innerHTML = items.slice().reverse().map((p) => `
    <div class="item-card">
      <img class="item-thumb" src="${esc(p.url)}" alt="photo" onerror="this.style.opacity='0.3'" />
      <div>
        <div class="item-title">${esc(p.caption || 'Untitled photo')}</div>
        <div class="item-meta">${esc((p.url || '').slice(0, 70))}${(p.url||'').length>70?'...':''}</div>
      </div>
      <div class="item-actions">
        <button class="btn-danger" data-action="delete-photo" data-id="${esc(p.id)}">Delete</button>
      </div>
    </div>
  `).join('');
}

function renderCats() {
  const list = $('cats-list');
  const items = data.cats || [];
  $('cats-count').textContent = String(items.length);
  if (!items.length) {
    list.innerHTML = '<div class="empty-list">No cat pics yet. The bosses are waiting 🐾</div>';
    return;
  }
  list.innerHTML = items.slice().reverse().map((p) => `
    <div class="item-card">
      <img class="item-thumb cat" src="${esc(p.url)}" alt="cat" onerror="this.style.opacity='0.3'" />
      <div>
        <div class="item-title">${esc(p.name || 'Cat')}</div>
        <div class="item-meta">${esc(p.caption || '')}</div>
      </div>
      <div class="item-actions">
        <button class="btn-danger" data-action="delete-cat" data-id="${esc(p.id)}">Delete</button>
      </div>
    </div>
  `).join('');
}

function renderReels() {
  const list = $('reels-list');
  const items = data.reels || [];
  $('reels-count').textContent = String(items.length);
  if (!items.length) {
    list.innerHTML = '<div class="empty-list">No reels yet. Add an Instagram reel link or video 🎬</div>';
    return;
  }
  list.innerHTML = items.slice().reverse().map((p) => `
    <div class="item-card">
      <div class="item-thumb reel">🎬</div>
      <div>
        <div class="item-title">${esc(p.caption || 'Reel')}</div>
        <div class="item-meta">${esc((p.url || '').slice(0, 80))}${(p.url||'').length>80?'...':''}</div>
      </div>
      <div class="item-actions">
        <a class="btn-ghost btn-small" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Open</a>
        <button class="btn-danger" data-action="delete-reel" data-id="${esc(p.id)}">Delete</button>
      </div>
    </div>
  `).join('');
}

function renderPlaylist() {
  const list = $('playlist-list');
  if (!list) return;
  const items = Array.isArray(data.settings.playlist) ? data.settings.playlist : [];
  const count = $('playlist-count');
  if (count) count.textContent = String(items.length);
  if (!items.length) {
    list.innerHTML = '<div class="empty-list">No songs yet. Add a Spotify link or an audio link above.</div>';
    return;
  }
  const def = Number(data.settings.defaultSongIndex || 0);
  list.innerHTML = items.map((item, i) => `
    <div class="item-card">
      <div class="item-thumb reel" style="height:72px;width:72px;">${/spotify\.com/.test(item.url||'') ? '🟢' : '🎵'}</div>
      <div>
        <div class="item-title">${esc(item.title || 'Song')} ${i===def ? '<span style="color:#c05f74;font-size:0.75rem;">(default)</span>' : ''}</div>
        <div class="item-meta">${esc((item.url||'').slice(0,70))}${(item.url||'').length>70?'...':''}</div>
      </div>
      <div class="item-actions">
        <button class="btn-ghost btn-small" data-action="set-default-song" data-index="${i}">Set default</button>
        <button class="btn-danger" data-action="delete-song" data-index="${i}">Delete</button>
      </div>
    </div>
  `).join('');
}

function renderSettings() {
  const s = data.settings || {};
  { const el=$('setting-name'); if(el) el.value = s.siteName || CONFIG.siteName || ''; }
  { const el=$('setting-tagline'); if(el) el.value = s.tagline || CONFIG.tagline || ''; }
  { const el=$('setting-about'); if(el) el.value = s.about || CONFIG.about || ''; }
  { const el=$('setting-ig-handle'); if(el) el.value = s.instagramHandle || CONFIG.instagramHandle || ''; }
  { const el=$('setting-ig-url'); if(el) el.value = s.instagramUrl || CONFIG.instagramUrl || ''; }
  { const el=$('setting-email'); if(el) el.value = s.contactEmail || CONFIG.contactEmail || ''; }
  const st = $('song-title'); if (st) st.value = s.songTitle || CONFIG.defaultSong.title || '';
  const su = $('song-url'); if (su) su.value = s.songUrl || CONFIG.defaultSong.url || '';

  // Dynamic text fields
  const setVal = (id, val) => { const el = $(id); if (el) el.value = val || ''; };
  setVal('setting-hero-eyebrow', s.heroEyebrow);
  setVal('setting-hero-top', s.heroTitleTop);
  setVal('setting-hero-sub', s.heroSub);
  setVal('setting-hero-sub-funny', s.heroSubFunny);
  setVal('setting-about-eyebrow', s.aboutEyebrow);
  setVal('setting-about-title', s.aboutTitle);
  setVal('setting-gallery-title', s.galleryTitle);
  setVal('setting-gallery-lead', s.galleryLead);
  setVal('setting-reels-title', s.reelsTitle);
  setVal('setting-reels-lead', s.reelsLead);
  setVal('setting-cats-title', s.catsTitle);
  setVal('setting-cats-lead', s.catsLead);
  setVal('setting-contact-title', s.contactTitle);
  setVal('setting-contact-lead', s.contactLead);
  setVal('setting-contact-note', s.contactNote);
  setVal('setting-footer-note', s.footerNote);
}

function renderAll() {
  renderStatus();
  renderPhotos();
  renderCats();
  renderReels();
  renderSettings();
  renderPlaylist();
}

/* ------------------ ACTIONS ------------------ */
async function uploadViaServer(file, progress) {
  const fd = new FormData();
  fd.append('file', file);
  const pw = sessionStorage.getItem('bhonduuu_admin_password') || CONFIG.adminPassword || '';
  const result = await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.setRequestHeader('x-admin-password', pw);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const p = Math.round((e.loaded / e.total) * 100);
        showProgress(progress.wrap, progress.bar, progress.text, p, `Uploading... ${p}%`);
      }
    };
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json.ok) resolve(json);
        else reject(new Error(json?.error || 'Server upload failed'));
      } catch (err) { reject(err); }
    };
    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(fd);
  });
  return result;
}

async function handleUploadOrUrl({ fileInputId, urlInputId, progress, statusId, kind }) {
  const file = $(fileInputId).files[0];
  const urlValue = $(urlInputId).value.trim();

  if (file) {
    showProgress(progress.wrap, progress.bar, progress.text, 0, 'Uploading...');
    // Prefer server upload (uses .env Cloudinary secrets / Mongo backend)
    try {
      const result = await uploadViaServer(file, progress);
      showProgress(progress.wrap, progress.bar, progress.text, 100, 'Uploaded!');
      return { url: result.url, resourceType: result.resourceType || kind };
    } catch (serverErr) {
      console.warn('Server upload failed, trying client Cloudinary:', serverErr);
      // Fallback to client-side Cloudinary unsigned upload
      if (!hasCloudinary()) {
        throw new Error(serverErr.message || 'Upload failed. Configure Cloudinary in .env (server) or src/config.js (client).');
      }
      const result = await uploadToCloudinary(file, {
        onProgress: (p) => showProgress(progress.wrap, progress.bar, progress.text, p, `Uploading... ${p}%`),
      });
      showProgress(progress.wrap, progress.bar, progress.text, 100, 'Uploaded!');
      return { url: result.url, resourceType: result.resourceType };
    }
  }

  if (urlValue) return { url: urlValue, resourceType: kind };

  throw new Error('Please upload a file or paste a URL.');
}

function bindTabs() {
  qa('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      qa('.tab').forEach(t => t.classList.remove('active'));
      qa('.tab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = $(`tab-${tab.dataset.tab}`);
      if (panel) panel.classList.add('active');
    });
  });
}

function bindDelete() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (!id) return;

    if (action === 'delete-photo') {
      if (!confirm('Delete this photo?')) return;
      data.photos = data.photos.filter(p => p.id !== id);
      await save(); renderPhotos();
    }
    if (action === 'delete-cat') {
      if (!confirm('Delete this cat photo?')) return;
      data.cats = data.cats.filter(p => p.id !== id);
      await save(); renderCats();
    }
    if (action === 'delete-reel') {
      if (!confirm('Delete this reel?')) return;
      data.reels = data.reels.filter(p => p.id !== id);
      await save(); renderReels();
    }
    if (action === 'delete-song') {
      const idx = Number(btn.dataset.index);
      if (!confirm('Remove this song?')) return;
      data.settings.playlist = (data.settings.playlist || []).filter((_, i) => i !== idx);
      if (data.settings.defaultSongIndex >= data.settings.playlist.length) data.settings.defaultSongIndex = 0;
      // sync legacy fields
      const def = data.settings.playlist[data.settings.defaultSongIndex] || null;
      data.settings.songUrl = def?.url || '';
      data.settings.songTitle = def?.title || '';
      await save(); renderPlaylist();
    }
    if (action === 'set-default-song') {
      const idx = Number(btn.dataset.index);
      data.settings.defaultSongIndex = idx;
      const def = (data.settings.playlist || [])[idx];
      if (def) { data.settings.songUrl = def.url; data.settings.songTitle = def.title || ''; }
      await save(); renderPlaylist();
      setStatus('song-status', 'Default song updated ✨', 'success');
    }
  });
}

function bindForms() {
  // Photo form
  $('photo-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('photo-submit');
    btn.disabled = true; btn.textContent = 'adding...';
    setStatus('photo-status', '');
    try {
      const { url } = await handleUploadOrUrl({
        fileInputId: 'photo-file',
        urlInputId: 'photo-url',
        progress: { wrap: 'photo-progress-wrap', bar: 'photo-progress', text: 'photo-progress-text' },
        statusId: 'photo-status',
        kind: 'image',
      });
      const caption = $('photo-caption').value.trim();
      data.photos.push({ id: uid('photo'), url, caption, createdAt: Date.now() });
      await save();
      renderPhotos();
      $('photo-form').reset();
      hideProgress('photo-progress-wrap', 'photo-progress', 'photo-progress-text');
      setStatus('photo-status', 'Photo added! ✨', 'success');
    } catch (err) {
      console.error(err);
      setStatus('photo-status', err.message || 'Failed to add photo.', 'error');
    } finally {
      btn.disabled = false; btn.textContent = 'add photo ✨';
    }
  });

  // Cat form
  $('cat-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('cat-submit');
    btn.disabled = true; btn.textContent = 'adding...';
    setStatus('cat-status', '');
    try {
      const { url } = await handleUploadOrUrl({
        fileInputId: 'cat-file',
        urlInputId: 'cat-url',
        progress: { wrap: 'cat-progress-wrap', bar: 'cat-progress', text: 'cat-progress-text' },
        statusId: 'cat-status',
        kind: 'image',
      });
      const name = $('cat-name').value.trim();
      const caption = $('cat-caption').value.trim();
      data.cats.push({ id: uid('cat'), url, name, caption, createdAt: Date.now() });
      await save();
      renderCats();
      $('cat-form').reset();
      hideProgress('cat-progress-wrap', 'cat-progress', 'cat-progress-text');
      setStatus('cat-status', 'Cat added! 🐾', 'success');
    } catch (err) {
      console.error(err);
      setStatus('cat-status', err.message || 'Failed to add cat.', 'error');
    } finally {
      btn.disabled = false; btn.textContent = 'add cat 🐱';
    }
  });

  // Reel form
  $('reel-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('reel-submit');
    btn.disabled = true; btn.textContent = 'adding...';
    setStatus('reel-status', '');
    try {
      const file = $('reel-file').files[0];
      let url = $('reel-url').value.trim();
      let resourceType = 'video';

      if (file) {
        showProgress('reel-progress-wrap', 'reel-progress', 'reel-progress-text', 0, 'Uploading...');
        try {
          const result = await uploadViaServer(file, { wrap: 'reel-progress-wrap', bar: 'reel-progress', text: 'reel-progress-text' });
          url = result.url;
          resourceType = result.resourceType || 'video';
          showProgress('reel-progress-wrap', 'reel-progress', 'reel-progress-text', 100, 'Uploaded!');
        } catch (serverErr) {
          console.warn('Server upload failed, trying client Cloudinary:', serverErr);
          if (!hasCloudinary()) throw new Error(serverErr.message || 'Upload failed. Configure Cloudinary in .env or src/config.js.');
          const result = await uploadToCloudinary(file, {
            onProgress: (p) => showProgress('reel-progress-wrap', 'reel-progress', 'reel-progress-text', p, `Uploading... ${p}%`),
          });
          url = result.url;
          resourceType = result.resourceType || 'video';
          showProgress('reel-progress-wrap', 'reel-progress', 'reel-progress-text', 100, 'Uploaded!');
        }
      }

      if (!url) throw new Error('Please upload a video or paste a reel/video URL.');

      const caption = $('reel-caption').value.trim();
      const thumbnail = $('reel-thumb').value.trim();
      data.reels.push({ id: uid('reel'), url, caption, thumbnail, resourceType, createdAt: Date.now() });
      await save();
      renderReels();
      $('reel-form').reset();
      hideProgress('reel-progress-wrap', 'reel-progress', 'reel-progress-text');
      setStatus('reel-status', 'Reel added! 🎬', 'success');
    } catch (err) {
      console.error(err);
      setStatus('reel-status', err.message || 'Failed to add reel.', 'error');
    } finally {
      btn.disabled = false; btn.textContent = 'add reel ✨';
    }
  });

  // Settings form
  $('settings-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      data.settings.siteName = $('setting-name').value.trim() || CONFIG.siteName;
      data.settings.tagline = $('setting-tagline').value.trim() || CONFIG.tagline;
      data.settings.about = $('setting-about').value.trim() || CONFIG.about;
      data.settings.instagramHandle = $('setting-ig-handle').value.trim() || CONFIG.instagramHandle;
      data.settings.instagramUrl = $('setting-ig-url').value.trim() || CONFIG.instagramUrl;
      data.settings.contactEmail = $('setting-email').value.trim() || CONFIG.contactEmail;

      // Dynamic text fields
      const g = (id) => { const el = $(id); return el ? el.value.trim() : ''; };
      const prev = data.settings || {};
      data.settings.heroEyebrow = g('setting-hero-eyebrow') || prev.heroEyebrow;
      data.settings.heroTitleTop = g('setting-hero-top') || prev.heroTitleTop;
      data.settings.heroSub = g('setting-hero-sub') || prev.heroSub;
      data.settings.heroSubFunny = g('setting-hero-sub-funny') || prev.heroSubFunny;
      data.settings.aboutEyebrow = g('setting-about-eyebrow') || prev.aboutEyebrow;
      data.settings.aboutTitle = g('setting-about-title') || prev.aboutTitle;
      data.settings.galleryTitle = g('setting-gallery-title') || prev.galleryTitle;
      data.settings.galleryLead = g('setting-gallery-lead') || prev.galleryLead;
      data.settings.reelsTitle = g('setting-reels-title') || prev.reelsTitle;
      data.settings.reelsLead = g('setting-reels-lead') || prev.reelsLead;
      data.settings.catsTitle = g('setting-cats-title') || prev.catsTitle;
      data.settings.catsLead = g('setting-cats-lead') || prev.catsLead;
      data.settings.contactTitle = g('setting-contact-title') || prev.contactTitle;
      data.settings.contactLead = g('setting-contact-lead') || prev.contactLead;
      data.settings.contactNote = g('setting-contact-note') || prev.contactNote;
      data.settings.footerNote = g('setting-footer-note') || prev.footerNote;

      await save();
      setStatus('settings-status', 'Settings saved! Refresh the website to see changes ✨', 'success');
    } catch (err) {
      console.error(err);
      setStatus('settings-status', err.message || 'Failed to save settings.', 'error');
    }
  });

  // Admin Spotify search (select + save as default)
  const adminSearch = $('admin-song-search');
  const adminResults = $('admin-song-results');
  let adminSearchTimer = null;
  async function doAdminSongSearch(q) {
    if (!adminResults) return;
    if (!q || q.trim().length < 2) { adminResults.innerHTML = '<div class="empty-list">Search a song from Spotify.</div>'; return; }
    adminResults.innerHTML = '<div class="empty-list">Searching...</div>';
    try {
      const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(q.trim())}`);
      const json = await res.json();
      const items = json.items || [];
      if (!items.length) { adminResults.innerHTML = '<div class="empty-list">No songs found.</div>'; return; }
      adminResults.innerHTML = items.map((item, i) => `
        <div class="item-card">
          <div class="item-thumb cat" style="width:56px;height:56px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
            ${item.image ? `<img src="${esc(item.image)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">` : '🎵'}
          </div>
          <div>
            <div class="item-title">${esc(item.title || 'Song')}</div>
            <div class="item-meta">Spotify track</div>
          </div>
          <div class="item-actions">
            <button class="btn-ghost btn-small" type="button" data-pick-song="${i}">Use this</button>
          </div>
        </div>
      `).join('');
      qa('[data-pick-song]', adminResults).forEach((btn) => {
        btn.addEventListener('click', async () => {
          const item = items[Number(btn.dataset.pickSong)];
          if (!item) return;
          try {
            if (!Array.isArray(data.settings.playlist)) data.settings.playlist = [];
            data.settings.playlist.push({
              id: uid('song'),
              title: item.title || 'Spotify song',
              url: item.url || '',
              previewUrl: item.previewUrl || '',
              image: item.image || '',
              createdAt: Date.now(),
            });
            data.settings.defaultSongIndex = data.settings.playlist.length - 1;
            const def = data.settings.playlist[data.settings.defaultSongIndex];
            data.settings.songUrl = def.url;
            data.settings.songTitle = def.title || '';
            await save();
            renderPlaylist();
            setStatus('song-status', 'Song selected and set as default ✨', 'success');
          } catch (err) {
            console.error(err);
            setStatus('song-status', err.message || 'Failed to save song.', 'error');
          }
        });
      });
    } catch (err) {
      console.warn(err);
      adminResults.innerHTML = '<div class="empty-list">Search failed. Make sure Spotify is connected.</div>';
    }
  }
  if (adminSearch) {
    adminSearch.addEventListener('input', () => {
      clearTimeout(adminSearchTimer);
      adminSearchTimer = setTimeout(() => doAdminSongSearch(adminSearch.value), 350);
    });
  }
}

/* ------------------ BOOT ------------------ */
async function bootAdmin() {
  try {
    await load();
  } catch (e) {
    console.error('Load failed', e);
    data = { settings: {}, photos: [], reels: [], cats: [] };
  }
  renderAll();
  bindTabs();
  bindDelete();
  bindForms();
  const logoutBtn = $('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
}

function init() {
  if (isAuthed()) {
    $('login-wrap').classList.add('hidden');
    $('admin-app').classList.remove('hidden');
    bootAdmin();
  } else {
    initLogin();
  }
}

init();
