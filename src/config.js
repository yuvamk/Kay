/**
 * ==========================================================
 *  SITE CONFIG — fill these in to make everything dynamic
 * ==========================================================
 * The site works in DEMO MODE without these keys.
 * When you add keys, uploads/emails/data become fully live.
 */

export const CONFIG = {
  /* -----------------------------
   *  BASIC PROFILE
   * ----------------------------- */
  siteName: 'Bhonduuu',
  // Shown in hero (no "model" word anywhere)
  tagline: 'cute chaos, dreamy frames & cat-approved vibes',
  about:
    "Hey, I’m Bhonduuu — a full-time cutie, part-time drama queen, and certified cat magnet. I love making reels, clicking photos, and turning random moments into aesthetic memories. If you like soft vibes, playful energy, and a little Bhundu chaos... you’re in the right place. 🐾",
  instagramHandle: '@bhonduuu', // change to real handle
  instagramUrl: 'https://www.instagram.com/bhonduuu/', // change to real URL
  contactEmail: 'hello@example.com', // where contact form emails should go (also used as mailto fallback)

  /* -----------------------------
   *  ADMIN
   * ----------------------------- */
  // Simple password for /admin.html (change this!)
  adminPassword: 'bhonduuu123',

  /* -----------------------------
   *  CLOUDINARY (for photo/video uploads)
   * -----------------------------
   * 1. Create a Cloudinary account: https://cloudinary.com
   * 2. Go to Settings > Upload > Upload presets
   * 3. Create an UNSIGNED preset
   * 4. Paste cloud name + preset below
   */
  cloudinary: {
    cloudName: '', // e.g. 'your-cloud-name'
    uploadPreset: '', // e.g. 'bhonduuu_unsigned'
    folder: 'bhonduuu-portfolio',
  },

  /* -----------------------------
   *  FIREBASE (optional, for dynamic data across devices)
   * -----------------------------
   * If left empty, the site uses localStorage (works for demo/single browser).
   * For real dynamic data:
   * 1. Create Firebase project: https://console.firebase.google.com
   * 2. Enable Firestore Database
   * 3. Create a web app and paste config below
   */
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
  },
  // Firestore collection name
  firestoreCollection: 'bhonduuu_site',

  /* -----------------------------
   *  EMAILJS (for contact form emails)
   * -----------------------------
   * 1. Create account: https://www.emailjs.com
   * 2. Add an email service + template
   * 3. In template, use variables:
   *    {{from_name}} {{from_email}} {{subject}} {{message}} {{to_email}}
   * 4. Paste keys below
   */
  emailjs: {
    publicKey: '',   // e.g. 'AbCdEfGh...'
    serviceId: '',   // e.g. 'service_xxx'
    templateId: '',  // e.g. 'template_xxx'
  },

  /* -----------------------------
   *  DEFAULT SONG (can be changed from admin panel)
   * -----------------------------
   * Use a direct .mp3 URL (Cloudinary can host audio too) or place a file in public/song.mp3
   */
  defaultSong: {
    title: 'Bhonduuu’s vibe',
    // Leave empty to use /song.mp3 from public folder
    url: '/song.mp3',
  },

  /* -----------------------------
   *  DEMO CONTENT (shown when no data is saved yet)
   * ----------------------------- */
  demoPhotos: [
    { url: '/photos/1.jpg', caption: 'soft smile, softer vibes' },
    { url: '/photos/2.jpg', caption: 'main character moment' },
    { url: '/photos/3.jpg', caption: 'cute but chaotic' },
    { url: '/photos/4.jpg', caption: 'that golden glow' },
    { url: '/photos/5.jpg', caption: 'dreamy little moment' },
    { url: '/photos/6.jpg', caption: 'just Bhonduuu being Bhonduuu' },
  ],
  demoCats: [
    { url: '/photos/cat1.jpg', name: 'The Boss', caption: 'Judging everyone. Especially you.' },
    { url: '/photos/cat2.jpg', name: 'The Sleepy One', caption: 'Professional napper. 5-star cuddler.' },
    { url: '/photos/cat3.jpg', name: 'The Tiny Menace', caption: 'Cute face. Criminal intentions.' },
  ],
  demoReels: [
    // Use Instagram reel/post URLs or direct video URLs
    // Example: { url: 'https://www.instagram.com/reel/XXXX/', caption: 'my fav reel' }
  ],
};
