// boutons copier
document.querySelectorAll('.cpy').forEach(b=>b.addEventListener('click',()=>{
  const t=b.dataset.c;
  const done=()=>{const o=b.textContent;b.textContent='✓ copié';setTimeout(()=>b.textContent=o,1200);};
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,()=>prompt('Copier :',t));
  else prompt('Copier :',t);
}));
