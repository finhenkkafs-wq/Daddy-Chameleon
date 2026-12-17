/* 11-ui.js – HUD, valikot, napit ja huoneenvalinta */

/* ---------- Näkymät ---------- */
// Näyttää yhden valikoista (tai ei mitään, kun id = null)
function showOv(id){ ['ovMenu', 'ovLobby', 'ovEnd'].forEach(o => $(o).style.display = o === id ? 'flex' : 'none'); }

// Päivittää yläpalkin (vaihe, aika, rooli) ja nappien näkyvyyden
function hud(){
  $('phase').textContent = t('ph_' + G.ph) + (code && G.ph !== 'solo' ? ' · ' + code : '');
  const tt = G.t;
  $('timer').textContent = (G.ph === 'hide' || G.ph === 'seek') ? Math.floor(tt / 60) + ':' + String(tt % 60).padStart(2, '0') : '–';
  const caught = isCaught();
  $('role').textContent = myRole === 'seeker' ? t('rSeeker') : caught ? t('rFound') : t('rHider');
  $('role').className = 'pill role-' + myRole;
  const blind = myRole === 'seeker' && G.ph === 'hide';   // etsijä ei näe piiloutumisen aikana
  $('blind').style.display = blind ? 'flex' : 'none'; $('blindN').textContent = G.t;
  $('bPaint').style.display = canPaint() ? '' : 'none';
  $('bJump').style.display = (G.ph === 'seek' && myRole === 'hider') || caught ? 'none' : '';
  $('camo').style.display = (myRole === 'hider' && (G.ph === 'solo' || G.ph === 'hide' || G.ph === 'seek') && !caught) ? 'block' : 'none';
  $('hint').textContent = myRole === 'seeker' && G.ph === 'seek' ? t('hSeek') : G.ph === 'seek' && !caught ? t('hFreeze') : caught ? t('hCaught') : t('hBase');
  if (G.ph === 'seek'){
    const remaining = allIds().filter(p => !G.seek.includes(p.cid) && !G.caught.includes(p.cid)).length;
    $('phase').textContent += ' · ' + t('hiddenN', { n: remaining });
  }
}
setInterval(hud, 500);

/* ---------- Huoneen valinta ---------- */
// Päävalikossa kuka tahansa valitsee; aulassa vain isäntä (muut näkevät valinnan harmaana).
const roomPickerKeys = {};   // muistaa viimeksi piirretyn tilan, ettei nappeja piirretä turhaan uudelleen

function renderRoomPickers(){
  const pickers = [['roomsMenu', true], ['roomsLobby', !game || amHost()]];
  for (const [elId, editable] of pickers){
    const el = $(elId); if (!el) continue;
    const key = roomId + '|' + editable + '|' + LANG;
    if (roomPickerKeys[elId] === key) continue;   // ei muutosta: ei piirretä (muuten napautus voisi hukkua)
    roomPickerKeys[elId] = key;
    el.innerHTML = '';
    for (const r of ROOMS){
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'room' + (r.id === roomId ? ' on' : ''); b.disabled = !editable;
      const ic = document.createElement('span'); ic.className = 'ic'; ic.textContent = r.icon;
      const nm = document.createElement('span'); nm.textContent = r.name[LANG] || r.name.en;
      b.append(ic, nm); b.onclick = () => chooseRoom(r.id); el.append(b);
    }
  }
}

function chooseRoom(id){
  if (game && !amHost()) return;   // verkkopelissä vain isäntä valitsee
  store.set('room', id);
  if (game){ applyG(Object.assign({}, G, { room: id })); dirty = true; send(true); }   // isäntä: kerro muille
  else { roomId = id; G.room = id; loadRoom(); }                                       // yksin: vaihda heti
  renderRoomPickers();
}

/* ---------- Napit ---------- */
$('nick').value = store.get('nick') || '';
$('lEn').onclick = () => { LANG = 'en'; store.set('lang', 'en'); applyLang(); };
$('lFi').onclick = () => { LANG = 'fi'; store.set('lang', 'fi'); applyLang(); };

// Offline-tuki (ei Claudessa): rekisteröi service worker
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && !window.claude){
  try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch(e){}
}

function startSolo(){
  game = null; G = newG('solo'); myRole = 'hider'; setSeekerLook(me, false);
  st.mode = 'play'; showOv(null); hud(); toast(t('tPractice'), 3000);
}
$('bSolo').onclick = () => { store.set('nick', nick()); startSolo(); };

$('bCreate').onclick = () => {   // arvotaan 4 merkin koodi ja luodaan peli
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = '';
  for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)];
  enterGame(c, true);
};
$('bJoin').onclick = () => {
  const c = $('code').value.trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(c)) { toast(t('tType4')); return; }
  enterGame(c, false);
};
$('code').addEventListener('keydown', e => { if (e.key === 'Enter') $('bJoin').click(); });

$('bStart').onclick = startRound;
$('bLeave').onclick = leaveGame;
$('bWalk').onclick = () => { st.mode = 'play'; showOv(null); };
$('bAgain').onclick = () => {
  if (amHost()){ applyG(Object.assign({}, G, { ph: 'lobby', t: 0 })); dirty = true; }
  st.mode = 'lobby'; showOv('ovLobby');
};
$('bMenu').onclick = () => {
  setPainting(false);
  if (game){ st.mode = G.ph === 'end' ? 'end' : 'lobby'; showOv(G.ph === 'end' ? 'ovEnd' : 'ovLobby'); }
  else { st.mode = 'menu'; showOv('ovMenu'); }
};
$('bCopy').onclick = async () => {
  const url = transport === 'peer' && /^https?:/.test(location.protocol) ? ' ' + location.origin + location.pathname + '#' + code : '';
  const msg = t('invite', { c: code }) + url;
  try { await navigator.clipboard.writeText(msg); toast(t('tInvite')); } catch(e){ toast(t('tCopyBlocked', { c: code }), 2800); }
};

// Isännän aika-asetukset
const syncOpt = () => { $('optHideV').textContent = $('optHide').value + ' s'; $('optSeekV').textContent = $('optSeek').value + ' s'; };
$('optHide').oninput = $('optSeek').oninput = syncOpt; syncOpt();

// Kutsulinkki voi päättyä #KOODI: täytetään koodikenttä valmiiksi
const hashCode = (location.hash || '').slice(1).toUpperCase();
if (/^[A-Z0-9]{4}$/.test(hashCode)) $('code').value = hashCode;
addEventListener('hashchange', () => {
  const h = (location.hash || '').slice(1).toUpperCase();
  if (/^[A-Z0-9]{4}$/.test(h) && !game) $('code').value = h;
});

// Grafiikka: Nopea / Kaunis
function setGfx(q){
  gfx = q; store.set('gfx', q); applyGfx();
  $('gLow').classList.toggle('on', q === 'low'); $('gHigh').classList.toggle('on', q === 'high');
}
$('gLow').onclick = () => setGfx('low'); $('gHigh').onclick = () => setGfx('high');
$('gLow').classList.toggle('on', gfx === 'low'); $('gHigh').classList.toggle('on', gfx === 'high');
