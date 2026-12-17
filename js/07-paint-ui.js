/* 07-paint-ui.js – maalauspaneeli: värit, pipetti, täyttö, kumoa, sivellin */

const palEl = $('pal');
palEl.innerHTML = PAL.map(c => `<div class="sw" data-c="${c}" style="background:${hex(c)}"></div>`).join('');

function setColor(c){
  st.color = c; $('cur').style.background = hex(c);
  palEl.querySelectorAll('.sw').forEach(s => s.classList.toggle('on', +s.dataset.c === c));
}
setColor(st.color);
palEl.addEventListener('click', e => { const s = e.target.closest('.sw'); if (s) { setColor(+s.dataset.c); dropper(false); } });

// Pipetti: poimii värin mistä tahansa kohdasta ruutua
function dropper(on){ st.dropper = on; $('tDrop').classList.toggle('on', on); if (on) toast(t('tDrop'), 1200); }
$('tDrop').onclick = () => dropper(!st.dropper);

$('brush').oninput = e => st.brush = +e.target.value;
$('squash').oninput = e => { me.squash = +e.target.value / 100; dirty = true; };

function pushUndo(){ st.undo.push(me.paint.slice()); if (st.undo.length > 30) st.undo.shift(); }
$('tUndo').onclick = () => { const p = st.undo.pop(); if (p){ me.paint = p; drawPaint(me); dirty = true; } };
$('tFill').onclick = () => { pushUndo(); me.paint.fill(st.color); drawPaint(me); dirty = true; };
$('tDone').onclick = () => setPainting(false);

// Saako pelaaja maalata juuri nyt? (vain piiloutuja, ei löydettynä, ennen etsinnän alkua)
function canPaint(){ return myRole === 'hider' && !isCaught() && (G.ph === 'solo' || G.ph === 'lobby' || G.ph === 'hide'); }

function setPainting(on){
  if (on && !canPaint()) { toast(myRole === 'seeker' ? t('tSeekNoPaint') : t('tPaintOver')); return; }
  st.painting = on;
  $('paint').style.display = on ? 'block' : 'none';
  $('ctrl').style.display = on ? 'none' : 'flex';
  if (!on) dropper(false);
}
$('bPaint').onclick = () => setPainting(!st.painting);
$('bJump').addEventListener('pointerdown', e => { e.preventDefault(); st.jb = 0.15; });

// Maalaa yhden kohdan hahmon pintaan (uv = kohta tekstuurissa)
function paintAt(uv){
  const cx = Math.floor(uv.x * GRID) % GRID, cy = GRID - 1 - clamp(Math.floor(uv.y * GRID), 0, GRID - 1), r = st.brush;
  let changed = false;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){
    if (dx * dx + dy * dy > r * r + 0.5) continue;
    const y = cy + dy; if (y < 0 || y >= GRID) continue;
    const x = ((cx + dx) % GRID + GRID) % GRID, i = y * GRID + x;
    if (me.paint[i] !== st.color){ me.paint[i] = st.color; changed = true; }
  }
  if (changed){ drawPaint(me); dirty = true; }
}
