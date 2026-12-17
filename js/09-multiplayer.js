/* 09-multiplayer.js – verkkopeli.
   Kaksi reittiä, sama rajapinta:
   - 'room'  = Clauden sisäinen huone (kun peli pyörii Claudessa)
   - 'peer'  = PeerJS: puhelimesta puhelimeen ilman tilejä (GitHub Pages). Pelin luojan puhelin on keskus.
   - 'none'  = ei nettipeliä, vain harjoitus
   Jokainen pelaaja lähettää "presenssin" (sijainti, maalaus, nimi). Isäntä lähettää lisäksi kierroksen tilan G. */

const cid = Math.random().toString(36).slice(2, 10);   // oma pelaaja-id
let joinedAt = Date.now();

let roomNS = null, game = null, code = '', transport = 'none';
const peers = new Map();   // muut pelaajat: id -> { d (hahmo), pres (viimeisin presenssi) }
let dirty = true, lastSend = 0, hostLastG = null;
const nick = () => ($('nick').value.trim() || t('defNick')).slice(0, 14);

/* ---------- Reitin valinta ---------- */
(window.claude && claude.use ? claude.use('room') : Promise.resolve(null))
  .then(r => { roomNS = r; pickTransport(); })
  .catch(() => { roomNS = null; pickTransport(); });

function pickTransport(){
  if (roomNS){ transport = 'room'; mpNote(); return; }
  if (window.claude){ transport = 'none'; mpNote(); return; }   // Claudessa ilman huonetta: vain harjoitus
  if (window.Peer){ transport = 'peer'; mpNote(); return; }
  if (pickTransport.loading) return; pickTransport.loading = true;
  const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
  sc.onload = () => { transport = window.Peer ? 'peer' : 'none'; mpNote(); };
  sc.onerror = () => { transport = 'none'; mpNote(); };
  document.head.appendChild(sc);
}
function mpNote(){
  $('mpNote').textContent = t(transport === 'room' ? 'mpRoom' : transport === 'peer' ? 'mpPeer' : 'mpNone');
  $('lobHelp').textContent = t(transport === 'room' ? 'lobHelpRoom' : 'lobHelpPeer');
}

/* ---------- PeerJS-reitti ---------- */
// Pelin luojan puhelin kerää kaikkien tilan ja lähettää koko listan takaisin kaikille.
function peerJoin(gameCode, create){
  return new Promise((resolve, reject) => {
    const hubId = 'daddy-chameleon-korpi-' + gameCode.toLowerCase();
    const peer = create ? new Peer(hubId, { debug: 0 }) : new Peer({ debug: 0 });
    const pres = new Map(); let mine = {}, cb = () => {}, hubConn = null, done = false, dirtyB = true, timer = null;
    const conns = new Set();
    const api = {
      fixedHost: create ? cid : null,
      presence(o){
        mine = Object.assign({}, mine, o); for (const k in mine) if (mine[k] === null) delete mine[k];
        if (create){ pres.set(cid, mine); dirtyB = true; }
        else if (hubConn && hubConn.open){ try { hubConn.send({ t: 'p', p: mine }); } catch(e){} }
        return Promise.resolve();
      },
      onPeers(f, onErr){ cb = f; api.onErr = onErr; },
      leave(){ done = true; clearInterval(timer); try { peer.destroy(); } catch(e){} return Promise.resolve(); }
    };
    const deliver = list => cb({ peers: list.map(p => ({ presence: p })) });
    const fail = err => { if (!done){ done = true; try { peer.destroy(); } catch(e){} reject(err); } };

    if (create){   // luoja = keskus
      peer.on('open', () => {
        resolve(api);
        timer = setInterval(() => {
          const list = [...pres.values()];
          for (const c of conns) if (c.open){ try { c.send({ t: 'l', h: cid, l: list }); } catch(e){} }
          if (dirtyB){ dirtyB = false; deliver(list); }
        }, 150);
      });
      peer.on('connection', c => {
        conns.add(c);
        c.on('data', d => { if (d && d.t === 'p' && d.p && typeof d.p.cid === 'string' && d.p.cid.length < 20){ c._cid = d.p.cid; pres.set(d.p.cid, d.p); dirtyB = true; } });
        const drop = () => { conns.delete(c); if (c._cid) pres.delete(c._cid); dirtyB = true; };
        c.on('close', drop); c.on('error', drop);
      });
      peer.on('error', e => { if (e && e.type === 'unavailable-id') fail({ code: 'taken' }); else if (!game) fail({ code: e && e.type || 'error' }); });
      peer.on('disconnected', () => { try { peer.reconnect(); } catch(e){} });
    } else {       // liittyjä
      const to = setTimeout(() => fail({ code: 'nogame' }), 12000);
      peer.on('open', () => {
        hubConn = peer.connect(hubId, { reliable: true });
        hubConn.on('open', () => { clearTimeout(to); done = true; resolve(api); try { hubConn.send({ t: 'p', p: mine }); } catch(e){} });
        hubConn.on('data', d => { if (d && d.t === 'l' && Array.isArray(d.l)){ if (typeof d.h === 'string') api.fixedHost = d.h; deliver(d.l.slice(0, 16)); } });
        hubConn.on('close', () => { if (game === api){ toast(t('tHostLeft'), 3500); leaveGame(); } });
      });
      peer.on('error', e => { if (e && e.type === 'peer-unavailable'){ clearTimeout(to); fail({ code: 'nogame' }); } else if (!done){ clearTimeout(to); fail({ code: e && e.type || 'error' }); } });
    }
  });
}

