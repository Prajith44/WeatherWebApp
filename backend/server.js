require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const weatherRouter = require('./routes/weather');

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  console.error(err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.WEATHER_API_KEY) {
  console.warn('\n⚠️  No WEATHER_API_KEY in .env — create backend/.env with: WEATHER_API_KEY=YOUR_API_KEY_HERE');
  console.warn('   Weather requests will fail until the key is set.\n');
}

app.use(cors());
app.use(express.json());

app.use('/api/weather', weatherRouter);

// Serve frontend in production (optional: static files from ../frontend)
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Weather API is running' });
});

const server = app.listen(PORT, () => {
  console.log(`\n🌤️  Weather API running at http://localhost:${PORT}`);
  console.log(`   Frontend: http://localhost:${PORT}\n`);
});
