/* 01-config.js – vakiot ja pienet apufunktiot */

const $ = id => document.getElementById(id);

/* ---------- Virheiden näyttö ---------- */
// Lataus- ja käynnistysvirheet näytetään koko ruudun viestinä.
// Kun peli on käynnissä (booted = true), virheet menevät vain konsoliin.
let fatalShown = false, booted = false;
function showFatal(msg){
  fatalShown = true;
  const l = $('load'); l.style.display = 'flex'; l.style.fontSize = '15px'; l.style.padding = '20px'; l.textContent = msg;
}
window.addEventListener('error', e => { if (!fatalShown && !booted) showFatal('Error: ' + (e.message || e)); });
if (!window.THREE) showFatal('Could not load the 3D engine / 3D-moottoria ei voitu ladata. Check your connection and reload.');

/* ---------- Pelin vakiot ---------- */
const ARENA = 22;          // huoneen puolikas leveys (huone on 44 x 44)
const GRID = 16;           // isin maalaustekstuuri on 16 x 16 pikseliä
const JUMP_V = 9;          // hypyn alkunopeus
const GRAV = 22;           // painovoima
const SPEED_HIDER = 4.4;   // piiloutujan kävelynopeus
const SPEED_SEEKER = 5.2;  // etsijän kävelynopeus

// Maalauspaneelin perusvärit
const PAL = [0xe5484d,0xff8a1f,0xffc53d,0x46c26b,0x1f6b4a,0x3e9bd6,0x7cc6ff,0x8e5bd6,0xf4a3c0,0x8a5a3c,0xd8c7a0,0xffffff,0x2b2b2b,0x7a8a80];

/* ---------- Apufunktiot ---------- */
// localStorage, joka ei kaadu vaikka selain estäisi sen
const store = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
};

// Siemennetty satunnaislukugeneraattori: sama siemen = sama huone kaikilla puhelimilla
function mulberry(a){
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = n => '#' + n.toString(16).padStart(6, '0');   // 0xff8a1f -> '#ff8a1f'

// Lyhyt ilmoitus ruudun keskellä
let toastT;
function toast(msg, ms = 1600){
  const t = $('toast'); t.textContent = msg; t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, ms);
}
