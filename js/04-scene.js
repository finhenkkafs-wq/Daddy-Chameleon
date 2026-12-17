/* 04-scene.js – renderöijä, kamera, valot, taivas ja pilvet.
   Huoneen oma ilme (värit, sumu, tähdet) asetetaan funktiolla applyRoomLook(). */

const cv = $('cv');
const mobile = matchMedia('(pointer:coarse)').matches;
let gfx = store.get('gfx') === 'low' ? 'low' : 'high';   // 'low' = nopea, 'high' = kaunis

const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: gfx === 'high', powerPreference: 'high-performance' });
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe6ff);
scene.fog = new THREE.Fog(0xbfe6ff, 30, 70);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 200);

/* ---------- Valot ---------- */
const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a60, 0.72);
const sun = new THREE.DirectionalLight(0xffffff, 0.8);
sun.position.set(12, 20, 8);
scene.add(hemi, sun);

// pehmeät varjot auringosta (vain "Kaunis"-tilassa)
sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
const shc = sun.shadow.camera; shc.left = shc.bottom = -34; shc.right = shc.top = 34; shc.near = 1; shc.far = 80;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;

function resize(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

function applyGfx(){
  const hi = gfx === 'high';
  renderer.setPixelRatio(hi ? Math.min(devicePixelRatio || 1, mobile ? 1.75 : 2) : 1);
  renderer.shadowMap.enabled = hi; sun.castShadow = hi;
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  resize();
}
applyGfx();

/* ---------- Taivas: liukuväri-kupu, pilvet ja tähdet ---------- */
const skyUniforms = { top: { value: new THREE.Color(0x3d9be8) }, mid: { value: new THREE.Color(0xbfe6ff) } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
  vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 mid; varying float h; void main(){ gl_FragColor = vec4(mix(mid, top, smoothstep(0.0, 0.7, h)), 1.0); }'
}));
sky.renderOrder = -1; scene.add(sky);

// hitaasti ajelehtivat pilvet
const clouds = new THREE.Group();
{
  const cg = new THREE.SphereGeometry(1, 10, 8), cm = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 9; i++){
    const a = i / 9 * 6.283 + (i % 2) * 0.3, r = 70 + (i * 37 % 30), y = 32 + (i * 13 % 14), c = new THREE.Group();
    for (let j = 0; j < 4; j++){
      const s = new THREE.Mesh(cg, cm);
      s.position.set(j * 5 - 7.5, (j % 2) * 1.5, (j * 3) % 4); s.scale.set(7 + (j % 2) * 3, 3.5, 5); c.add(s);
    }
    c.position.set(Math.cos(a) * r, y, Math.sin(a) * r); c.rotation.y = -a; clouds.add(c);
  }
  scene.add(clouds);
}

// tähdet (näkyvät vain huoneissa, joissa stars: true)
const stars = (() => {
  const r = mulberry(7), n = 400, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++){
    const a = r() * 6.283, y = 0.05 + r() * 0.95, k = Math.sqrt(1 - y * y), d = 140;
    pos[i*3] = Math.cos(a) * k * d; pos[i*3+1] = y * d; pos[i*3+2] = Math.sin(a) * k * d;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false }));
  p.visible = false; scene.add(p); return p;
})();

/* ---------- Huoneen ilme: taivas, sumu, valot ---------- */
function applyRoomLook(room){
  skyUniforms.top.value.setHex(room.sky.top); skyUniforms.mid.value.setHex(room.sky.mid);
  scene.background.setHex(room.fog[0]);
  scene.fog.color.setHex(room.fog[0]); scene.fog.near = room.fog[1]; scene.fog.far = room.fog[2];
  hemi.color.setHex(room.hemi[0]); hemi.groundColor.setHex(room.hemi[1]); hemi.intensity = room.hemi[2];
  sun.color.setHex(room.sun[0]); sun.intensity = room.sun[1];
  clouds.visible = !!room.clouds; stars.visible = !!room.stars;
}
