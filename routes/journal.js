const express = require('express');
const router = express.Router();
const axios = require('axios');
const Entry = require('../models/Entry');

// --- Journaling prompts for the random generator ---
const prompts = [
  "What are you grateful for today?",
  "How did you challenge yourself recently?",
  "What's one thing that made you smile?",
  "What emotion are you sitting with right now?",
  "Describe a moment of peace you had this week.",
  "What's something you're looking forward to?",
  "What did you learn about yourself today?",
  "What would you tell your past self right now?",
  "What boundaries did you honor today?",
  "Where did you find beauty in the ordinary today?"
];

// --- Helper: Fetch image from Unsplash ---
async function fetchUnsplashImage(query) {
  try {
    const response = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query: query,
        per_page: 1,
        orientation: 'landscape',
        content_filter: 'high'
      },
      headers: {
        Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`
      }
    });

    const results = response.data.results;
    if (results && results.length > 0) {
      const photo = results[0];
      return {
        imageUrl: photo.urls.regular,
        imageAlt: photo.alt_description || query,
        photographerName: photo.user.name
      };
    }
    return { imageUrl: '', imageAlt: '', photographerName: '' };
  } catch (err) {
    console.error('Unsplash API error:', err.message);
    return { imageUrl: '', imageAlt: '', photographerName: '' };
  }
}

// --- GET / : Dashboard ---
router.get('/', async (req, res) => {
  try {
    const entries = await Entry.find().sort({ createdAt: -1 });
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    res.render('index', { entries, randomPrompt, error: null });
  } catch (err) {
    console.error(err);
    res.render('index', { entries: [], randomPrompt: prompts[0], error: 'Could not load entries.' });
  }
});

// --- GET /new : Show form ---
router.get('/new', (req, res) => {
  const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
  res.render('new', { randomPrompt, error: null });
});

// --- POST /entries : Create new entry ---
router.post('/entries', async (req, res) => {
  const { title, reflection, mood } = req.body;

  if (!title || !reflection || !mood) {
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    return res.render('new', {
      randomPrompt,
      error: 'All fields are required.'
    });
  }

  try {
    // Fetch image from Unsplash based on mood keyword
    const imageData = await fetchUnsplashImage(mood);

    const newEntry = new Entry({
      title: title.trim(),
      reflection: reflection.trim(),
      mood: mood.trim().toLowerCase(),
      imageUrl: imageData.imageUrl,
      imageAlt: imageData.imageAlt,
      photographerName: imageData.photographerName
    });

    await newEntry.save();
    res.redirect('/');
  } catch (err) {
    console.error(err);
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    res.render('new', { randomPrompt, error: 'Could not save entry. Please try again.' });
  }
});

// --- GET /entries/:id : View single entry ---
router.get('/entries/:id', async (req, res) => {
  try {
    const entry = await Entry.findById(req.params.id);
    if (!entry) return res.redirect('/');
    res.render('entry', { entry });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

// --- POST /entries/:id/delete : Delete an entry ---
router.post('/entries/:id/delete', async (req, res) => {
  try {
    await Entry.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

module.exports = router;
