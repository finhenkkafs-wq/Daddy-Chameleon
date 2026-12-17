/* 03-rooms.js – HUONEIDEN TEEMAT
   Uusi huone = kopioi yksi alla olevista lohkoista, vaihda id, nimet, siemen ja värit.
   Muuta ei tarvitse koskea: huoneenvalinta ja rakentaminen tekevät loput itse.

   Kentät:
   id        lyhyt tunniste (pelaajat lähettävät sen toisilleen verkossa, älä vaihda myöhemmin)
   icon      emoji huoneen valintanappiin
   name      nimi { en, fi }
   seed      numero, josta huoneen "satunnainen" asettelu syntyy. Sama numero = sama huone
             kaikilla puhelimilla. Vaihda numeroa, jos haluat saman teeman uuden asettelun.
   sky       taivaan värit: top = ylhäällä, mid = horisontissa
   fog       [väri, alkaa, loppuu] eli sumu huoneen reunoilla
   hemi      [taivaan valo, maan valo, voimakkuus]
   sun       [auringon väri, voimakkuus]
   clouds    true = pilviä taivaalla     stars   true = tähtiä taivaalla
   floor     lattia: a ja b ovat kuvion kaksi väriä, kind on kuvio, repeat montako toistoa
   rugs      matot: count = montako, kinds = mitä kuvioita käytetään
   walls     neljän seinän värit [pääväri, raitaväri]
   wallKinds seinien raitakuviot [parilliset seinät, parittomat seinät]
   skirting  jalkalistan väri
   pal       huoneen värit (matot, laatikot, pallot jne.)
   kinds     kuviot, joita esineissä käytetään
   mix       esineiden jakauma [laatikko, tynnyri, kasvi] kertoo rajat 0..1; loput ovat palloja.
             Esim. [0.45, 0.7, 0.85] = 45 % laatikoita, 25 % tynnyreitä, 15 % kasveja, 15 % palloja
   plant     kasvi: shape = 'cone' (kartio), 'ball' (pallo) tai 'tree' (puu),
             pot = ruukun/rungon värit, leaf = lehvästön värit
   furniture montako isoa huonekalua seinien vierelle

   Kuviot (kind): 0 = vaakaraidat, 1 = pisteet, 2 = ruudut, 3 = vinoraidat */

