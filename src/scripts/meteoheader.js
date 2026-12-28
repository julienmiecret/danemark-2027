// Météo 3 jours sous le titre — ville = destination du jour (même logique de pré-sélection que les filtres)
(function () {
  const box = document.getElementById('wMini');
  if (!box) return;
  const COORDS = {
    bremen: [53.0793, 8.8017, 'Brême'],
    odense: [55.4030, 10.3951, 'Odense'],
    cpgh: [55.6921, 12.5659, 'Copenhague'],
    ribe: [55.3207, 8.7263, 'Ribe']
  };
  const EMOJI = { 0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️', 51: '🌦️', 53: '🌦️', 55: '🌧️', 56: '🌧️', 57: '🌧️', 61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️', 71: '🌨️', 73: '🌨️', 75: '🌨️', 77: '🌨️', 80: '🌦️', 81: '🌧️', 82: '⛈️', 85: '🌨️', 86: '🌨️', 95: '⛈️', 96: '⛈️', 99: '⛈️' };
  const STAYS = [['bremen', '2026-12-29', '2026-12-30'], ['odense', '2026-12-30', '2027-01-02'], ['cpgh', '2027-01-02', '2027-01-05'], ['ribe', '2027-01-05', '2027-01-08']];
  const d = new Date();
  const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  // même logique de pré-sélection que les filtres : en séjour → ville du jour · avant → Brême · après → Ribe
  const inStay = STAYS.find(([, a, b]) => today >= a && today <= b);
  const city = inStay ? inStay[0] : (today < STAYS[0][1] ? 'bremen' : 'ribe');
  const start = inStay ? today : (today < STAYS[0][1] ? STAYS[0][1] : STAYS[STAYS.length - 1][2]);
  const addDays = (iso, n) => { const x = new Date(iso + 'T12:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const days = [start, addDays(start, 1), addDays(start, 2)];
  const fmtD = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const [lat, lon, name] = COORDS[city];
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto&start_date=' + days[0] + '&end_date=' + days[2];
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  fetch(url, { signal: ctl.signal }).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((j) => {
    const dy = j.daily;
    // 3 lignes : température · pluie (avec icônes du temps) · vent — 3 jours
    document.getElementById('wL0').textContent = name + ' ' + fmtD(days[0]) + '–' + fmtD(days[2]) + ' · 🌡️ ' +
      days.map((_, i) => Math.round(dy.temperature_2m_min[i]) + '°→' + Math.round(dy.temperature_2m_max[i]) + '°').join(' · ');
    document.getElementById('wL1').textContent = '💧 ' +
      days.map((_, i) => (EMOJI[dy.weather_code[i]] || '') + ' ' + Math.round(dy.precipitation_sum[i] || 0) + ' mm').join(' · ');
    document.getElementById('wL2').textContent = '💨 ' + dy.wind_speed_10m_max.map(Math.round).join(' · ') + ' km/h';
    box.hidden = false;
  }).catch(() => {}).finally(() => clearTimeout(t));
})();
