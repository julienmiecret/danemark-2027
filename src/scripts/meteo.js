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

  // Widget météo (header) : prévision sur tout le séjour de la ville choisie
  const chipGrp = document.getElementById('wChips');
  const wT = document.getElementById('wT'), wV = document.getElementById('wV'), wP = document.getElementById('wP');
  if (chipGrp && wT && wV && wP) {
    const STAY = {
      Bremen: ['2026-12-29', '2026-12-30'],
      Odense: ['2026-12-30', '2027-01-02'],
      Copenhague: ['2027-01-02', '2027-01-05'],
      Ribe: ['2027-01-05', '2027-01-08']
    };
    const chipSel = () => chipGrp.querySelector('.wchip.on')?.dataset.w || 'Bremen';
    const loadWidget = async (city) => {
      wT.textContent = wV.textContent = wP.textContent = '…';
      const [lat, lon] = COORDS[city];
      const [d0, d1] = STAY[city] || STAY.Bremen;
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
        '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max' +
        '&timezone=auto&start_date=' + d0 + '&end_date=' + d1;
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 8000);
      try {
        const r = await fetch(url, { signal: ctl.signal });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json();
        const d = j.daily;
        const tmin = Math.min.apply(null, d.temperature_2m_min.map(Math.round));
        const tmax = Math.max.apply(null, d.temperature_2m_max.map(Math.round));
        const wind = d.wind_speed_10m_max.map(Math.round);
        const wavg = Math.round(wind.reduce((a, b) => a + b, 0) / wind.length);
        const prec = Math.round(d.precipitation_sum.reduce((a, b) => a + (b || 0), 0) * 10) / 10;
        wT.textContent = tmin + '° → ' + tmax + '° C';
        wV.textContent = wavg + ' km/h';
        wP.textContent = prec + ' mm';
      } catch {
        wT.textContent = wV.textContent = wP.textContent = 'indispo (hors-ligne ?)';
      } finally {
        clearTimeout(t);
      }
    };
    chipGrp.querySelectorAll('.wchip').forEach(ch => ch.addEventListener('click', () => {
      chipGrp.querySelectorAll('.wchip').forEach(c => c.classList.remove('on'));
      ch.classList.add('on');
      loadWidget(ch.dataset.w);
    }));
    loadWidget(chipSel());
  }
})();
