import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { MongoClient } from 'mongodb';
import { v2 as cloudinary } from 'cloudinary';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const PORT = process.env.PORT || 5174;
const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB = process.env.MONGODB_DB || 'bhonduuu_portfolio';
const MONGODB_COLLECTION = process.env.MONGODB_COLLECTION || 'site';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'bhonduuu123';

// Cloudinary config
const hasCloudinary = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Mongo
let db = null;
let collection = null;
async function initMongo() {
  if (!MONGODB_URI) {
    console.log('[server] MONGODB_URI not set. API will use in-memory fallback (not persistent).');
    return;
  }
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(MONGODB_DB);
  collection = db.collection(MONGODB_COLLECTION);
  console.log('[server] Connected to MongoDB');
}

// In-memory fallback if no mongo
let memoryData = null;

function defaultData() {
  return {
    settings: {
      siteName: 'Bhonduuu',
      tagline: 'cute chaos, dreamy frames & cat-approved vibes',
      about: "Hey, I’m Bhonduuu — a full-time cutie, part-time drama queen, and certified cat magnet. I love making reels, clicking photos, and turning random moments into aesthetic memories. If you like soft vibes, playful energy, and a little Bhundu chaos... you’re in the right place. 🐾",
      instagramHandle: '@bhonduuu',
      instagramUrl: 'https://www.instagram.com/bhonduuu/',
      contactEmail: process.env.CONTACT_TO_EMAIL || 'hello@example.com',
      songTitle: 'Bhonduuu’s vibe',
      songUrl: '/song.mp3',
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
    photos: [],
    reels: [],
    cats: [],
  };
}

async function readData() {
  if (collection) {
    const doc = await collection.findOne({ _id: 'main' });
    if (doc && doc.data) return doc.data;
    const d = defaultData();
    await collection.updateOne({ _id: 'main' }, { $set: { data: d, updatedAt: new Date() } }, { upsert: true });
    return d;
  }
  if (!memoryData) memoryData = defaultData();
  return memoryData;
}

async function writeData(data) {
  if (collection) {
    await collection.updateOne({ _id: 'main' }, { $set: { data, updatedAt: new Date() } }, { upsert: true });
    return data;
  }
  memoryData = data;
  return data;
}

function requireAdmin(req, res, next) {
  const pw = req.headers['x-admin-password'] || req.body?.password || '';
  if (pw !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

// Routes
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    mongo: Boolean(collection),
    cloudinary: hasCloudinary,
    ts: new Date().toISOString(),
  });
});

// Heartbeat for Render (prevents spin-down when pinged by cron/uptime monitor)
app.get('/api/heartbeat', (req, res) => {
  res.status(200).send('ok');
});
app.get('/healthz', (req, res) => res.status(200).send('ok'));

// Optional self-ping (set RENDER_EXTERNAL_URL or SELF_PING_URL in env)
const selfPingUrl = process.env.SELF_PING_URL || process.env.RENDER_EXTERNAL_URL;
if (selfPingUrl) {
  const pingUrl = selfPingUrl.replace(/\/$/, '') + '/api/heartbeat';
  setInterval(async () => {
    try {
      const r = await fetch(pingUrl);
      console.log('[heartbeat] ping', r.status);
    } catch (e) {
      console.warn('[heartbeat] failed', e.message);
    }
  }, 4 * 60 * 1000); // every 4 minutes
}