/* ---------- Presenssi: oma tila muille ---------- */
const presenceOf = p => p && (p.presence || p.state || p.data || p.value) || null;

function myPresence(){
  const c = encPaint(me.paint), half = c.length / 2;   // maalaus puolitetaan, jotta viestit pysyvät pieninä
  const o = {
    cid, j: joinedAt, n: nick(),
    x: +me.g.position.x.toFixed(2), z: +me.g.position.z.toFixed(2), y: +me.g.rotation.y.toFixed(2), v: +me.g.position.y.toFixed(2),
    s: +me.squash.toFixed(2), c1: c.slice(0, half), c2: c.slice(half), cl: st.claims.slice(0, 20)
  };
  o.g = amHost() ? G : null;   // vain isäntä lähettää kierroksen tilan
  return o;
}

// Kaikki pelaajat (minä + muut) vanhimmasta nuorimpaan
function allIds(){
  const a = [{ cid, j: joinedAt }];
  for (const [id, p] of peers) a.push({ cid: id, j: p.pres.j || 0 });
  return a.sort((a, b) => (a.j - b.j) || (a.cid < b.cid ? -1 : 1));
}
function hostId(){ if (game && game.fixedHost) return game.fixedHost; return allIds()[0].cid; }
function amHost(){ return !!game && hostId() === cid; }

// Tarkistaa isännän lähettämän tilan ennen käyttöä (ei luoteta verkosta tulevaan sellaisenaan)
function sanitizeG(g){
  if (!g || typeof g !== 'object') return null;
  const ph = ['lobby', 'hide', 'seek', 'end'].includes(g.ph) ? g.ph : 'lobby';
  const arr = a => Array.isArray(a) ? a.filter(v => typeof v === 'string').slice(0, 40) : [];
  return {
    ph, t: clamp(+g.t || 0, 0, 999), seek: arr(g.seek), caught: arr(g.caught), rnd: +g.rnd || 0,
    ht: clamp(+g.ht || 60, 15, 300), sk: clamp(+g.sk || 150, 30, 600),
    win: g.win === 'seekers' ? 'seekers' : g.win === 'hiders' ? 'hiders' : '',
    room: ROOMS.some(r => r.id === g.room) ? g.room : DEFAULT_ROOM
  };
}

