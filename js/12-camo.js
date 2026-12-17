/* 12-camo.js – naamiointimittari.
   Lukee ruudun pikseleitä isin sisältä ja ympäriltä ja vertaa värejä: mitä lähempänä, sitä parempi naamiointi. */

const gl = renderer.getContext(); const px = new Uint8Array(4);

// Lukee yhden pikselin ruudulta (x, y) -> [r, g, b]
function readPx(x, y){
  const pr = renderer.getPixelRatio();
  gl.readPixels(Math.floor(x * pr), Math.floor((innerHeight - y) * pr), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return [px[0], px[1], px[2]];
}

// Muuntaa 3D-pisteen ruutukoordinaateiksi
const tmpV = new THREE.Vector3();
function toScreen(v){ tmpV.copy(v).project(camera); return [(tmpV.x + 1) / 2 * innerWidth, (1 - tmpV.y) / 2 * innerHeight, tmpV.z]; }

function measureCamo(){
  const p = me.g.position, h = 1.2 * me.squash;
  const top = toScreen(new THREE.Vector3(p.x, p.y + h, p.z)), bot = toScreen(new THREE.Vector3(p.x, p.y, p.z)), mid = toScreen(new THREE.Vector3(p.x, p.y + h * 0.5, p.z));
  const hpx = Math.abs(bot[1] - top[1]); if (hpx < 6 || mid[2] > 1) return;
  const pr = renderer.getPixelRatio(), w = hpx * 0.42;
  const x0 = Math.max(0, Math.floor((mid[0] - w * 1.4) * pr)), x1 = Math.min(Math.floor(innerWidth * pr) - 1, Math.ceil((mid[0] + w * 1.4) * pr));
  const yTop = Math.max(0, Math.floor((innerHeight - bot[1]) * pr)), yBot = Math.min(Math.floor(innerHeight * pr) - 1, Math.ceil((innerHeight - top[1] + hpx * 0.2) * pr));
  const W = x1 - x0 + 1, H = yBot - yTop + 1; if (W < 4 || H < 4 || W * H > 1200000) return;
  const buf = new Uint8Array(W * H * 4); gl.readPixels(x0, yTop, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  const at = (sx, sy) => {
    const X = clamp(Math.round(sx * pr) - x0, 0, W - 1), Y = clamp(Math.round((innerHeight - sy) * pr) - yTop, 0, H - 1), i = (Y * W + X) * 4;
    return [buf[i], buf[i + 1], buf[i + 2]];
  };
  // näytteet isin sisältä (inside) ja sen vierestä (out)
  const inside = [], out = [];
  for (const f of [0.2, 0.45, 0.7]){
    const y = top[1] + (bot[1] - top[1]) * f;
    inside.push(at(mid[0] - w * 0.35, y), at(mid[0] + w * 0.35, y));
    out.push(at(mid[0] - w * 1.25, y), at(mid[0] + w * 1.25, y));
  }
  out.push(at(mid[0], top[1] - hpx * 0.15));
  // jokaiselle sisänäytteelle lähin ympäristön väri; pienempi ero = parempi naamiointi
  let total = 0;
  for (const a of inside){
    let best = 1e9;
    for (const b of out){ const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < best) best = d; }
    total += best;
  }
  const score = clamp(Math.round(100 - (total / inside.length) * 0.55), 0, 100);
  st.camo = st.camo * 0.5 + score * 0.5;
  $('camofill').style.width = st.camo + '%';
  $('camolab').textContent = t('camo') + ' ' + Math.round(st.camo) + '% · ' + t(st.camo > 80 ? 'c4' : st.camo > 55 ? 'c3' : st.camo > 30 ? 'c2' : 'c1');
}
