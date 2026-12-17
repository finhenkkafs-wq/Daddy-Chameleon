/* 08-input.js – ohjaimet (näppäimistö, peukalotatti, kameran käännös) ja etsijän napautus.
   Vasen 45 % ruudusta = liikkuminen, oikea puoli = katsominen. Maalaustilassa vedä isin päällä maalataksesi. */

const keys = {};
addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 };   // liikkumistatti
const look = new Map();                                // pointerId -> sormi, joka katsoo/maalaa
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

// Asettaa säteen kulkemaan ruudun pisteestä (x, y) maailmaan
function rayAt(x, y){ ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); }

cv.addEventListener('pointerdown', e => {
  if (st.mode !== 'play') return;
  cv.setPointerCapture(e.pointerId);
  if (st.painting){
    if (st.dropper){   // pipetti: poimi väri napautetusta pikselistä
      renderer.render(scene, camera);
      const c = readPx(e.clientX, e.clientY); setColor((c[0] << 16) | (c[1] << 8) | c[2]); toast(t('tCopied'), 900); dropper(false); return;
    }
    rayAt(e.clientX, e.clientY); const h = ray.intersectObject(me.body)[0];
    if (h){ pushUndo(); paintAt(h.uv); look.set(e.pointerId, { x: e.clientX, y: e.clientY, paint: true }); return; }
    look.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() }); return;
  }
  if (e.clientX < innerWidth * 0.45 && joy.id === null){   // vasen puoli: tatti
    joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0;
    const j = $('joy'); j.style.display = 'block'; j.style.left = (e.clientX - 60) + 'px'; j.style.top = (e.clientY - 60) + 'px'; $('knob').style.transform = '';
  } else look.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
});

cv.addEventListener('pointermove', e => {
  if (e.pointerId === joy.id){
    let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), m = 50;
    if (d > m){ dx = dx / d * m; dy = dy / d * m; }
    joy.x = dx / m; joy.y = dy / m; $('knob').style.transform = `translate(${dx}px,${dy}px)`; return;
  }
  const l = look.get(e.pointerId); if (!l) return;
  if (l.paint){   // maalaus: täytetään väli sormen edellisen ja nykyisen kohdan välillä
    const steps = Math.max(1, Math.ceil(Math.hypot(e.clientX - l.x, e.clientY - l.y) / 6));
    for (let i = 1; i <= steps; i++){
      rayAt(l.x + (e.clientX - l.x) * i / steps, l.y + (e.clientY - l.y) * i / steps);
      const h = ray.intersectObject(me.body)[0]; if (h) paintAt(h.uv);
    }
    l.x = e.clientX; l.y = e.clientY; return;
  }
  st.yaw -= (e.clientX - l.x) * 0.006; st.pitch = clamp(st.pitch + (e.clientY - l.y) * 0.004, -0.2, 1.2);
  l.x = e.clientX; l.y = e.clientY;
});

function endPtr(e){
  if (e.pointerId === joy.id){ joy.id = null; joy.x = joy.y = 0; $('joy').style.display = 'none'; return; }
  const l = look.get(e.pointerId); look.delete(e.pointerId); if (!l || l.paint) return;
  const tap = Math.hypot(e.clientX - l.sx, e.clientY - l.sy) < 10 && performance.now() - l.t < 350;
  if (tap && !st.painting) trySpot(e.clientX, e.clientY);
}
cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);

/* ---------- Etsiminen ---------- */
function isCaught(id = cid){ return G.caught.includes(id); }

// Etsijä napauttaa ruutua: osuiko piiloutunut Daddy? (1,5 s odotus napautusten välillä)
function trySpot(x, y){
  if (myRole !== 'seeker' || G.ph !== 'seek') return;
  const now = performance.now(); if (now - st.lastSpot < 1500){ toast(t('tEyes'), 700); return; }
  st.lastSpot = now; rayAt(x, y);
  const targets = worldMeshes.concat([...peers.values()].map(p => p.d.body));
  const h = ray.intersectObjects(targets)[0];
  const d = h && h.object.userData.daddy;
  if (d && d.id && !d.seeker && !isCaught(d.id) && d.g.position.distanceTo(me.g.position) < 18){
    if (!st.claims.includes(d.id)) st.claims.push(d.id);
    dirty = true; toast(t('tFound', { n: d.name || t('aDaddy') }));
  } else toast(t('tNothing'), 900);
}