const ROOMS = [
  {
    id: 'playroom', icon: '🧸', name: { en: 'Playroom', fi: 'Leikkihuone' }, seed: 20261202,
    sky: { top: 0x3d9be8, mid: 0xbfe6ff }, fog: [0xbfe6ff, 30, 70],
    hemi: [0xffffff, 0x8a7a60, 0.72], sun: [0xffffff, 0.8], clouds: true, stars: false,
    floor: { a: 0xd8c7a0, b: 0xc4ae82, kind: 2, repeat: 12 },
    rugs: { count: 6, kinds: [0, 1, 2, 3] },
    walls: [[0x3e9bd6, 0xffffff], [0xf4a3c0, 0xe5484d], [0x46c26b, 0xffc53d], [0x8e5bd6, 0x7cc6ff]],
    wallKinds: [3, 0], skirting: 0xfff6e4,
    pal: PAL, kinds: [0, 1, 2, 3], mix: [0.45, 0.7, 0.85],
    plant: { shape: 'cone', pot: [0x8a5a3c, 0xe5484d, 0xffffff], leaf: [0x46c26b, 0x1f6b4a, 0x2f8f4f] },
    furniture: 8
  },
  {
    id: 'kitchen', icon: '🍳', name: { en: 'Kitchen', fi: 'Keittiö' }, seed: 20260301,
    sky: { top: 0x7ec8ff, mid: 0xfff3d6 }, fog: [0xfff3d6, 30, 70],
    hemi: [0xffffff, 0xb89a70, 0.8], sun: [0xfff2dd, 0.8], clouds: true, stars: false,
    floor: { a: 0xf2efe6, b: 0xc23b3b, kind: 2, repeat: 14 },
    rugs: { count: 5, kinds: [0, 2, 1] },
    walls: [[0xfff3d6, 0xffc53d], [0x9fd8c4, 0xffffff], [0xf4a3c0, 0xfff3d6], [0xffc53d, 0xe5484d]],
    wallKinds: [0, 2], skirting: 0xffffff,
    pal: [0xe5484d, 0xff8a1f, 0xffc53d, 0x46c26b, 0xf2efe6, 0x8a5a3c, 0xd8c7a0, 0xf4a3c0, 0x7a8a80, 0xffffff, 0xc23b3b, 0x9fd8c4],
    kinds: [2, 0, 1], mix: [0.5, 0.72, 0.88],
    plant: { shape: 'ball', pot: [0xe5484d, 0xffffff, 0xffc53d], leaf: [0x46c26b, 0x2f8f4f, 0x9bd66b] },
    furniture: 8
  },
  {
    id: 'jungle', icon: '🌴', name: { en: 'Jungle', fi: 'Viidakko' }, seed: 20260717,
    sky: { top: 0x2f9fd8, mid: 0xd8f5c8 }, fog: [0xcdeec0, 26, 64],
    hemi: [0xfff8d0, 0x3b5a2c, 0.75], sun: [0xfff2b0, 0.85], clouds: true, stars: false,
    floor: { a: 0x3f8f4a, b: 0x2f7a3c, kind: 1, repeat: 16 },
    rugs: { count: 6, kinds: [1, 3] },
    walls: [[0x1f6b4a, 0x46c26b], [0x2f8f4f, 0x8a5a3c], [0x1f6b4a, 0xffc53d], [0x164d36, 0x46c26b]],
    wallKinds: [3, 1], skirting: 0x8a5a3c,
    pal: [0x1f6b4a, 0x2f8f4f, 0x46c26b, 0x9bd66b, 0x8a5a3c, 0x5a3a22, 0xffc53d, 0xff8a1f, 0xe5484d, 0xf4a3c0, 0x3e9bd6, 0xd8c7a0],
    kinds: [1, 3, 0], mix: [0.3, 0.45, 0.85],
    plant: { shape: 'tree', pot: [0x8a5a3c, 0x5a3a22], leaf: [0x2f8f4f, 0x1f6b4a, 0x46c26b] },
    furniture: 8
  },
  {
    id: 'space', icon: '🚀', name: { en: 'Space station', fi: 'Avaruusasema' }, seed: 20261217,
    sky: { top: 0x02030a, mid: 0x0b1030 }, fog: [0x0b1030, 24, 60],
    hemi: [0x9fb4ff, 0x202040, 0.6], sun: [0xbfd0ff, 0.75], clouds: false, stars: true,
    floor: { a: 0x4a5568, b: 0x2f3846, kind: 2, repeat: 16 },
    rugs: { count: 5, kinds: [3, 0, 2] },
    walls: [[0x1b2a4a, 0x00e0ff], [0x2b2b45, 0xff3df2], [0x1b2a4a, 0x39ff88], [0x2b2b45, 0xffc53d]],
    wallKinds: [0, 3], skirting: 0x00e0ff,
    pal: [0x1b2a4a, 0x3e5ba9, 0x8e5bd6, 0x00e0ff, 0xff3df2, 0x39ff88, 0xf2f2f2, 0x7a8a80, 0x2b2b2b, 0xffc53d, 0xe5484d, 0x5b6b7a],
    kinds: [0, 3, 2], mix: [0.5, 0.72, 0.84],
    plant: { shape: 'cone', pot: [0x7a8a80, 0x2b2b2b, 0xf2f2f2], leaf: [0x00e0ff, 0xff3df2, 0x39ff88] },
    furniture: 8
  },
  {
    id: 'candy', icon: '🍭', name: { en: 'Candy land', fi: 'Karkkimaa' }, seed: 20261031,
    sky: { top: 0xf7a8d8, mid: 0xfff0f8 }, fog: [0xffe0f0, 28, 66],
    hemi: [0xffffff, 0xd8a0c0, 0.85], sun: [0xfff0f8, 0.7], clouds: true, stars: false,
    floor: { a: 0xfff0f8, b: 0xf4a3c0, kind: 2, repeat: 14 },
    rugs: { count: 7, kinds: [0, 1, 3] },
    walls: [[0xf4a3c0, 0xffffff], [0x7cc6ff, 0xffffff], [0xffc53d, 0xff8a1f], [0x8e5bd6, 0xf4a3c0]],
    wallKinds: [0, 3], skirting: 0xffffff,
    pal: [0xf4a3c0, 0xe5484d, 0xffc53d, 0x7cc6ff, 0x8e5bd6, 0x46c26b, 0xffffff, 0xff8a1f, 0xff6fb5, 0xb6f0d8, 0xfff0a8, 0x8a5a3c],
    kinds: [0, 1, 3], mix: [0.4, 0.62, 0.76],
    plant: { shape: 'ball', pot: [0xffffff, 0xf4a3c0], leaf: [0xe5484d, 0x7cc6ff, 0xffc53d, 0x8e5bd6] },
    furniture: 8
  },
  {
    id: 'winter', icon: '⛄', name: { en: 'Winter land', fi: 'Talvimaa' }, seed: 20261224,
    sky: { top: 0x7fa8d8, mid: 0xeaf3ff }, fog: [0xeaf3ff, 24, 58],
    hemi: [0xeaf4ff, 0x9fb0c8, 0.9], sun: [0xffffff, 0.7], clouds: true, stars: false,
    floor: { a: 0xf4f8ff, b: 0xcfe0f2, kind: 1, repeat: 14 },
    rugs: { count: 5, kinds: [1, 2] },
    walls: [[0xcfe0f2, 0xffffff], [0x9fc2e8, 0xffffff], [0xb8d4ee, 0xe5484d], [0x7cc6ff, 0xffffff]],
    wallKinds: [0, 3], skirting: 0xffffff,
    pal: [0xffffff, 0xf4f8ff, 0xcfe0f2, 0x9fc2e8, 0x3e9bd6, 0x1f6b4a, 0x2f8f4f, 0xe5484d, 0x8a5a3c, 0x2b2b2b, 0xff8a1f, 0x7a8a80],
    kinds: [1, 2, 0], mix: [0.4, 0.55, 0.82],
    plant: { shape: 'tree', pot: [0x8a5a3c, 0x5a3a22], leaf: [0x1f6b4a, 0x164d36, 0x2f8f4f] },
    furniture: 8
  }
];

const DEFAULT_ROOM = 'playroom';
const roomById = id => ROOMS.find(r => r.id === id) || ROOMS[0];
