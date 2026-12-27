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
// filtre ville global : chips #gCity → filtrent [data-gcity] et [data-city] dans toute la page
(function () {
  const bar = document.getElementById('gCity');
  if (!bar) return;
  const els = Array.from(document.querySelectorAll('[data-gcity], [data-city]')).filter(el => !el.classList.contains('meteo-slot'));
  bar.querySelectorAll('.gchip').forEach(ch => ch.addEventListener('click', () => {
    bar.querySelectorAll('.gchip').forEach(c => c.classList.remove('on'));
    ch.classList.add('on');
    const f = ch.dataset.f;
    els.forEach(el => {
      const v = el.dataset.gcity || el.dataset.city;
      const show = !v || f === 'all' || v === f;
      el.style.display = show ? '' : 'none';
      if (el.tagName === 'DETAILS') el.open = show && f !== 'all';
    });
  }));
})();
// filtres (Repas par ville, Activités par catégorie)
document.querySelectorAll('.fchips').forEach(grp=>{
  grp.querySelectorAll('.fchip').forEach(ch=>ch.addEventListener('click',()=>{
    grp.querySelectorAll('.fchip').forEach(c=>c.classList.remove('on'));
    ch.classList.add('on');
    const f=ch.dataset.f, sec=grp.closest('section');
    if(grp.id==='fCity'){
      sec.querySelectorAll('.rest').forEach(r=>r.style.display=(f==='all'||r.dataset.city===f)?'':'none');
      sec.querySelectorAll('.h3').forEach(hd=>hd.style.display=(f==='all'||hd.dataset.city===f)?'':'none');
    } else {
      sec.querySelectorAll('.act, .danger, .ok').forEach(a=>a.style.display=(f==='all'||(a.dataset.cat||'')===f)?'':'none');
      sec.querySelectorAll('.h3').forEach(hd=>hd.style.display=(f==='all'||hd.dataset.cat===f)?'':'none');
    }
  }));
});
// map clickable (même data que la liste)
const MAP_TITLES=["Départ — Flémalle","Eupen — Rotenberg 12 (km 47)","IONITY Remscheid Ost (km 158)","IONITY Swiss Sense — Kamen (km 221)","IONITY Dammer Berge West (km 345)","B&B Hotel Bremen-Altstadt (1 nuit)","Airbnb Odense — Musvågevej 5C (2 nuits)","Adina Apartment Hotel Copenhague (3 nuits)","Sommerhus Ribe (3 nuits)"];
const MAP_BODIES={"0":"Gros-Chêne, Ivoz-Ramet · départ 100 %","1":"<b>DRIVECO 200 kW</b> (4 pts) · <b>frontière BE/DE à 5 min</b><br>Arrivée 80 % → <b>100 % avant la frontière</b> (~7 min)<br><b>TEST CARTE ENTREPRISE</b>","2":"A1 Raststätte Remscheid · <b>6× IONITY 250-350 kW</b><br>Arrivée 54 % → recharge à 90 % (~18 min)<br>Secours : Remscheid West (E.ON 300 kW, même aire)","3":"A1 Autohof Kamen · <b>10× IONITY 350-400 kW</b><br>Arrivée 64 % → top-up à 95 % (~10 min)<br>Secours : Lichtendorf Nord (~15 km)","4":"A1 Raststätte Holdorf · <b>6× IONITY 250-350 kW</b><br>Arrivée 43 % → top-up à 60 % (~8 min) + pause WC<br>Secours : Ahrensfeld West (4×400 kW, ~15 km avant)","5":"Faulenstraße 45, Brême · parking hôtel 12 €/nuit · BREPARK Am Brill (600 m, 10 bornes)","6":"<b>Musvågevej 5C, 5210 Odense</b> (Tarup) · Parking gratuit · dépôt 1500 DKK espèces · 2 nuits","7":"Amerika Plads 7 · parking hôtel 290 DKK/j (borne à confirmer) ou Jeudan 150 m (max 360 DKK + 221 Clever 11 kW)","8":"Tulipanvej 6 · parking gratuit 4-5 pl. + borne sur place (à confirmer) · P-Nord 1,5 km (48h gratuit + 22 kW)"};
const mapMarks=[...document.querySelectorAll('circle[data-i]')];
const mapInfo=document.getElementById('mapInfo');
mapMarks.forEach(m=>m.addEventListener('click',()=>{
  mapMarks.forEach(x=>x.setAttribute('stroke-width',2));
  m.setAttribute('stroke-width',5);
  mapInfo.innerHTML='ⓘ '+MAP_BODIES[m.dataset.i];
}));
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