app.get('/api/data', async (req, res) => {
  try {
    const data = await readData();
    res.json({ ok: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/data', requireAdmin, async (req, res) => {
  try {
    const data = req.body?.data;
    if (!data || typeof data !== 'object') return res.status(400).json({ ok: false, error: 'Missing data' });
    await writeData(data);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/upload', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!hasCloudinary) {
      return res.status(400).json({ ok: false, error: 'Cloudinary not configured on server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in .env' });
    }
    if (!req.file) return res.status(400).json({ ok: false, error: 'No file uploaded' });

    const folder = process.env.CLOUDINARY_FOLDER || 'bhonduuu-portfolio';
    const resourceType = req.file.mimetype.startsWith('video/') ? 'video'
      : req.file.mimetype.startsWith('audio/') ? 'video' // cloudinary treats audio as video/resource
      : 'image';

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'auto' },
        (error, uploaded) => {
          if (error) reject(error);
          else resolve(uploaded);
        }
      );
      stream.end(req.file.buffer);
    });

    res.json({ ok: true, url: result.secure_url, publicId: result.public_id, resourceType: result.resource_type });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Spotify search (client credentials) - for song picker
let spotifyToken = null;
let spotifyTokenExpires = 0;
async function getSpotifyToken() {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) throw new Error('Spotify not configured');
  if (spotifyToken && Date.now() < spotifyTokenExpires) return spotifyToken;
  const body = new URLSearchParams({ grant_type: 'client_credentials' });
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': 'Basic ' + Buffer.from(id + ':' + secret).toString('base64'),
    },
    body,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error_description || json.error || 'Spotify auth failed');
  spotifyToken = json.access_token;
  spotifyTokenExpires = Date.now() + (json.expires_in - 60) * 1000;
  return spotifyToken;
}

app.get('/api/spotify/search', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.json({ ok: true, items: [] });
    const token = await getSpotifyToken();
    const r = await fetch(`https://api.spotify.com/v1/search?type=track&limit=8&q=${encodeURIComponent(q)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await r.json();
    if (!r.ok) return res.status(400).json({ ok: false, error: json.error?.message || 'Spotify search failed' });
    const items = (json.tracks?.items || []).map(t => ({
      id: t.id,
      title: `${t.name} — ${(t.artists||[]).map(a=>a.name).join(', ')}`,
      url: t.external_urls?.spotify || '',
      previewUrl: t.preview_url || '',
      image: t.album?.images?.[2]?.url || t.album?.images?.[0]?.url || '',
    }));
    res.json({ ok: true, items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/spotify/resolve', async (req, res) => {
  try {
    const url = String(req.query.url || '').trim();
    const m = url.match(/open\.spotify\.com\/track\/([A-Za-z0-9]+)/);
    if (!m) return res.json({ ok: true, item: null });
    const token = await getSpotifyToken();
    const r = await fetch(`https://api.spotify.com/v1/tracks/${m[1]}`, { headers: { Authorization: `Bearer ${token}` } });
    const t = await r.json();
    if (!r.ok) return res.status(400).json({ ok:false, error: t.error?.message || 'Spotify track fetch failed' });
    res.json({ ok:true, item: {
      id: t.id,
      title: `${t.name} — ${(t.artists||[]).map(a=>a.name).join(', ')}`,
      url: t.external_urls?.spotify || url,
      previewUrl: t.preview_url || '',
      image: t.album?.images?.[0]?.url || '',
    }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok:false, error: err.message });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !message) return res.status(400).json({ ok: false, error: 'Missing fields' });

    const to = process.env.CONTACT_TO_EMAIL || process.env.SMTP_USER;
    const canMail = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && to);

    if (!canMail) {
      // No SMTP configured - return ok:false with hint so frontend can fallback to mailto
      return res.status(400).json({ ok: false, error: 'SMTP not configured on server', fallback: 'mailto' });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: `"Bhonduuu Portfolio" <${process.env.SMTP_USER}>`,
      to,
      replyTo: email,
      subject: `[Portfolio] ${subject || 'Message'} — from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || ''}\n\nMessage:\n${message}`,
    });

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Serve built site
app.use(express.static(path.join(__dirname, 'dist')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'dist', 'admin.html')));
app.get('/admin.html', (req, res) => res.sendFile(path.join(__dirname, 'dist', 'admin.html')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));
// SPA/static fallback (Express 5 compatible)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

initMongo()
  .catch((err) => {
    console.error('[server] MongoDB connection failed, starting without DB:', err.message);
    db = null;
    collection = null;
  })
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`[server] Running on http://127.0.0.1:${PORT}`);
      console.log(`[server] Admin: http://127.0.0.1:${PORT}/admin.html`);
      console.log(`[server] Mongo connected: ${Boolean(collection)}`);
    });
  });
