const express = require('express');
const router = express.Router();
const axios = require('axios');

const OPENWEATHER_BASE = 'https://api.openweathermap.org/data/2.5/weather';

/**
 * GET /api/weather?city={cityName}
 * Fetches weather from OpenWeather API and returns structured JSON.
 * API key is read from process.env.WEATHER_API_KEY (never exposed to frontend).
 */
router.get('/', async (req, res) => {
  try {
    const city = req.query.city?.trim();
    console.log('Weather request for city:', city);

    if (!city) {
      return res.status(400).json({
        success: false,
        error: 'Missing required query parameter: city',
      });
    }

    const apiKey = process.env.WEATHER_API_KEY;
    console.log('API Key loaded:', apiKey ? 'Yes' : 'No');
    
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        error: 'Please configure your OpenWeather API key in the .env file',
      });
    }

    const url = new URL(OPENWEATHER_BASE);
    url.searchParams.set('q', city);
    url.searchParams.set('appid', apiKey);
    url.searchParams.set('units', 'metric');

    console.log('Fetching from:', url.toString());
    const response = await axios.get(url.toString(), { timeout: 5000 });

    const data = response.data;
    console.log('API Response received for:', data.name);
    res.json({
      success: true,
      data: {
        city: data.name,
        country: data.sys?.country || '',
        temperature: Math.round(data.main?.temp ?? 0),
        condition: data.weather?.[0]?.main || 'Unknown',
        description: data.weather?.[0]?.description || '',
        icon: data.weather?.[0]?.icon || '01d',
        humidity: data.main?.humidity ?? 0,
        windSpeed: data.wind?.speed ?? 0,
      },
    });
  } catch (err) {
    console.error('Weather API error:', err.message);
    
    if (err.response) {
      const status = err.response.status;
      const data = err.response.data;
      
      if (status === 404 || data?.cod === '404') {
        return res.status(404).json({
          success: false,
          error: `City not found: "${req.query.city}"`,
        });
      }
      if (status === 401) {
        return res.status(502).json({
          success: false,
          error: 'Invalid API key. Please check your OpenWeather API key in .env',
        });
      }
      return res.status(status).json({
        success: false,
        error: data?.message || `Weather service error (${status})`,
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Unable to fetch weather. Please try again later.',
    });
  }
});

module.exports = router;
