import { CONFIG } from './config.js';

const LS_KEY = 'bhonduuu_portfolio_data_v1';

function defaultData() {
  return {
    settings: {
      siteName: CONFIG.siteName,
      tagline: CONFIG.tagline,
      about: CONFIG.about,
      instagramHandle: CONFIG.instagramHandle,
      instagramUrl: CONFIG.instagramUrl,
      contactEmail: CONFIG.contactEmail,
      songTitle: CONFIG.defaultSong.title || 'Bhonduuu’s vibe',
      songUrl: CONFIG.defaultSong.url || '/song.mp3',
      playlist: [],
      defaultSongIndex: 0,
      heroEyebrow: 'welcome to my little corner',
      heroTitleTop: "hey, i'm",
      heroSub: 'making reels, clicking cute photos, and romanticizing life one frame at a time.',
      heroSubFunny: '(also accepting snacks & cat pics.)',
      aboutEyebrow: 'about the Bhonduuu',
      aboutTitle: 'cute face, chaotic grace.',
      galleryEyebrow: 'my little gallery',
      galleryTitle: 'frames full of feelings',
      galleryLead: 'Cute moments, dreamy clicks, and random Bhonduuu energy — all in one place.',
      reelsEyebrow: 'reel energy',
      reelsTitle: 'little moments in motion',
      reelsLead: 'Reels, vibes, and main-character behavior. Tap to watch.',
      catsEyebrow: 'the real bosses',
      catsTitle: 'my purr-fect little world',
      catsLead: "Because every cute portfolio needs a cat section. Obviously. (They run this place.)",
      contactEyebrow: "let's create something cute",
      contactTitle: 'wanna collab?',
      contactLead: "Got a fun idea, a cute project, or something aesthetic in mind? Slide into my inbox — I don’t bite. (But my cat might judge you.)",
      contactNote: 'Open for collabs, shoots, reels & cute creative chaos.',
      footerNote: 'cute chaos, dreamy frames & cat-approved vibes.',
    },
    photos: (CONFIG.demoPhotos || []).map((p, i) => ({ id: `demo-photo-${i}`, ...p, createdAt: Date.now() - i * 1000 })),
    cats: (CONFIG.demoCats || []).map((p, i) => ({ id: `demo-cat-${i}`, ...p, createdAt: Date.now() - i * 1000 })),
    reels: (CONFIG.demoReels || []).map((p, i) => ({ id: `demo-reel-${i}`, ...p, createdAt: Date.now() - i * 1000 })),
  };
}

function getAdminPassword() {
  return sessionStorage.getItem('bhonduuu_admin_password') || CONFIG.adminPassword || '';
}

async function tryApiLoad() {
  try {
    const res = await fetch('/api/data', { method: 'GET' });
    if (!res.ok) return null;
    const json = await res.json();
    if (json && json.ok && json.data) return json.data;
    return null;
  } catch {
    return null;
  }
}

async function tryApiSave(data) {
  try {
    const res = await fetch('/api/data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': getAdminPassword(),
      },
      body: JSON.stringify({ data }),
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(t || `API save failed (${res.status})`);
    }
    const json = await res.json();
    return Boolean(json && json.ok);
  } catch (err) {
    console.warn('API save failed:', err);
    return false;
  }
}

function hasFirebase() {
  const f = CONFIG.firebase || {};
  return Boolean(f.apiKey && f.projectId);
}

function firestoreDocUrl() {
  const { projectId } = CONFIG.firebase;
  const col = CONFIG.firestoreCollection || 'bhonduuu_site';
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${col}/main?key=${encodeURIComponent(CONFIG.firebase.apiKey)}`;
}

function parseFirestoreDoc(doc) {
  try {
    const raw = doc?.fields?.payload?.stringValue;
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function toFirestoreBody(data) {
  return {
    fields: {
      payload: { stringValue: JSON.stringify(data) },
      updatedAt: { stringValue: new Date().toISOString() },
    },
  };
}

async function loadFromFirestore() {
  const res = await fetch(firestoreDocUrl(), { method: 'GET' });
  if (!res.ok) return null;
  const doc = await res.json();
  return parseFirestoreDoc(doc);
}

async function saveToFirestore(data) {
  const url = firestoreDocUrl();
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toFirestoreBody(data)),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Firestore save failed: ${res.status} ${text}`);
  }
  return res.json();
}

function loadFromLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveToLocal(data) {
  localStorage.setItem(LS_KEY, JSON.stringify(data));
}

export const Store = {
  mode() {
    // Heuristic: if we're on same origin with API, admin will see "API" after first load.
    if (window.__BHONDUUU_STORE_MODE__) return window.__BHONDUUU_STORE_MODE__;
    if (hasFirebase()) return 'firebase';
    return 'local';
  },

  async load() {
    // 1) local API (MongoDB backend) - best when running server
    const apiData = await tryApiLoad();
    if (apiData) {
      window.__BHONDUUU_STORE_MODE__ = 'api';
      saveToLocal(apiData);
      return apiData;
    }

    // 2) Firebase
    if (hasFirebase()) {
      try {
        const remote = await loadFromFirestore();
        if (remote) {
          saveToLocal(remote);
          window.__BHONDUUU_STORE_MODE__ = 'firebase';
          return remote;
        }
      } catch (err) {
        console.warn('Firestore load failed, falling back to local/demo:', err);
      }
    }

    // 3) localStorage
    const local = loadFromLocal();
    if (local) {
      window.__BHONDUUU_STORE_MODE__ = 'local';
      return local;
    }

    window.__BHONDUUU_STORE_MODE__ = 'local';
    return defaultData();
  },

  async save(data) {
    saveToLocal(data);

    // Try API first
    const apiOk = await tryApiSave(data);
    if (apiOk) {
      window.__BHONDUUU_STORE_MODE__ = 'api';
      return data;
    }

    // Then Firebase
    if (hasFirebase()) {
      await saveToFirestore(data);
      window.__BHONDUUU_STORE_MODE__ = 'firebase';
    }
    return data;
  },

  async resetToDemo() {
    const data = defaultData();
    await this.save(data);
    return data;
  },
};
