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
