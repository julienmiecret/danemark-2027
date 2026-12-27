// version de build (en haut à droite du header)
const metaVer=document.querySelector('meta[name="build-version"]'), verEl=document.getElementById('ver');
if(metaVer&&verEl){const d=new Date(metaVer.content);verEl.textContent=!isNaN(d)?'MAJ '+d.toLocaleDateString('fr-FR')+' '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'MAJ '+metaVer.content;verEl.hidden=false;}
