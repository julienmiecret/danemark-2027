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
