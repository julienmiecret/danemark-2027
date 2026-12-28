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
