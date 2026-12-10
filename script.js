let city = { name: 'Бишкек', lat: 42.8746, lon: 74.5698 }; // город по умолчанию

const $ = id => document.getElementById(id);
const icon = c => c == 0 ? '☀️' : c < 4 ? '⛅' : c < 50 ? '🌫️' : c < 70 ? '🌧️' : c < 80 ? '❄️' : c < 90 ? '🌦️' : '⛈️';
const deg = t => Math.round(t) + '°';

async function loadWeather() {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}`
      + '&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code'
      + '&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto';
    const data = await (await fetch(url)).json();

    $('city').textContent = city.name;
    $('temp').textContent = icon(data.current.weather_code) + ' ' + deg(data.current.temperature_2m);

    const start = data.hourly.time.findIndex(t => t >= data.current.time.slice(0, 13));
    $('hours').innerHTML = data.hourly.time.slice(start, start + 24).map((t, i) =>
      `<div class="hour">${t.slice(11, 16)}<br>${icon(data.hourly.weather_code[start + i])}<br>${deg(data.hourly.temperature_2m[start + i])}</div>`
    ).join('');

    $('days').innerHTML = data.daily.time.map((d, i) =>
      `<div class="day"><span>${d.slice(5)}</span><span>${icon(data.daily.weather_code[i])}</span><span>${deg(data.daily.temperature_2m_max[i])} / ${deg(data.daily.temperature_2m_min[i])}</span></div>`
    ).join('');
  } catch {
    $('city').textContent = 'Ошибка загрузки';
  }
}

$('search').addEventListener('input', async e => {
  const q = e.target.value.trim();
  if (!q) { $('list').innerHTML = ''; return; } // пробелы — ничего не меняем
  try {
    const url = 'https://geocoding-api.open-meteo.com/v1/search?count=5&language=ru&name=' + encodeURIComponent(q);
    const data = await (await fetch(url)).json();
    $('list').innerHTML = '';
    (data.results || []).forEach(r => {
      const b = document.createElement('button');
      b.textContent = r.name + (r.country ? ', ' + r.country : '');
      b.onclick = () => {
        city = { name: r.name, lat: r.latitude, lon: r.longitude };
        $('search').value = '';
        $('list').innerHTML = '';
        loadWeather();
      };
      $('list').appendChild(b);
    });
  } catch {
    $('list').innerHTML = '';
  }
});

loadWeather();
