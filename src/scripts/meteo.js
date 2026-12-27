// Météo (Open-Meteo, sans clé) — remplit les slots .meteo-slot
// 1 seul fetch par (ville, date), timeout 8 s, slot masqué si indisponible.
(function () {
  const COORDS = {
    Bremen: [53.0793, 8.8017],
    Odense: [55.4030, 10.3951],
    Copenhague: [55.6921, 12.5659],
    Ribe: [55.3207, 8.7263]
  };
  const EMOJI = {
    0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️',
    51: '🌦️', 53: '🌦️', 55: '🌧️', 56: '🌧️', 57: '🌧️',
    61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️',
    71: '🌨️', 73: '🌨️', 75: '🌨️', 77: '🌨️',
    80: '🌦️', 81: '🌧️', 82: '⛈️', 85: '🌨️', 86: '🌨️',
    95: '⛈️', 96: '⛈️', 99: '⛈️'
  };

  const slots = document.querySelectorAll('.meteo-slot');
  if (!slots.length) return;

  // Groupement (ville, date) → fetch unique par groupe (idempotence : slot déjà rendu ignoré)
  const groups = new Map();
  slots.forEach((s) => {
    if (s.dataset.done) return;
    const key = s.dataset.city + '|' + s.dataset.date;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  });

  const fmtDate = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\.$/, '');
  };

  const fetchMeteo = async (city, date) => {
    const [lat, lon] = COORDS[city];
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max' +
      '&timezone=auto&start_date=' + date + '&end_date=' + date;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      if (!j || !j.daily) throw new Error('réponse inattendue');
      return j.daily;
    } finally {
      clearTimeout(t);
    }
  };

  const render = (slot, d) => {
    const code = d.weather_code[0];
    const tmin = Math.round(d.temperature_2m_min[0]);
    const tmax = Math.round(d.temperature_2m_max[0]);
    const prec = d.precipitation_probability_max[0];
    const wind = Math.round(d.wind_speed_10m_max[0]);
    slot.textContent = (EMOJI[code] || '🌡️') + ' ' + fmtDate(slot.dataset.date) +
      ' · ' + tmin + '° → ' + tmax + '° C · 💧' + prec + ' % · 💨' + wind + ' km/h';
    slot.dataset.done = '1';
  };

  const hide = (list) => {
    list.forEach((s) => { s.style.display = 'none'; s.dataset.done = '1'; });
  };

  groups.forEach((list, key) => {
    const [city, date] = key.split('|');
    if (!COORDS[city]) { hide(list); return; }
    fetchMeteo(city, date).then((d) => {
      list.forEach((s) => { if (!s.dataset.done) render(s, d); });
    }).catch(() => hide(list));
  });
})();
