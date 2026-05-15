require('dotenv').config();
console.log('URI is:', process.env.MONGODB_URI);
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Routes
const journalRoutes = require('./routes/journal');
app.use('/', journalRoutes);

// 404 handler
app.use((req, res) => { res.status(404).render('404'); });

app.listen(PORT, () => {
  console.log(`🌿 Ripple is running on http://localhost:${PORT}`);
});
