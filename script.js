(function () {
  const API_BASE = window.location.origin;
  const WEATHER_ENDPOINT = `${API_BASE}/api/weather`;

  const elements = {
    searchForm: document.getElementById('searchForm'),
    cityInput: document.getElementById('cityInput'),
    searchBtn: document.getElementById('searchBtn'),
    searchHint: document.getElementById('searchHint'),
    loading: document.getElementById('loading'),
    errorMessage: document.getElementById('errorMessage'),
    weatherCard: document.getElementById('weatherCard'),
    cityName: document.getElementById('cityName'),
    country: document.getElementById('country'),
    weatherIcon: document.getElementById('weatherIcon'),
    tempValue: document.getElementById('tempValue'),
    weatherCondition: document.getElementById('weatherCondition'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('windSpeed'),
  };

  function showLoading(show) {
    elements.loading.classList.toggle('visible', show);
    elements.searchBtn.disabled = show;
  }

  function showError(message) {
    if (!message) {
      elements.errorMessage.classList.remove('visible');
      elements.errorMessage.textContent = '';
      return;
    }
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.add('visible');
  }

  function showWeatherCard(show) {
    elements.weatherCard.classList.toggle('visible', show);
  }

  function setWeather(data) {
    elements.cityName.textContent = data.city;
    elements.country.textContent = data.country ? `, ${data.country}` : '';
    elements.tempValue.textContent = data.temperature;
    elements.weatherCondition.textContent = data.description || data.condition;
    elements.humidity.textContent = `${data.humidity}%`;
    elements.windSpeed.textContent = `${data.windSpeed} m/s`;

    const iconUrl = `https://openweathermap.org/img/wn/${data.icon}@2x.png`;
    elements.weatherIcon.src = iconUrl;
    elements.weatherIcon.alt = data.condition;
  }

  async function fetchWeather(city) {
    showError('');
    showLoading(true);
    showWeatherCard(false);

    try {
      const url = new URL(WEATHER_ENDPOINT);
      url.searchParams.set('city', city);
      const res = await fetch(url.toString());

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        const message =
          json.error ||
          (res.status === 404 ? `City not found: "${city}"` : 'Something went wrong. Try again.');
        showError(message);
        return;
      }

      if (json.success && json.data) {
        setWeather(json.data);
        showWeatherCard(true);
      } else {
        showError(json.error || 'Invalid response from server.');
      }
    } catch (err) {
      console.error(err);
      showError('Cannot reach the server. Make sure the backend is running.');
    } finally {
      showLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const city = elements.cityInput.value.trim();
    if (!city) {
      showError('Please enter a city name.');
      elements.cityInput.focus();
      return;
    }
    fetchWeather(city);
  }

  elements.searchForm.addEventListener('submit', handleSubmit);
})();
