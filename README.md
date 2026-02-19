# Weather Web Application

A production-ready full-stack weather app with a Node.js/Express backend and a vanilla HTML/CSS/JS frontend. The OpenWeather API key is stored securely on the server and never exposed to the browser.

---

## Project structure

```
weather-app/
├── backend/
│   ├── server.js          # Express app & static frontend
│   ├── routes/
│   │   └── weather.js     # GET /api/weather
│   ├── package.json
│   ├── .env               # Your API key (create this, do not commit)
│   ├── .env.example       # Template for .env
│   └── .gitignore
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
```

---

## Prerequisites

- **Node.js** 18 or later
- **OpenWeather API key** — [Get one here](https://openweathermap.org/api) (free tier is enough)

---

## Setup (do this first)

### 1. Install dependencies

From the project root:

```bash
cd backend
npm install
```

### 2. Configure your API key (required)

Create a `.env` file in the `backend` folder and add your OpenWeather API key:

```env
WEATHER_API_KEY=YOUR_API_KEY_HERE
```

- Replace `YOUR_API_KEY_HERE` with your actual key from [OpenWeather](https://openweathermap.org/api).
- If you don’t have a key yet, sign up, then use the key from your account.
- **Do not commit `.env`** — it is listed in `.gitignore`. The app will not run without this variable; you’ll see:  
  `Please configure your OpenWeather API key in the .env file`

Optional in `.env`:

```env
PORT=3000
```

---

## Run the app

From the `backend` directory:

```bash
npm start
```

Then open in your browser:

**http://localhost:3000**

The same server serves both the API and the frontend. You can search for a city and see current weather (temperature, condition, icon, humidity, wind speed).

---

## API

- **GET** `/api/weather?city={cityName}`  
  Returns JSON with weather for the given city. The API key is read from `process.env.WEATHER_API_KEY` and is never sent to the frontend.

- **GET** `/api/health`  
  Simple health check: `{ "ok": true }`.

---

## Security

- API key is stored in `backend/.env` and loaded with `dotenv`.
- `.env` is in `.gitignore`; never commit it.
- The key is only used on the backend; the frontend only calls your `/api/weather` endpoint.

---

## Tech stack

- **Backend:** Node.js, Express, `dotenv`, `cors`
- **Frontend:** HTML, CSS, JavaScript (no framework)
- **Weather data:** [OpenWeather API](https://openweathermap.org/api)

---

## Deploy on Vercel (live URL)

The project is set up for [Vercel](https://vercel.com). To get a **working live URL**:

1. **Import on Vercel**
   - Go to [vercel.com](https://vercel.com) and sign in (e.g. with GitHub).
   - Click **Add New…** → **Project**.
   - Import your repo: **Prajith44/WeatherWebApp** (or connect GitHub if needed).

2. **Add environment variable**
   - In the project setup, open **Environment Variables**.
   - Add:
     - **Name:** `WEATHER_API_KEY`
     - **Value:** your OpenWeather API key (same as in `backend/.env`).

3. **Deploy**
   - Click **Deploy**. Vercel will build and deploy.

4. **Your working URL**
   - After deploy, Vercel shows a URL like:  
     **`https://weather-web-app-xxxx.vercel.app`**  
   - Use that URL to open the app; search works from there.

The `/api/weather` endpoint runs as a serverless function on Vercel; the API key is only used on the server.

---

## Troubleshooting

| Issue | What to do |
|-------|------------|
| “Please configure your OpenWeather API key in the .env file” | Create `backend/.env` with `WEATHER_API_KEY=your_key`. |
| “Cannot reach the server” | Start the backend with `npm start` in `backend` and use http://localhost:3000. |
| “City not found” | Check spelling and try a more well-known city name. |
| “Invalid API key” | Confirm the key in `.env` matches the one in your OpenWeather account. |
