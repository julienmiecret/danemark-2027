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
