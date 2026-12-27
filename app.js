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
  document.getElementById(t.dataset.s).classList.add('on');
  window.scrollTo({top:0,behavior:'smooth'});
}));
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
const MAP_BODIES={"0":"Gros-Chêne, Ivoz-Ramet · départ 100 %","1":"<b>DRIVECO 200 kW</b> (4 pts) · <b>frontière BE/DE à 5 min</b><br>Arrivée 80 % → <b>100 % avant la frontière</b> (~7 min)<br><b>TEST CARTE ENTREPRISE</b>","2":"A1 Raststätte Remscheid · <b>6× IONITY 250-350 kW</b><br>Arrivée 54 % → recharge à 90 % (~18 min)<br>Secours : Remscheid West (E.ON 300 kW, même aire)","3":"A1 Autohof Kamen · <b>10× IONITY 350-400 kW</b><br>Arrivée 64 % → top-up à 95 % (~10 min)<br>Secours : Lichtendorf Nord (~15 km)","4":"A1 Raststätte Holdorf · <b>6× IONITY 250-350 kW</b><br>Arrivée 43 % → top-up à 60 % (~8 min) + pause WC<br>Secours : Ahrensfeld West (4×400 kW, ~15 km avant)","5":"Faulenstraße 45, Brême · parking hôtel 12 €/nuit · BREPARK Am Brill (600 m, 10 bornes)","6":"<b>Musvågevej 5C, 5210 Odense</b> (Tarup) · Parking gratuit · dépôt 1500 DKK espèces · 2 nuits","7":"Amerika Plads 7 · parking hôtel 290 DKK/j (borne à confirmer) ou Jeudan 150 m (max 360 DKK + 221 Clever 22 kW)","8":"Tulipanvej 6 · parking gratuit 4-5 pl. + borne sur place (à confirmer) · P-Nord 1,5 km (48h gratuit + 22 kW)"};
const mapMarks=[...document.querySelectorAll('circle[data-i]')];
const mapInfo=document.getElementById('mapInfo');
mapMarks.forEach(m=>m.addEventListener('click',()=>{
  mapMarks.forEach(x=>x.setAttribute('stroke-width',2));
  m.setAttribute('stroke-width',5);
  mapInfo.innerHTML='ⓘ '+MAP_BODIES[m.dataset.i];
}));
// boutons copier
document.querySelectorAll('.cpy').forEach(b=>b.addEventListener('click',()=>{
  const t=b.dataset.c;
  const done=()=>{const o=b.textContent;b.textContent='✓ copié';setTimeout(()=>b.textContent=o,1200);};
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,()=>prompt('Copier :',t));
  else prompt('Copier :',t);
}));
/* Météo — remplissage des slots .meteo-slot (vague suivante) */
