// version de build (en haut à droite du header)
const metaVer=document.querySelector('meta[name="build-version"]'), verEl=document.getElementById('ver');
if(metaVer&&verEl){const d=new Date(metaVer.content);verEl.textContent=!isNaN(d)?'MAJ '+d.toLocaleDateString('fr-FR')+' '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'MAJ '+metaVer.content;verEl.hidden=false;}
// ---- porte mot de passe (1× par appareil) ----
const gate = document.getElementById('gate');
if (localStorage.getItem('dk2027gate') === '8513') {
  gate.remove();
} else {
  const gateErr = document.getElementById('gateerr');
  const gatePw = document.getElementById('gatepw');
  gatePw.focus();
  const tryCode = () => {
    if (gatePw.value.length < 4) return;
    if (gatePw.value === '8513') {
      localStorage.setItem('dk2027gate', '8513');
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
// map clickable (même data que la liste)
const MAP_TITLES=["Départ — Flémalle","Eupen — Rotenberg 12 (km 47)","IONITY Remscheid Ost (km 158)","IONITY Swiss Sense — Kamen (km 221)","IONITY Dammer Berge West (km 345)","B&B Hotel Bremen-Altstadt (1 nuit)","Airbnb Odense — Musvågevej 5C (2 nuits)","Adina Apartment Hotel Copenhague (3 nuits)","Sommerhus Ribe (3 nuits)"];
const MAP_BODIES={"0":"Gros-Chêne, Ivoz-Ramet · départ 100 %","1":"<b>DRIVECO 200 kW</b> (4 pts) · <b>frontière BE/DE à 5 min</b><br>Arrivée 80 % → <b>100 % avant la frontière</b> (~7 min)<br><b>TEST CARTE ENTREPRISE</b>","2":"A1 Raststätte Remscheid · <b>6× IONITY 250-350 kW</b><br>Arrivée 54 % → recharge à 90 % (~18 min)<br>Secours : Remscheid West (E.ON 300 kW, même aire)","3":"A1 Autohof Kamen · <b>10× IONITY 350-400 kW</b><br>Arrivée 64 % → top-up à 95 % (~10 min)<br>Secours : Lichtendorf Nord (~15 km)","4":"A1 Raststätte Holdorf · <b>6× IONITY 250-350 kW</b><br>Arrivée 43 % → top-up à 60 % (~8 min) + pause WC<br>Secours : Ahrensfeld West (4×400 kW, ~15 km avant)","5":"Faulenstraße 45, Brême · parking hôtel 12 €/nuit · BREPARK Am Brill (600 m, 10 bornes 0,45 €/kWh) · Ladesonne 50 kW à 200 m","6":"Musvågevej 5C, Tarup (SE) · keybox 1985 · Wi-Fi 3Bredband-BDCY · parking gratuit cour · secours Clever 22 kW à ~2 km","7":"Amerika Plads 7, Nordhavn · Jeudan 221 prises à 150 m (22 kW) · parking hôtel 290 DKK/j (appeler +45 88 19 36 51)","8":"Tulipanvej 6 · boîte à clés 6532 · parking indriveway gratuit · P-Nord 22 kW à 1,5 km"};
const mapMarks=[...document.querySelectorAll('circle[data-i]')];
const mapInfo=document.getElementById('mapInfo');
mapMarks.forEach(m=>m.addEventListener('click',()=>{
  mapMarks.forEach(x=>x.setAttribute('stroke-width',2));
  m.setAttribute('stroke-width',5);
  mapInfo.innerHTML='ⓘ '+MAP_BODIES[m.dataset.i];
}));

// pan + zoom de la carte (glisser / molette / pinch / boutons +−⌂)
(function () {
  const g = document.getElementById('mapG');
  const sc = document.querySelector('.mapscroll');
  if (!g || !sc) return;
  const svg = g.ownerSVGElement;
  // contour clair sous chaque tracé (style Google Maps : route bien visible)
  document.querySelectorAll('#mapG polyline').forEach((p) => {
    const c = p.cloneNode(false);
    c.classList.add('route-casing');
    c.removeAttribute('stroke');
    c.removeAttribute('opacity');
    g.insertBefore(c, p);
  });
  const FIT = () => Math.max(0.3, Math.min(1, sc.clientWidth / 780)); // init : largeur complète visible
  let s = FIT(), tx = 0, ty = 0;
  const apply = () => g.setAttribute('transform', `translate(${tx} ${ty}) scale(${s})`);
  apply();
  const toSvg = (p) => { const m = svg.getScreenCTM().inverse(); return new DOMPoint(p.clientX, p.clientY).matrixTransform(m); };
  // molette = zoom vers le curseur
  sc.addEventListener('wheel', (e) => {
    e.preventDefault();
    const k = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const ns = Math.min(8, Math.max(0.3, s * k));
    const p = toSvg(e);
    tx = p.x - (p.x - tx) * (ns / s);
    ty = p.y - (p.y - ty) * (ns / s);
    s = ns; apply();
  }, { passive: false });
  // drag (1 ou 2 doigts) = pan / pinch
  const pts = new Map();
  let lastD = 0;
  const pinch = () => {
    const v = [...pts.values()];
    if (v.length !== 2) return 0;
    return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y);
  };
  sc.addEventListener('pointerdown', (e) => {
    if (e.target.closest('circle[data-i]') && pts.size === 0) { e.target.closest('circle[data-i]').click(); }
    pts.set(e.pointerId, toSvg(e));
    sc.setPointerCapture(e.pointerId);
    sc.style.cursor = 'grabbing';
  });
  sc.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = toSvg(e);
    if (pts.size === 1) {
      const q = pts.get(e.pointerId);
      tx += p.x - q.x; ty += p.y - q.y;
      pts.set(e.pointerId, p); apply();
    } else if (pts.size === 2) {
      pts.set(e.pointerId, p);
      const d = pinch();
      if (lastD) {
        const k = d / lastD;
        const ns = Math.min(8, Math.max(0.3, s * k));
        const c = { x: (p.x + [...pts.values()][0].x) / 2, y: (p.y + [...pts.values()][0].y) / 2 };
        tx = c.x - (c.x - tx) * (ns / s);
        ty = c.y - (c.y - ty) * (ns / s);
        s = ns; apply();
      }
      lastD = d;
    }
  });
  const up = (e) => { pts.delete(e.pointerId); lastD = 0; if (!pts.size) sc.style.cursor = ''; };
  sc.addEventListener('pointerup', up);
  sc.addEventListener('pointercancel', up);
  // boutons + − ⌂ (zoom au centre visible)
  const zoomAt = (k) => {
    const r = sc.getBoundingClientRect();
    const p = toSvg({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    const ns = Math.min(8, Math.max(0.3, s * k));
    tx = p.x - (p.x - tx) * (ns / s);
    ty = p.y - (p.y - ty) * (ns / s);
    s = ns; apply();
  };
  const zin = document.getElementById('zin'), zout = document.getElementById('zout'), zrst = document.getElementById('zrst');
  if (zin) zin.addEventListener('click', () => zoomAt(1.4));
  if (zout) zout.addEventListener('click', () => zoomAt(1 / 1.4));
  if (zrst) zrst.addEventListener('click', () => { s = 1; tx = 0; ty = 0; apply(); });
})();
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
