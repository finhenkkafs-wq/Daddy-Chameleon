/* 10-rounds.js – kierroksen logiikka.
   Kierros kulkee vaiheiden läpi: lobby -> hide (piiloutuminen) -> seek (etsintä) -> end -> lobby.
   Vain isäntä (host) laskee ajan ja päättää vaiheet; muut vastaanottavat tilan G isännältä. */

// Vaihtaa huoneen, jos G.room on eri kuin rakennettu huone
function loadRoom(){
  if (currentRoom && currentRoom.id === roomId) return;
  buildWorld(roomById(roomId)); spawn(); renderRoomPickers();
}

// Ottaa käyttöön uuden kierrostilan g (isäntä itse tai verkosta tullut)
function applyG(g){
  const newRound = g.rnd !== G.rnd && (g.ph === 'hide');
  const prevPh = G.ph; G = g;
  if (G.room !== roomId){ roomId = G.room; loadRoom(); }
  myRole = G.seek.includes(cid) ? 'seeker' : 'hider';
  setSeekerLook(me, myRole === 'seeker' && G.ph !== 'lobby');
  for (const [id, e] of peers) setSeekerLook(e.d, G.seek.includes(id) && G.ph !== 'lobby');

  if (newRound){   // uusi kierros: tyhjä maalaus ja uusi paikka
    me.paint = whitePaint(); drawPaint(me); me.squash = 1; $('squash').value = 100; st.claims = []; st.undo = [];
    spawn(); dirty = true;
    if (myRole === 'hider') toast(t('tHide'), 2600);
  }
  if (G.ph !== prevPh){   // vaihe vaihtui
    if (G.ph === 'seek'){ setPainting(false); toast(myRole === 'seeker' ? t('tGo') : t('tFreeze'), 2400); }
    if (G.ph === 'end') showEnd();
    if (G.ph === 'lobby'){ st.claims = []; if (st.mode !== 'menu') { st.mode = 'lobby'; showOv('ovLobby'); } }
    if (G.ph === 'hide' || G.ph === 'seek'){ st.mode = 'play'; showOv(null); }
  }
  hud();
}

// Isäntä: kerran sekunnissa vähennä aikaa, kerää löydetyt ja vaihda vaihetta
function hostTick(){
  if (!amHost() || G.ph === 'lobby') return;
  const g = Object.assign({}, G, { seek: G.seek.slice(), caught: G.caught.slice() });
  const present = new Set(allIds().map(p => p.cid));
  g.seek = g.seek.filter(id => present.has(id));
  const hiders = [...present].filter(id => !g.seek.includes(id));

  if (g.ph === 'seek'){   // etsijöiden ilmoittamat löydöt
    const claims = new Set(g.caught);
    const addFrom = arr => (Array.isArray(arr) ? arr : []).forEach(id => { if (typeof id === 'string' && hiders.includes(id)) claims.add(id); });
    if (g.seek.includes(cid)) addFrom(st.claims);
    for (const id of g.seek){ const p = peers.get(id); if (p) addFrom(p.pres.cl); }
    g.caught = [...claims];
  }

  g.t = Math.max(0, g.t - 1);
  if (g.ph === 'hide' && g.t === 0){ g.ph = 'seek'; g.t = g.sk; }
  else if (g.ph === 'seek'){
    if (!g.seek.length || !hiders.length || hiders.every(id => g.caught.includes(id))){ g.ph = 'end'; g.win = 'seekers'; g.t = 20; }
    else if (g.t === 0){ g.ph = 'end'; g.win = 'hiders'; g.t = 20; }
  } else if (g.ph === 'end' && g.t === 0){ g.ph = 'lobby'; }
  applyG(g); dirty = true;
}
setInterval(hostTick, 1000);
setInterval(() => send(false), 200);   // synkkaus jatkuu, vaikka piirtosilmukka olisi tauolla

// Isäntä aloittaa kierroksen: arvotaan etsijät (1 per 4 pelaajaa, vähintään 1)
function startRound(){
  const ids = allIds().map(p => p.cid); if (ids.length < 2) return;
  for (let i = ids.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const nSeek = Math.max(1, Math.round(ids.length / 4));
  applyG({
    ph: 'hide', t: +$('optHide').value, seek: ids.slice(0, nSeek), caught: [], rnd: G.rnd + 1,
    ht: +$('optHide').value, sk: +$('optSeek').value, win: '', room: G.room
  });
  dirty = true; send(true);
}

// Tulosruutu kierroksen päätyttyä
function showEnd(){
  setPainting(false);
  const seekersWon = G.win === 'seekers';
  const iWon = (myRole === 'seeker') === seekersWon;
  $('endTitle').textContent = iWon ? t('win') : t('lose');
  $('endSub').textContent = seekersWon ? t('seekersWon') : t('hidersWon');
  const el = $('endList'); el.innerHTML = '';
  for (const p of allIds()){
    const li = document.createElement('li'); const n = document.createElement('span'); const s = document.createElement('small');
    n.textContent = p.cid === cid ? nick() + ' ' + t('you') : (peers.get(p.cid)?.d.name || t('defNick'));
    s.textContent = G.seek.includes(p.cid) ? t('stSeeker') : G.caught.includes(p.cid) ? t('stFound') : t('stHidden');
    li.append(n, s); el.append(li);
  }
  st.mode = 'end'; showOv('ovEnd');
  $('bAgain').textContent = amHost() ? t('backLobby') : t('backLobbyWait');
}
