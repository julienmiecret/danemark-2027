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
