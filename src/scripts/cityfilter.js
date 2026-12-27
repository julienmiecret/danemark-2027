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
