/* 06-daddy.js – pelihahmo "Daddy" sekä oman pelaajan tila.
   Daddy on pyöröksi muotoiltu hahmo, jonka pintaan maalataan 16 x 16 pikselin kuva. */

/* ---------- Hahmon mallit ---------- */
const bodyProfile = [[0,0],[0.3,0.02],[0.45,0.12],[0.52,0.36],[0.5,0.66],[0.42,0.94],[0.27,1.12],[0.0,1.2]].map(p => new THREE.Vector2(p[0], p[1]));
const bodyGeo = new THREE.LatheGeometry(bodyProfile, 24);
const hatGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.22, 16);
const brimGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.04, 20);
const eyeGeo = new THREE.SphereGeometry(0.09, 10, 8);
const pupGeo = new THREE.SphereGeometry(0.05, 8, 6);

const whitePaint = () => new Array(GRID * GRID).fill(0xffffff);

// Luo uuden Daddyn. Etsijällä on punainen hattu, silmät ja viikset; piiloutuja on tyhjä "pebble".
function makeDaddy(isSeeker){
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = c.height = GRID; const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  g.add(body);

  const hatMat = new THREE.MeshBasicMaterial({ color: 0xe5484d });
  const hat = new THREE.Mesh(hatGeo, hatMat), brim = new THREE.Mesh(brimGeo, hatMat);
  hat.position.y = 1.28; brim.position.y = 1.18; hat.visible = brim.visible = isSeeker;

  const extras = [];   // silmät ja viikset
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xffffff }), darkM = new THREE.MeshBasicMaterial({ color: 0x1d2a22 });
  for (const sx of [-1, 1]){
    const e = new THREE.Mesh(eyeGeo, eyeM); e.position.set(sx * 0.17, 0.86, 0.4);
    const pu = new THREE.Mesh(pupGeo, darkM); pu.position.set(sx * 0.17, 0.86, 0.47);
    extras.push(e, pu);
  }
  const mo = new THREE.Mesh(boxGeo, darkM); mo.position.set(0, 0.7, 0.47); mo.scale.set(0.34, 0.07, 0.08); extras.push(mo);
  extras.forEach(m => m.visible = isSeeker);

  g.add(hat, brim, ...extras);
  scene.add(g);
  const d = { g, body, hat, brim, extras, c, ctx, tex, paint: whitePaint(), squash: 1, seeker: isSeeker, tp: new THREE.Vector3(), ty: 0 };
  drawPaint(d); body.userData.daddy = d;
  return d;
}

// Piirtää maalauksen (d.paint) tekstuuriksi
function drawPaint(d){
  for (let i = 0; i < GRID * GRID; i++){ d.ctx.fillStyle = hex(d.paint[i]); d.ctx.fillRect(i % GRID, Math.floor(i / GRID), 1, 1); }
  d.tex.needsUpdate = true;
}
function setSeekerLook(d, on){ d.seeker = on; d.hat.visible = d.brim.visible = on; d.extras.forEach(m => m.visible = on); }

// Maalaus lähetetään verkossa tekstinä: 256 väriä x 6 merkkiä
const encPaint = p => p.map(v => v.toString(16).padStart(6, '0')).join('');
function decPaint(s){
  if (typeof s !== 'string' || s.length !== GRID * GRID * 6 || /[^0-9a-f]/i.test(s)) return null;
  const o = []; for (let i = 0; i < GRID * GRID; i++) o.push(parseInt(s.substr(i * 6, 6), 16));
  return o;
}

/* ---------- Pelin tila ---------- */
// Nykyinen huone: viimeksi valittu, muuten oletushuone. Verkkopelissä isäntä päättää.
let roomId = ROOMS.some(r => r.id === store.get('room')) ? store.get('room') : DEFAULT_ROOM;

// Kierroksen tila (G). Isäntä päivittää ja lähettää sen muille.
// ph = vaihe (solo/lobby/hide/seek/end), t = sekunnit jäljellä, seek = etsijöiden id:t,
// caught = löydetyt id:t, rnd = kierroksen numero, ht/sk = piiloutumis-/etsintäaika, win = voittaja, room = huone
const newG = ph => ({ ph, t: 0, seek: [], caught: [], rnd: 0, ht: 60, sk: 150, win: '', room: roomId });
let G = newG('solo');
let myRole = 'hider';   // 'hider' tai 'seeker'

const me = makeDaddy(false);   // oma hahmo
const st = {                   // oma tila: kamera, maalaus, liike
  yaw: 0, pitch: 0.35, mode: 'menu',      // mode: menu / lobby / play / end
  painting: false, dropper: false, color: 0x46c26b, brush: 1, undo: [],
  claims: [], lastSpot: 0, camo: 0, vy: 0, grounded: true, jb: 0, camY: 0, gr: 0
};

// Sijoittaa oman hahmon satunnaiseen paikkaan (etsijä keskelle, piiloutuja reunemmas)
function spawn(){
  const a = Math.random() * Math.PI * 2, r = myRole === 'seeker' ? 1 : 6 + Math.random() * 10;
  me.g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); st.yaw = Math.random() * 6.28; st.vy = 0; st.camY = 0;
}
spawn();
