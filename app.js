// version de build (en haut à droite du header)
const metaVer=document.querySelector('meta[name="build-version"]'), verEl=document.getElementById('ver');
if(metaVer&&verEl){const d=new Date(metaVer.content);verEl.textContent=!isNaN(d)?'MAJ '+d.toLocaleDateString('fr-FR')+' '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'MAJ '+metaVer.content;verEl.hidden=false;}
// ---- porte mot de passe (1× par appareil) ----
const gate = document.getElementById('gate');
if (localStorage.getItem('dk2027gate') === '444719') {
  gate.remove();
} else {
  const gateErr = document.getElementById('gateerr');
  const gatePw = document.getElementById('gatepw');
  gatePw.focus();
  const tryCode = () => {
    if (gatePw.value.length < 4) return;
    if (gatePw.value === '444719') {
      localStorage.setItem('dk2027gate', '444719');
      gate.remove();
    } else {
      gateErr.hidden = false;
      gatePw.value = '';
      gatePw.focus();
    }
  };
  gatePw.addEventListener('input', tryCode);
  document.getElementById('gateform').addEventListener('submit', (e) => {
    e.preventDefault();
    tryCode();
  });
}
// tabs
const tabs=[...document.querySelectorAll('.tab')];
tabs.forEach(t=>t.addEventListener('click',()=>{
  tabs.forEach(x=>x.classList.remove('on'));t.classList.add('on');
  document.querySelectorAll('section').forEach(s=>s.classList.remove('on'));
  document.getElementById(t.dataset.s).classList.add("on");
}));

// boutons 📋 copier (viewer bloquant = fallback)
document.querySelectorAll('button.cpy').forEach(b=>b.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(b.dataset.c);b.textContent='✅ copié';}
  catch{b.textContent=b.dataset.c;}
  setTimeout(()=>b.textContent='📋 copier',1800);
}));
// Filtres par onglet : destination (pré-sélectionnée selon la date du jour)
// + catégories optionnelles (data-cats). Chaque onglet porte ses propres
// .fchips ; un seul état par onglet, appliqué sur les éléments [data-gcity],
// [data-city] et [data-cat] de la section.
(function () {
  // Séjour par ville (dates ISO de l'itinéraire — source de vérité : .contexte/Danemark2026-2027.md)
  const STAYS = [
    ['bremen', '2026-12-29', '2026-12-30'],
    ['odense', '2026-12-30', '2027-01-02'],
    ['cpgh', '2027-01-02', '2027-01-05'],
    ['ribe', '2027-01-05', '2027-01-08']
  ];
  const d = new Date();
  const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const inStay = STAYS.find(([, a, b]) => today >= a && today <= b);
  // En séjour → la ville du jour · avant l'itinéraire → la 1ʳᵉ · après → la dernière
  const DEFAULT_CITY = inStay ? inStay[0] : (today < STAYS[0][1] ? STAYS[0][0] : STAYS[STAYS.length - 1][0]);

  document.querySelectorAll('section').forEach((sec) => {
    const destGrp = sec.querySelector('.fchips[data-cities]');
    const catGrp = sec.querySelector('.fchips[data-cats]');
    if (!destGrp && !catGrp) return;
    const destChips = destGrp ? Array.from(destGrp.querySelectorAll('.fchip[data-city]')) : [];
    const catChips = catGrp ? Array.from(catGrp.querySelectorAll('.fchip[data-cat]')) : [];
    const destEls = Array.from(sec.querySelectorAll('[data-gcity]'));
    const cityEls = Array.from(sec.querySelectorAll('[data-city]')).filter((el) => !el.classList.contains('meteo-slot') && !el.closest('.fchips'));
    const catEls = Array.from(sec.querySelectorAll('[data-cat]')).filter((el) => !el.closest('.fchips'));
    let dest = DEFAULT_CITY;
    let cat = 'all';

    const apply = () => {
      destChips.forEach((c) => c.classList.toggle('on', c.dataset.city === dest));
      catChips.forEach((c) => c.classList.toggle('on', c.dataset.cat === cat));
      destEls.forEach((el) => {
        const sel = el.dataset.gcity === dest;
        el.style.display = sel ? '' : 'none';
        if (el.tagName === 'DETAILS') el.open = sel;
      });
      cityEls.forEach((el) => { el.style.display = el.dataset.city === dest ? '' : 'none'; });
      if (catGrp) catEls.forEach((el) => {
        const ok = cat === 'all' || (el.dataset.cat || '').split(';').indexOf(cat) !== -1;
        el.style.display = ok ? '' : 'none';
      });
    };

    destChips.forEach((c) => c.addEventListener('click', () => { dest = c.dataset.city; apply(); }));
    catChips.forEach((c) => c.addEventListener('click', () => { cat = c.dataset.cat; apply(); }));
    apply();
  });
})();
// Météo 3 jours sous le titre — mini-table alignée (temp / pluie / vent)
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
  const [lat, lon, name] = COORDS[city];
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto&start_date=' + days[0] + '&end_date=' + days[2];
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  fetch(url, { signal: ctl.signal }).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((j) => {
    const dy = j.daily;
    box.innerHTML = '<div class="wgrid">' +
      '<div></div>' + days.map((iso) => '<div class="wd">' + name + ' · ' + iso.slice(5) + '</div>').join('') +
      '<div class="wl">🌡️</div>' + days.map((_, i) => '<div>' + Math.round(dy.temperature_2m_min[i]) + '° → ' + Math.round(dy.temperature_2m_max[i]) + '°</div>').join('') +
      '<div class="wl">💧</div>' + days.map((_, i) => '<div>' + (EMOJI[dy.weather_code[i]] || '') + ' ' + Math.round(dy.precipitation_sum[i] || 0) + ' mm</div>').join('') +
      '<div class="wl">💨</div>' + days.map((_, i) => '<div>' + Math.round(dy.wind_speed_10m_max[i]) + ' km/h</div>').join('') +
      '</div>';
    box.hidden = false;
  }).catch(() => {}).finally(() => clearTimeout(t));
})();
