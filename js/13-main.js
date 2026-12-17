/* 13-main.js – pääsilmukka (liike, hyppy, kamera, piirto) ja pelin käynnistys */

/* ---------- Tehosteet: laskeutumismerkki ja pölypuuskat ---------- */
const ring = new THREE.Mesh(
  new THREE.RingGeometry(0.38, 0.5, 24),
  new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })
);
ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);   // näkyy vain ilmassa ollessa

const dust = [], dustGeo = new THREE.SphereGeometry(0.12, 6, 5); let dustI = 0;
for (let i = 0; i < 16; i++){
  const m = new THREE.Mesh(dustGeo, new THREE.MeshBasicMaterial({ color: 0xf4ecd8, transparent: true, opacity: 0, depthWrite: false }));
  m.visible = false; scene.add(m); dust.push({ m, life: 0, vx: 0, vy: 0, vz: 0 });
}
function puff(x, y, z, n){
  for (let i = 0; i < n; i++){
    const d = dust[dustI++ % dust.length], a = Math.random() * 6.283;
    d.m.position.set(x + Math.cos(a) * 0.3, y + 0.08, z + Math.sin(a) * 0.3);
    d.vx = Math.cos(a) * 1.4; d.vz = Math.sin(a) * 1.4; d.vy = 0.8 + Math.random() * 0.6; d.life = 0.5; d.m.visible = true;
  }
}
function stepDust(dt){
  for (const d of dust){
    if (d.life <= 0) continue;
    d.life -= dt; if (d.life <= 0){ d.m.visible = false; continue; }
    d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt;
    const k = d.life / 0.5; d.m.material.opacity = k * 0.7; d.m.scale.setScalar(1 + (1 - k) * 1.8);
  }
}

/* ---------- Pääsilmukka ---------- */
let last = performance.now(), camoT = 0;

function frame(now){
  requestAnimationFrame(frame);
  try { step(now); } catch (err) { if (!frame.err) { frame.err = 1; toast('Oops: ' + err.message, 6000); console.error(err); } }
}

function step(now){
  const dt = Math.min(0.05, (now - last) / 1000); last = now;

  // Saako liikkua? (piiloutuja piiloutuessaan, etsijä etsiessään, aina harjoituksessa ja aulassa)
  const canMove = st.mode === 'play' && !st.painting && (G.ph === 'solo' || G.ph === 'lobby' || (G.ph === 'hide' && myRole === 'hider') || (G.ph === 'seek' && myRole === 'seeker'));

  // Liikesuunta tatista ja näppäimistöstä (WASD / nuolet, Q/E kääntää, välilyönti hyppää)
  let mx = joy.x, mz = joy.y;
  if (keys['a'] || keys['arrowleft']) mx -= 1; if (keys['d'] || keys['arrowright']) mx += 1;
  if (keys['w'] || keys['arrowup']) mz -= 1; if (keys['s'] || keys['arrowdown']) mz += 1;
  if (keys['q']) st.yaw += dt * 2; if (keys['e']) st.yaw -= dt * 2;
  if (keys[' ']) st.jb = 0.12;

  if (canMove && (mx || mz)){
    const sp = (myRole === 'seeker' ? SPEED_SEEKER : SPEED_HIDER) * dt, len = Math.min(1, Math.hypot(mx, mz));
    // kamerasuhteinen liike: eteen = poispäin kamerasta, oikealle = ruudun oikea
    const s = Math.sin(st.yaw), c = Math.cos(st.yaw), p = me.g.position;
    const vx = (c * mx - s * -mz), vz = (-s * mx - c * -mz), vl = Math.hypot(vx, vz) || 1;
    p.x += vx / vl * sp * len; p.z += vz / vl * sp * len;
    collide(p); me.g.rotation.y = Math.atan2(vx, vz); dirty = true;
  }

  // Hyppy: painovoima, laskeutuminen laatikoiden päälle, venyminen ilmassa
  const mp = me.g.position, prevY = mp.y;
  st.jb = Math.max(0, st.jb - dt);
  if (canMove && st.jb > 0 && st.grounded){ st.vy = JUMP_V; st.grounded = false; st.jb = 0; puff(mp.x, mp.y, mp.z, 7); }
  st.vy = Math.max(st.vy - GRAV * dt, -30); mp.y += st.vy * dt;
  collide(mp, prevY); const gr = groundH; st.gr = gr;
  if (mp.y <= gr + 0.0005){ if (!st.grounded && st.vy < -4) puff(mp.x, gr, mp.z, 5); mp.y = gr; st.vy = 0; st.grounded = true; }
  else st.grounded = false;
  if (Math.abs(mp.y - prevY) > 1e-4) dirty = true;
  const sk = st.grounded ? 1 : 1 + clamp(st.vy, -10, 10) * 0.012;
  me.g.scale.set(1 / Math.sqrt(sk), me.squash * sk, 1 / Math.sqrt(sk));
  ring.visible = !st.grounded && st.mode === 'play'; ring.position.set(mp.x, gr + 0.03, mp.z);
  clouds.rotation.y += dt * 0.008; stepDust(dt);

  // Muut pelaajat: liu'uta kohti heidän viimeisintä sijaintiaan
  for (const e of peers.values()){
    e.d.g.position.lerp(e.d.tp, Math.min(1, dt * 10));
    e.d.g.rotation.y = e.d.ty; e.d.g.scale.set(1, e.d.squash, 1);
    const caught = G.caught.includes(e.d.id); e.d.body.material.opacity = caught ? 0.35 : 1;
  }
  me.body.material.opacity = isCaught() ? 0.35 : 1;

  // Kamera seuraa pelaajaa
  const dist = st.painting ? 2.6 : (myRole === 'seeker' && G.ph === 'seek' ? 3.4 : 4.4);
  const p = me.g.position; st.camY += (p.y - st.camY) * Math.min(1, dt * 9);
  const ty = (st.painting ? 0.6 * me.squash : 1.1) + st.camY;
  camera.position.set(
    p.x + Math.sin(st.yaw) * Math.cos(st.pitch) * dist,
    ty + Math.sin(st.pitch) * dist + 0.4,
    p.z + Math.cos(st.yaw) * Math.cos(st.pitch) * dist
  );
  camera.lookAt(p.x, ty, p.z);
  renderer.render(scene, camera);

  // Naamiointimittari päivittyy ~1,4 kertaa sekunnissa
  camoT += dt; if (camoT > 0.7){ camoT = 0; if ($('camo').style.display === 'block') measureCamo(); }
  send(false);
}

/* ---------- Käynnistys ---------- */
buildWorld(roomById(roomId));   // rakenna valittu huone (viimeksi käytetty tai leikkihuone)
spawn();
applyLang();
$('load').style.display = 'none';
showOv('ovMenu');
booted = true;
requestAnimationFrame(frame);
