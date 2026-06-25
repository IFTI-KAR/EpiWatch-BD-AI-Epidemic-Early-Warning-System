/**
 * Weather service — OpenWeatherMap with mock fallback.
 * Uses: GET https://api.openweathermap.org/data/2.5/weather?q={city}&appid={key}
 */
const axios = require('axios');

const OWM_BASE = 'https://api.openweathermap.org/data/2.5';
const KEY = process.env.OPENWEATHER_KEY;

// Realistic seasonal mock for Bangladesh (by month)
const MONTHLY_MOCK = {
  1:  { avg_temp: 18, rainfall_mm: 8,   humidity: 60, water_level_m: 1.5 },
  2:  { avg_temp: 21, rainfall_mm: 18,  humidity: 62, water_level_m: 1.6 },
  3:  { avg_temp: 27, rainfall_mm: 40,  humidity: 68, water_level_m: 1.8 },
  4:  { avg_temp: 31, rainfall_mm: 70,  humidity: 72, water_level_m: 2.2 },
  5:  { avg_temp: 32, rainfall_mm: 130, humidity: 78, water_level_m: 3.0 },
  6:  { avg_temp: 31, rainfall_mm: 210, humidity: 85, water_level_m: 5.5 },
  7:  { avg_temp: 30, rainfall_mm: 360, humidity: 90, water_level_m: 7.8 },
  8:  { avg_temp: 30, rainfall_mm: 290, humidity: 88, water_level_m: 7.2 },
  9:  { avg_temp: 30, rainfall_mm: 220, humidity: 85, water_level_m: 5.8 },
  10: { avg_temp: 28, rainfall_mm: 130, humidity: 78, water_level_m: 3.5 },
  11: { avg_temp: 24, rainfall_mm: 40,  humidity: 68, water_level_m: 2.0 },
  12: { avg_temp: 19, rainfall_mm: 10,  humidity: 62, water_level_m: 1.5 }
};

function getMockWeather(districtName) {
  const month = new Date().getMonth() + 1;
  const base = MONTHLY_MOCK[month];
  // Add slight district-level variance
  const variance = (str) => {
    const code = str.charCodeAt(0) % 10;
    return (code - 5) * 0.4;
  };
  return {
    avg_temp: +(base.avg_temp + variance(districtName)).toFixed(1),
    rainfall_mm: +(base.rainfall_mm * (0.8 + Math.random() * 0.4)).toFixed(1),
    humidity: +(base.humidity + variance(districtName)).toFixed(1),
    water_level_m: +(base.water_level_m * (0.9 + Math.random() * 0.2)).toFixed(2),
    month,
    source: 'mock'
  };
}

async function getLiveWeather(districtName, lat, lng) {
  try {
    const { data } = await axios.get(`${OWM_BASE}/weather`, {
      params: {
        lat,
        lon: lng,
        appid: KEY,
        units: 'metric'
      },
      timeout: 6000
    });
    return {
      avg_temp: data.main.temp,
      rainfall_mm: data.rain?.['1h'] ?? data.rain?.['3h'] ?? 0,
      humidity: data.main.humidity,
      water_level_m: getMockWeather(districtName).water_level_m, // BWDB not in OWM
      month: new Date().getMonth() + 1,
      source: 'openweathermap'
    };
  } catch (err) {
    console.warn(`[Weather] OpenWeatherMap failed for ${districtName}:`, err.message);
    return null;
  }
}

async function getWeather(districtName, lat, lng) {
  if (KEY) {
    const live = await getLiveWeather(districtName, lat, lng);
    if (live) return live;
  }
  return getMockWeather(districtName);
}

module.exports = { getWeather, getMockWeather };