// Muiden pelaajien tilat saapuneet: päivitä heidän hahmonsa ja isännän kierrostila
function onPeers(change){
  const list = change && change.peers ? change.peers : change;
  const arr = Array.isArray(list) ? list : Object.values(list || {});
  const seen = new Set();
  for (const p of arr){
    if (p && p.sameTab) continue;
    const raw = presenceOf(p); if (!raw || typeof raw.cid !== 'string' || raw.cid === cid) continue;
    const pr = Object.assign({}, raw, { c: (typeof raw.c1 === 'string' && typeof raw.c2 === 'string') ? raw.c1 + raw.c2 : raw.c });
    seen.add(pr.cid);
    let e = peers.get(pr.cid);
    if (!e){ e = { d: makeDaddy(false), pres: {} }; e.d.id = pr.cid; e.d.g.position.set(+pr.x || 0, 0, +pr.z || 0); peers.set(pr.cid, e); }
    e.pres = pr; e.d.name = String(pr.n || 'Daddy').slice(0, 14);
    e.d.tp.set(clamp(+pr.x || 0, -ARENA, ARENA), clamp(+pr.v || 0, 0, 6), clamp(+pr.z || 0, -ARENA, ARENA));
    e.d.ty = +pr.y || 0; e.d.squash = clamp(+pr.s || 1, 0.4, 1.3);
    if (pr.c !== e.lastC){ const p2 = decPaint(pr.c); if (p2){ e.d.paint = p2; drawPaint(e.d); } e.lastC = pr.c; }
  }
  for (const [id, e] of peers) if (!seen.has(id)){ scene.remove(e.d.g); peers.delete(id); }   // poistuneet pois
  const h = hostId();
  if (h !== cid){ const hp = peers.get(h); const g = hp && sanitizeG(hp.pres.g); if (g){ hostLastG = g; applyG(g); } }
  renderLobby();
}

// Lähettää oman tilan (ei useammin kuin ~6 kertaa sekunnissa, vähintään 2 s välein)
function send(force){
  if (!game || !game.presence) return; const now = performance.now();
  if ((dirty && now - lastSend > 160) || now - lastSend > 2000 || force){
    try { game.presence(myPresence()).catch(err => { if (!send.warned){ send.warned = 1; toast('Sync problem: ' + (err && err.message || err), 4000); } }); } catch(e){}
    lastSend = now; dirty = false;
  }
}

/* ---------- Peliin liittyminen ja poistuminen ---------- */
async function enterGame(c, create){
  if (transport === 'none'){ toast(t('tOffline'), 2600); startSolo(); return; }
  code = c.toUpperCase(); joinedAt = Date.now();
  toast(t('tConnecting'), 1500);
  try { game = transport === 'room' ? await roomNS.join('daddy-' + code.toLowerCase()) : await peerJoin(code, create); }
  catch(e){
    game = null; const k = e && e.code;
    if (k === 'taken') { $('bCreate').click(); return; }   // koodi oli varattu: arvotaan uusi
    toast(k === 'nogame' ? t('tNoGame') : t('tNoJoin') + ' (' + (k || 'error') + ')', 3800); return;
  }
  try { location.hash = code; } catch(e){}
  game.onPeers(onPeers, () => toast(t('tLost'), 3000));
  store.set('nick', nick());
  G = newG('lobby'); myRole = 'hider';
  $('lobCode').textContent = code; st.mode = 'lobby'; showOv('ovLobby'); send(true); renderLobby(); renderRoomPickers(); hud();
}

function leaveGame(){
  if (game){ try { game.leave(); } catch(e){} }
  game = null; for (const e of peers.values()) scene.remove(e.d.g); peers.clear(); hostLastG = null; code = '';
  G = newG('solo'); myRole = 'hider'; setSeekerLook(me, false); setPainting(false);
  try { history.replaceState(null, '', location.pathname); } catch(e){ try { location.hash = ''; } catch(_){} }
  showOv('ovMenu'); st.mode = 'menu'; renderRoomPickers();
}

// Aulan pelaajalista ja isännän omat asetukset
function renderLobby(){
  if (!game) return;
  const h = hostId(), list = allIds();
  $('plist').innerHTML = '';
  for (const p of list){
    const li = document.createElement('li'); const n = document.createElement('span'); const tag = document.createElement('small');
    n.textContent = p.cid === cid ? nick() + ' ' + t('you') : (peers.get(p.cid)?.d.name || t('defNick'));
    tag.textContent = p.cid === h ? t('host') : ''; li.append(n, tag); $('plist').append(li);
  }
  const host = h === cid; $('hostOpts').style.display = host ? 'block' : 'none'; $('waitHost').style.display = host ? 'none' : 'block';
  $('bStart').disabled = list.length < 2; $('bStart').textContent = list.length < 2 ? t('need2') : t('start', { n: list.length });
  renderRoomPickers();   // vain isäntä voi vaihtaa huonetta
}
