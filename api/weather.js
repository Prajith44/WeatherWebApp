const OPENWEATHER_BASE = 'https://api.openweathermap.org/data/2.5/weather';

/**
 * Vercel serverless function: GET /api/weather?city={cityName}
 * API key from process.env.WEATHER_API_KEY (set in Vercel dashboard).
 */
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const city = (req.query.city || '').trim();
  if (!city) {
    return res.status(400).json({
      success: false,
      error: 'Missing required query parameter: city',
    });
  }

  const apiKey = process.env.WEATHER_API_KEY;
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

  try {
    const response = await fetch(url.toString());

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      if (response.status === 404 || body?.cod === '404') {
        return res.status(404).json({
          success: false,
          error: `City not found: "${city}"`,
        });
      }
      if (response.status === 401) {
        return res.status(502).json({
          success: false,
          error: 'Invalid API key. Please check your OpenWeather API key in .env',
        });
      }
      return res.status(response.status).json({
        success: false,
        error: body?.message || `Weather service error (${response.status})`,
      });
    }

    const data = await response.json();
    return res.status(200).json({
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
    return res.status(500).json({
      success: false,
      error: 'Unable to fetch weather. Please try again later.',
    });
  }
};
