/* 05-world.js – huoneen rakentaminen ja törmäykset.
   buildWorld(huone) tyhjentää vanhan huoneen ja rakentaa uuden 03-rooms.js:n tietojen mukaan.
   Asettelu on siemenluvusta (room.seed), joten se on sama kaikilla puhelimilla. */

const solids = [];        // törmäyslaatikot: { x, z, hw (puolileveys), hd (puolisyvyys), h (korkeus) }
const worldMeshes = [];   // kaikki huoneen esineet (etsijän napautus osuu näihin)
let currentRoom = null;   // huone, joka on parhaillaan rakennettuna

// Jaetut perusmuodot (säilyvät huoneenvaihdossa)
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 28);
const coneGeo = new THREE.ConeGeometry(0.9, 1.6, 14);
const ballGeo = new THREE.SphereGeometry(0.5, 32, 20);

// Huoneen oma satunnaisuus ja siivottavat resurssit
let rnd = mulberry(1);
const pick = a => a[Math.floor(rnd() * a.length)];
const pickKind = kinds => kinds[Math.floor(rnd() * kinds.length)];
let worldTex = [], worldMats = [], worldGeos = [];

/* ---------- Rakennuspalikat ---------- */
// Pieni kuviotekstuuri: kind 0 vaakaraidat, 1 pisteet, 2 ruudut, 3 vinoraidat
function patTex(kind, a, b){
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = hex(a); x.fillRect(0, 0, 64, 64); x.fillStyle = hex(b);
  if (kind === 0) for (let i = 0; i < 64; i += 16) x.fillRect(0, i, 64, 8);
  else if (kind === 1) for (let i = 0; i < 64; i += 16) for (let j = 0; j < 64; j += 16) { x.beginPath(); x.arc(i + 8, j + 8, 4, 0, 7); x.fill(); }
  else if (kind === 2) { for (let i = 0; i < 64; i += 32) for (let j = 0; j < 64; j += 32) { x.fillRect(i, j, 16, 16); x.fillRect(i + 16, j + 16, 16, 16); } }
  else if (kind === 3) { x.lineWidth = 6; x.strokeStyle = hex(b); for (let i = -64; i < 128; i += 20){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  worldTex.push(t); return t;
}
function lambert(opts){ const m = new THREE.MeshLambertMaterial(opts); worldMats.push(m); return m; }
function ownGeo(g){ worldGeos.push(g); return g; }

// Lisää esineen huoneeseen. solid = [puolileveys, puolisyvyys, korkeus] tekee siitä törmäävän.
function addMesh(geo, mat, x, y, z, solid){
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = y > 0.05; m.receiveShadow = true; scene.add(m); worldMeshes.push(m);
  if (solid) solids.push({ x, z, hw: solid[0], hd: solid[1], h: solid[2] || 99 });
  return m;
}

function clearWorld(){
  for (const m of worldMeshes) scene.remove(m);
  worldMeshes.length = 0; solids.length = 0;
  worldTex.forEach(t => t.dispose()); worldMats.forEach(m => m.dispose()); worldGeos.forEach(g => g.dispose());
  worldTex = []; worldMats = []; worldGeos = [];
}

/* ---------- Huoneen osat ---------- */
function buildFloorAndRugs(room){
  const f = room.floor, ft = patTex(f.kind, f.a, f.b); ft.repeat.set(f.repeat, f.repeat);
  addMesh(ownGeo(new THREE.PlaneGeometry(ARENA * 2, ARENA * 2)), lambert({ map: ft }), 0, 0, 0).rotation.x = -Math.PI / 2;
  for (let i = 0; i < room.rugs.count; i++){
    const tex = patTex(pickKind(room.rugs.kinds), pick(room.pal), pick(room.pal)); tex.repeat.set(3, 3);
    const w = 4 + rnd() * 5, d = 4 + rnd() * 5;
    const r = addMesh(ownGeo(new THREE.PlaneGeometry(w, d)), lambert({ map: tex }), (rnd() - .5) * 30, 0.01 + i * 0.002, (rnd() - .5) * 30);
    r.rotation.x = -Math.PI / 2;
  }
}

function buildWalls(room){
  for (let s = 0; s < 4; s++){
    const [main, stripe] = room.walls[s];
    const tex = patTex(room.wallKinds[s % 2], main, stripe); tex.repeat.set(10, 2);
    const m = addMesh(ownGeo(new THREE.BoxGeometry(ARENA * 2, 6, 0.6)), lambert({ map: tex }), 0, 3, 0);
    const a = s * Math.PI / 2; m.rotation.y = a; m.position.set(Math.sin(a) * ARENA, 3, Math.cos(a) * ARENA);
  }
  // jalkalistat seinien vierelle
  for (let s = 0; s < 4; s++){
    const a = s * Math.PI / 2;
    const m = addMesh(boxGeo, lambert({ color: room.skirting }), Math.sin(a) * (ARENA - 0.36), 0.22, Math.cos(a) * (ARENA - 0.36));
    m.rotation.y = a; m.scale.set(ARENA * 2, 0.44, 0.12);
  }
}

// Kasvi: ruukku + kartio / pallo / puu (huoneen plant.shape mukaan)
function addPlant(x, z, pl){
  if (pl.shape === 'tree'){
    addMesh(cylGeo, lambert({ color: pick(pl.pot) }), x, 0.8, z, [0.3, 0.3]).scale.set(0.6, 1.6, 0.6);        // runko
    addMesh(coneGeo, lambert({ color: pick(pl.leaf) }), x, 2.9, z).scale.set(1.9, 1.7, 1.9);                   // lehvästö
    return;
  }
  addMesh(cylGeo, lambert({ color: pick(pl.pot) }), x, 0.35, z, [0.45, 0.45]).scale.set(0.9, 0.7, 0.9);        // ruukku
  const leaf = lambert({ color: pick(pl.leaf) });
  if (pl.shape === 'ball') addMesh(ballGeo, leaf, x, 1.25, z).scale.setScalar(1.1);
  else addMesh(coneGeo, leaf, x, 1.5, z);
}

// 46 satunnaista esinettä: laatikoita, tynnyreitä, kasveja ja palloja
function buildScatteredProps(room){
  const [maxCrate, maxBarrel, maxPlant] = room.mix;
  for (let i = 0; i < 46; i++){
    const x = (rnd() - .5) * (ARENA * 2 - 5), z = (rnd() - .5) * (ARENA * 2 - 5);
    if (Math.hypot(x, z) <= 3) continue;                    // keskusta pidetään tyhjänä
    const kind = rnd();
    const mat = lambert({ map: patTex(pickKind(room.kinds), pick(room.pal), pick(room.pal)) });
    if (kind < maxCrate){                                    // laatikko
      const w = 1 + rnd() * 2.6, h = 0.6 + rnd() * 2.2, d = 1 + rnd() * 2.6;
      addMesh(boxGeo, mat, x, h / 2, z, [w / 2, d / 2, h]).scale.set(w, h, d);
    } else if (kind < maxBarrel){                            // tynnyri
      const r = 0.5 + rnd() * 0.6, h = 0.9 + rnd() * 1.4;
      addMesh(cylGeo, mat, x, h / 2, z, [r, r, h]).scale.set(r * 2, h, r * 2);
    } else if (kind < maxPlant){                             // kasvi
      addPlant(x, z, room.plant);
    } else {                                                 // iso pallo
      const r = 0.6 + rnd() * 0.8;
      addMesh(ballGeo, mat, x, r, z, [r * 0.8, r * 0.8]).scale.setScalar(r * 2);
    }
  }
}

// Sohvia ja hyllyjä seinien vierellä, joiden taakse on kiva piiloutua
function buildWallFurniture(room){
  for (let i = 0; i < room.furniture; i++){
    const side = i % 4, a = side * Math.PI / 2, off = (rnd() - .5) * 28;
    const x = Math.sin(a) * (ARENA - 1.4) + Math.cos(a) * off, z = Math.cos(a) * (ARENA - 1.4) - Math.sin(a) * off;
    const w = 3 + rnd() * 3, h = 1.2 + rnd() * 2.4;
    const m = addMesh(boxGeo, lambert({ map: patTex(pickKind(room.kinds), pick(room.pal), pick(room.pal)) }), x, h / 2, z);
    m.rotation.y = a; m.scale.set(w, h, 1.2);
    const horiz = side % 2 === 0;
    solids.push({ x, z, hw: horiz ? w / 2 : 0.6, hd: horiz ? 0.6 : w / 2, h });
  }
}

// Rakentaa koko huoneen alusta
function buildWorld(room){
  clearWorld();
  currentRoom = room; rnd = mulberry(room.seed);
  applyRoomLook(room);
  buildFloorAndRugs(room);
  buildWalls(room);
  buildScatteredProps(room);
  buildWallFurniture(room);
}

/* ---------- Törmäykset ---------- */
let groundH = 0;   // pinnan korkeus pelaajan alla viimeisen collide()-kutsun jälkeen
function collide(p, prevY){
  const R = 0.45, lim = ARENA - 0.8; groundH = 0;
  const top = prevY === undefined ? p.y : Math.max(p.y, prevY);
  p.x = clamp(p.x, -lim, lim); p.z = clamp(p.z, -lim, lim);
  for (const s of solids){
    const cx = clamp(p.x, s.x - s.hw, s.x + s.hw), cz = clamp(p.z, s.z - s.hd, s.z + s.hd);
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (top >= s.h - 0.2){ if (d2 < 0.09 && s.h > groundH) groundH = s.h; }   // esineen päällä: seiso sen päällä
    else if (d2 < R * R){ if (d2 > 1e-6){ const d = Math.sqrt(d2); p.x = cx + dx / d * R; p.z = cz + dz / d * R; } else { p.x += R; } }
  }
}
