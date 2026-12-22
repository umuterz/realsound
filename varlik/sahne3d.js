/* Real Sound: etkinlik seçicideki üç boyutlu sahne. Ölçüler metre: x sağa, y yukarı, z seyirciye. three.js (MIT) kullanır. */
import * as T from './three.module.min.js';

const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0), rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const RENK = {
  metal: [0xc3c6cc, .9, .34], celik: [0x5b5d63, .7, .5], koyu: [0x222327, .1, .75], siyah: [0x101114, .1, .8], zemin: [0x3a3b40, .1, .62], kenar: [0xc9b48a, .8, .4],
  izgara: [0x17181b, .4, .6], kabin: [0x3a3733, .1, .65], altin: [0xd8ab57, .6, .4], tas: [0x9b9384, 0, .7], ahsap: [0x7a5c3c, 0, .6], acik: [0xe6dfd0, 0, .8], perde: [0x24252b, 0, .95], cephe: [0x34353b, 0, .9], cam: [0xe2c48c, 0, .5, 0x8a6a36]
};

/* ---------- Ortak parçalar ---------- */
function birlestir(parts) { // [geometri, renk] listesini tek geometriye çevirir
  const p = [], n = [], c = [];
  for (const [g, [r, gr, b]] of parts) { const q = g.toNonIndexed(); p.push(...q.attributes.position.array); n.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) c.push(r, gr, b); }
  const g = new T.BufferGeometry(); for (const [k, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); return g;
}
function insan(kol) {
  const cy = (a, b, h, x, y, z = 0, rz = 0, rx = 0) => new T.CylinderGeometry(a, b, h, 8).rotateX(rx).rotateZ(rz).translate(x, y, z), ten = [.95, .74, .6], ust = [1, 1, 1], alt = [.38, .4, .46];
  const l = [[cy(.085, .065, .86, -.095, .43), alt], [cy(.085, .065, .86, .095, .43), alt], [cy(.19, .15, .56, 0, 1.12).scale(1, 1, .62), ust], [new T.SphereGeometry(.2, 10, 6).scale(1, .42, .62).translate(0, 1.4, 0), ust], [cy(.05, .055, .12, 0, 1.49), ten], [new T.SphereGeometry(.112, 12, 9).scale(.92, 1.14, 1).translate(0, 1.63, 0), ten], [new T.SphereGeometry(.118, 10, 6, 0, 7, 0, 1.5).scale(.94, 1.1, 1.03).translate(0, 1.65, .012), [.2, .17, .15]]];
  if (kol) l.push([cy(.036, .048, .62, -.29, 1.66, -.06, .2), ust], [cy(.036, .048, .62, .29, 1.66, -.06, -.2), ust]); else l.push([cy(.05, .036, .6, -.235, 1.13, 0, -.09), ust], [cy(.05, .036, .6, .235, 1.13, 0, .09), ust]);
  return birlestir(l);
}

export function sahneKur(tuval, etiketler) {
  const R = new T.WebGLRenderer({canvas: tuval, antialias: true, powerPreference: 'low-power'});
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const S = new T.Scene(), K = new T.PerspectiveCamera(30, 1.27, .5, 160), FON = new T.Color(0x191a1e); S.background = FON; S.fog = new T.Fog(FON, 48, 96);

  { // metalin yansıtacağı sade stüdyo ortamı
    const o = new T.Scene(); o.background = new T.Color(0x0c0d10); const pan = (w, h, x, y, z, c, s) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(s), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); o.add(m); };
    pan(14, 5, 0, 9, 3, 0xfff1dc, 5); pan(5, 9, -10, 3, 3, 0xbccbe0, 2.2); pan(5, 9, 10, 2, -2, 0xffdfae, 2); pan(16, 3, 0, 2, 11, 0xffffff, .7);
    const P = new T.PMREMGenerator(R); S.environment = P.fromScene(o, .03).texture; P.dispose();
  }
  S.add(new T.HemisphereLight(0xa9b6ca, 0x1b1c20, .7));
  const ana = new T.DirectionalLight(0xf4efe6, 1.45); ana.position.set(-13, 24, 21); ana.castShadow = true; ana.shadow.mapSize.set(2048, 2048); Object.assign(ana.shadow.camera, {left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 75}); ana.shadow.bias = -.0006; ana.shadow.normalBias = .05; ana.target.position.set(0, 0, 4); S.add(ana, ana.target);
  const spot = (c, x, y, z, tx, ty, tz, a) => { const l = new T.SpotLight(c, 0, 0, a, .8, 0); l.position.set(x, y, z); l.target.position.set(tx, ty, tz); S.add(l, l.target); return l; };
  const onSicak = spot(0xffdca6, 0, 9, 7, 0, 1, -4, .62), arkaSerin = spot(0xa9c4e8, 0, 8, -9.5, 0, 0, 1, .85);
  const yer = new T.Mesh(new T.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({color: 0x1d1e22, roughness: .9})); yer.receiveShadow = true; S.add(yer);

  const G = {kutu: new T.BoxGeometry(1, 1, 1), boru: new T.CylinderGeometry(1, 1, 1, 7, 1, true), disk: new T.CylinderGeometry(1, 1, 1, 28), dur: insan(false), kalk: insan(true), huzme: new T.CylinderGeometry(.1, 1.25, 11, 28, 1, true).translate(0, -5.5, 0), kafa: new T.CylinderGeometry(.12, .165, .42, 16).translate(0, -.12, 0)};
  const parlaTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.12, '#cfcfcf'); g.addColorStop(.3, '#3c3c3c'); g.addColorStop(.6, '#0d0d0d'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();

  /* LED ekran görüntüsü */
  const ekranC = document.createElement('canvas'); ekranC.width = 768; ekranC.height = 384; const ex = ekranC.getContext('2d'), ekranT = new T.CanvasTexture(ekranC); ekranT.colorSpace = T.SRGBColorSpace; ekranT.anisotropy = 4;
  const dikC = document.createElement('canvas'); dikC.width = 384; dikC.height = 512; const dx = dikC.getContext('2d'), dikT = new T.CanvasTexture(dikC); dikT.colorSpace = T.SRGBColorSpace; dikT.anisotropy = 4;
  function ekranCiz(t) {
    const w = 768, h = 384;
    if (tur === 'Konferans') { ex.fillStyle = '#e8e2d5'; ex.fillRect(0, 0, w, h); ex.fillStyle = '#24252a'; ex.font = '800 50px Archivo,Arial,sans-serif'; ex.textAlign = 'left'; ex.fillText('Yıllık değerlendirme', 54, 92); ex.fillStyle = '#8c8678'; for (let i = 0; i < 3; i++) ex.fillRect(54, 150 + i * 46, 250 - i * 46, 14); [.38, .52, .47, .7, .86].forEach((v, i) => { ex.fillStyle = i === 4 ? '#c8973f' : '#6f86a1'; const b = v * 210 * Math.min(1, .75 + .25 * Math.sin(t * .4 + i) ** 2); ex.fillRect(400 + i * 64, 334 - b, 42, b); }); }
    else { const g = ex.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1b2a3d'); g.addColorStop(.55, '#2b2620'); g.addColorStop(1, '#3b2219'); ex.fillStyle = g; ex.fillRect(0, 0, w, h);
      for (let i = 0; i < 32; i++) { const o = 1 - Math.abs(i - 15.5) / 21, m = Math.round((.25 + .75 * Math.abs(Math.sin(t * (1.1 + rnd(i) * 1.5) + i * 1.7))) * o * 11); for (let j = 0; j < m; j++) { ex.fillStyle = j > 8 ? '#b95f48' : j > 6 ? '#d2a452' : '#8ea467'; ex.globalAlpha = .85; ex.fillRect(8 + i * 23.6, h - 20 - j * 17, 17, 11); } } ex.globalAlpha = 1;
      ex.textAlign = 'center'; ex.fillStyle = '#f6f1e6'; ex.font = '800 84px Archivo,Arial,sans-serif'; ex.shadowColor = '#000'; ex.shadowBlur = 24; ex.fillText('REAL SOUND', w / 2, 146); ex.shadowBlur = 0;
      if (tur === 'Festival') { dx.drawImage(ekranC, 200, 200, 138, 184, 0, 0, 384, 512); dx.fillStyle = g; dx.globalAlpha = .55; dx.fillRect(0, 0, 384, 512); dx.globalAlpha = 1; dx.textAlign = 'center'; dx.fillStyle = '#f6f1e6'; dx.font = '800 100px Archivo,Arial,sans-serif'; dx.fillText('REAL', 192, 190); dx.fillText('SOUND', 192, 290); dikT.needsUpdate = true; } }
    ex.strokeStyle = '#0000003a'; ex.lineWidth = 1.5; ex.beginPath(); for (let x = 0; x <= w; x += 96) { ex.moveTo(x, 0); ex.lineTo(x, h); } for (let y = 0; y <= h; y += 96) { ex.moveTo(0, y); ex.lineTo(w, y); } ex.stroke(); ekranT.needsUpdate = true;
  }

  /* ---------- Sahne kurulumu ---------- */
  let kok, mats, kutular, borular, kisiler, robotlar, etiket, tur, kalabalik, vurgu = null, bak = {}, az = 0, el = 0;
  const mat = (k, ad) => mats[k + ad] ||= (() => { const [c, m, r, e] = RENK[ad], x = new T.MeshStandardMaterial({color: c, metalness: m, roughness: r, emissive: e || 0}); x.userData = {k, c: x.color.clone(), e: x.emissive.clone()}; return x; })();
  const D = new T.Object3D();
  const kutu = (k, m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => { D.position.set(x, y, z); D.rotation.set(rx, ry, rz); D.scale.set(w, h, d); D.updateMatrix(); (kutular[k + '|' + m] ||= []).push(D.matrix.clone()); }; // merkezden
  const boru = (k, a, b, r = .035, m = 'metal') => { const d = b.clone().sub(a), u = d.length(); D.position.copy(a).addScaledVector(d, .5); D.quaternion.setFromUnitVectors(UP, d.normalize()); D.scale.set(r, u, r); D.updateMatrix(); (borular[k + '|' + m] ||= []).push(D.matrix.clone()); };
  const disk = (k, m, x, y, z, r, h, rx = 0) => { const q = new T.Mesh(G.disk, mat(k, m)); q.position.set(x, y, z); q.scale.set(r, h, r); q.rotation.x = rx; q.castShadow = q.receiveShadow = true; kok.add(q); };
  const kisi = (k, x, y, z, renk, o = {}) => kisiler.push([k, x, y, z, renk, o]);

  function truss(k, a, b, s = .4) { // dört borulu kare truss
    const d = b.clone().sub(a), L = d.length(); d.normalize(); const u = Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), v = d.clone().cross(u).normalize(), n = Math.max(1, Math.round(L / .5));
    const at = (t, i, j) => a.clone().addScaledVector(d, t * L).addScaledVector(u, i * s / 2).addScaledVector(v, j * s / 2), kose = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [i, j] of kose) boru(k, at(0, i, j), at(1, i, j), .034);
    for (let f = 0; f < 4; f++) { const p = kose[f], q = kose[(f + 1) % 4]; for (let i = 0; i < n; i++) { const c = (i + f) % 2; boru(k, at(i / n, ...(c ? p : q)), at((i + 1) / n, ...(c ? q : p)), .016); } for (const t of [0, 1]) boru(k, at(t, ...p), at(t, ...q), .022); }
  }
  const bacak = (x, z, h) => { truss('Sahne', V(x, .1, z), V(x, h - .24, z)); kutu('Sahne', 'metal', x, h, z, .5, .5, .5); kutu('Sahne', 'celik', x, .05, z, 1, .08, 1); for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) boru('Sahne', V(x + i * .2, .95, z + j * .2), V(x + i * .75, .06, z + j * .75), .025, 'celik'); };
  const kiris = (a, b) => { const d = b.clone().sub(a).normalize().multiplyScalar(.25); truss('Sahne', a.clone().add(d), b.clone().sub(d)); };

  function platform(w, d, h, z1, merdiven = true) { // düz platform; ön kenarı z1
    const zc = z1 - d / 2; kutu('Sahne', 'siyah', 0, (h - .14) / 2, zc, w - .16, h - .14, d - .16); kutu('Sahne', 'zemin', 0, h - .06, zc, w, .12, d);
    for (const [x, z, a, b] of [[0, z1, w + .06, .05], [0, z1 - d, w + .06, .05], [-w / 2, zc, .05, d], [w / 2, zc, .05, d]]) kutu('Sahne', 'metal', x, h - .07, z, a, .13, b);
    for (let x = -w / 2 + 2; x < w / 2 - .1; x += 2) kutu('Sahne', 'siyah', x, h + .002, zc, .02, .006, d - .06); for (let z = z1 - 1; z > z1 - d + .1; z--) kutu('Sahne', 'siyah', 0, h + .002, z, w - .06, .006, .02);
    if (merdiven) { const n = Math.max(2, Math.round(h / .22)); for (let i = 0; i < n; i++) kutu('Sahne', 'celik', w / 2 + .18 + i * .28, (h - (i + 1) * h / (n + 1)) / 1, z1 - 1.3, .3, .06, 1.1); for (const z of [z1 - .76, z1 - 1.84]) boru('Sahne', V(w / 2, h - .15, z), V(w / 2 + .3 + n * .28, .05, z), .04, 'celik'); }
  }
  /* 6 bacaklı truss: önde yan yana 4 bacak (yan açıklık, orta açıklık, yan açıklık), arkada 2 bacak */
  function altiBacak(orta, yan, h, z0, derin) {
    const m = orta / 2, u = m + yan; for (const x of [-u, -m, m, u]) bacak(x, z0, h); for (const x of [-m, m]) bacak(x, z0 - derin, h);
    kiris(V(-u, h, z0), V(-m, h, z0)); kiris(V(-m, h, z0), V(m, h, z0)); kiris(V(m, h, z0), V(u, h, z0)); kiris(V(-m, h, z0 - derin), V(m, h, z0 - derin)); for (const x of [-m, m]) kiris(V(x, h, z0), V(x, h, z0 - derin));
  }
  const siraBacak = (orta, yan, h, z0) => { const m = orta / 2, u = m + yan; for (const x of [-u, -m, m, u]) bacak(x, z0, h); kiris(V(-u, h, z0), V(-m, h, z0)); kiris(V(-m, h, z0), V(m, h, z0)); kiris(V(m, h, z0), V(u, h, z0)); };

  /* Trusstan aşağı sarkan hoparlör dizisi */
  function dizi(x, ust, z, n, w = 1.3, ic = 0) {
    const h = w * .27, d = w * .56; boru('Ses', V(x, ust, z), V(x, ust - .5, z), .016, 'celik'); kutu('Ses', 'altin', x, ust - .34, z, .2, .3, .2); boru('Ses', V(x, ust - .5, z), V(x - w * .3, ust - .74, z), .012, 'celik'); boru('Ses', V(x, ust - .5, z), V(x + w * .3, ust - .74, z), .012, 'celik');
    kutu('Ses', 'celik', x, ust - .78, z, w * .95, .08, d * 1.15);
    const g = new T.Object3D(); g.position.set(x, ust - .84, z); g.rotation.order = 'YXZ'; g.rotation.y = ic; const e = new T.Euler(0, ic, 0, 'YXZ'); let p = V(x, ust - .84, z);
    for (let i = 0; i < n; i++) { const a = .02 + (i / n) ** 2.2 * .42; e.set(a, ic, 0, 'YXZ'); const q = new T.Quaternion().setFromEuler(e), y = V(0, -1, 0).applyQuaternion(q), on = V(0, 0, 1).applyQuaternion(q), sag = V(1, 0, 0).applyQuaternion(q), c = p.clone().addScaledVector(y, h / 2);
      const koy = (m, o, bw, bh, bd) => { D.position.copy(o); D.quaternion.copy(q); D.scale.set(bw, bh, bd); D.updateMatrix(); (kutular['Ses|' + m] ||= []).push(D.matrix.clone()); };
      koy('kabin', c, w, h * .93, d); koy('izgara', c.clone().addScaledVector(on, d / 2 + .012), w * .93, h * .8, .03); koy('celik', c.clone().addScaledVector(on, d / 2 + .03), w * .16, h * .78, .02); for (const s of [-1, 1]) koy('celik', c.clone().addScaledVector(sag, s * (w / 2 + .012)), .025, h * .98, d * .28);
      p.addScaledVector(y, h); }
  }
  const bas = (x, z, y = 0) => { kutu('Ses', 'kabin', x, y + .29, z, 1.2, .56, .9); kutu('Ses', 'izgara', x, y + .29, z + .455, 1.12, .48, .03); };

  /* Asılı robot ışık */
  const huzmeMat = (renk, guc) => new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {c: {value: new T.Color(renk)}, g: {value: guc}}, vertexShader: 'varying float u;varying vec3 n,v;void main(){u=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float g;varying float u;varying vec3 n,v;void main(){float k=pow(abs(dot(n,v)),2.2);gl_FragColor=vec4(c*k*g*pow(u,1.7),1.);}'});
  function robot(x, y, z, egim, yon, renk, i, guc = .5) {
    const g = new T.Group(), kafa = new T.Group(); g.position.set(x, y, z); const ek = (o, m, px, py, pz, w, h, d, hedef) => { const q = new T.Mesh(o, mat('Işık', m)); q.position.set(px, py, pz); q.scale.set(w, h, d); q.castShadow = true; hedef.add(q); };
    ek(G.kutu, 'koyu', 0, -.09, 0, .36, .16, .3, g); const cat = new T.Group(); cat.position.y = -.18; g.add(cat); for (const s of [-1, 1]) ek(G.kutu, 'koyu', s * .19, -.17, 0, .05, .36, .13, cat); kafa.position.y = -.28; cat.add(kafa); ek(G.kafa, 'koyu', 0, 0, 0, 1, 1, 1, kafa);
    const h = new T.Mesh(G.huzme, huzmeMat(renk, guc)); h.position.y = -.32; h.renderOrder = 3; kafa.add(h);
    const p = new T.Sprite(new T.SpriteMaterial({map: parlaTex, color: renk, blending: T.AdditiveBlending, transparent: true, depthWrite: false})); p.scale.setScalar(1.25); p.position.y = -.36; kafa.add(p); kok.add(g);
    robotlar.push({cat, kafa, h, p, egim, yon, i, guc});
  }
  const SICAK = 0xffd9a0, SERIN = 0xa8c6ee;
  const isikDizisi = (n, w, y, z, egim, guc, kay = 0) => { for (let i = 0; i < n; i++) { const x = -w / 2 + i * w / (n - 1); robot(x, y, z, egim, -x * .05, (i + kay) % 3 === 1 ? SERIN : SICAK, i + kay * 7, guc); } };

  const ekran = (x, y, z, w, h, ayak) => { const m = mats['LED' + x] = new T.MeshBasicMaterial({map: w > h ? ekranT : dikT}); m.userData = {k: 'LED', c: new T.Color(1.25, 1.25, 1.25), e: new T.Color(0)}; const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y + h / 2, z + .09); kok.add(q); kutu('LED', 'siyah', x, y + h / 2, z, w + .12, h + .12, .16); if (ayak) for (const s of [-1, 1]) { boru('LED', V(x + s * w * .35, 0, z - .1), V(x + s * w * .35, y + h, z - .1), .05, 'celik'); boru('LED', V(x + s * w * .35, 0, z - 1.4), V(x + s * w * .35, y + h * .5, z - .1), .035, 'celik'); } };
  const TON = [0x5d606b, 0x6f675a, 0x3f4450, 0x7d7362, 0x51473f, 0x343b49, 0x5e4840, 0x8b867b];
  const ton = q => TON[Math.floor(rnd(q) * TON.length)];

  function grup(h, z) { // davul, iki gitar, solist
    kutu('', 'koyu', 0, h + .15, z - 2.1, 3, .3, 2.4); const t = h + .3; for (const [x, dz, r, d, y] of [[0, .55, .3, .42, .32], [-.75, .1, .22, .34, .42], [.75, .1, .22, .34, .42], [-.32, .35, .15, .2, .78], [.32, .35, .15, .2, .78]]) disk('', r === .3 ? 'altin' : 'ahsap', x, t + y, z - 2.1 + dz, r, d, r === .3 ? Math.PI / 2 : .25);
    for (const [x, y] of [[-1.05, 1.15], [1.05, 1.2], [-.75, .95]]) { disk('', 'altin', x, t + y, z - 2, .27, .015, .15); boru('', V(x, t, z - 2), V(x, t + y, z - 2), .013, 'celik'); } kisi('', 0, t - .32, z - 2.65, 0x31333a);
    for (const s of [-1, 1]) { kisi('', s * 2.9, h, z - .6, s < 0 ? 0x4a4d57 : 0x6a4c40); kutu('', 'ahsap', s * 2.9 - .06, h + 1.02, z - .4, .42, .3, .07, 0, 0, .35); kutu('', 'koyu', s * 2.9 + .38, h + 1.2, z - .4, .72, .05, .04, 0, 0, .35); kutu('', 'koyu', s * 3.6, h + .45, z - 2.4, .9, .9, .5); }
    kisi('', 0, h, z + .5, 0xcfc6b4); boru('', V(0, h, z + .85), V(0, h + 1.45, z + .85), .014, 'celik'); kutu('', 'siyah', 0, h + 1.48, z + .8, .05, .06, .14); for (const x of [-1.6, 1.6]) kutu('Ses', 'koyu', x, h + .17, z + 1.35, .7, .32, .45, -.5);
  }
  const djMasa = (x, y, z) => { kutu('DJ', 'koyu', x, y + .5, z, 2.2, 1, .8); kutu('DJ', 'altin', x, y + .95, z + .41, 2.1, .03, .02); kutu('DJ', 'celik', x, y + 1.04, z, .42, .08, .5); for (const s of [-1, 1]) { kutu('DJ', 'siyah', x + s * .55, y + 1.04, z, .5, .08, .55); disk('DJ', 'metal', x + s * .55, y + 1.09, z + .05, .17, .03); } kisi('DJ', x, y, z - .75, 0x3a3d47); };
  const direkHoparlor = (x, z) => { bas(x, z); boru('Ses', V(x, .56, z), V(x, 1.75, z), .025, 'celik'); kutu('Ses', 'kabin', x, 2.15, z, .5, .85, .45); kutu('Ses', 'izgara', x, 2.15, z + .235, .45, .78, .02); };
  const seyirci = (z0, sira, w, bosluk, oran = 1) => { for (let r = 0; r < sira; r++) for (let c = 0, n = Math.round(w / .95); c < n; c++) { const q = r * 61 + c, x = -w / 2 + c * .95 + rnd(q) * .6, z = z0 + r * 1.15 + rnd(q + 9) * .6; if (rnd(q + 3) > oran || bosluk(x, z)) continue; kisi('', x, 0, z, ton(q + 5), {o: .93 + rnd(q + 2) * .13, kol: oran === 1 && rnd(q + 7) > .78, zip: 1}); } };
  const reji = z => { kutu('', 'koyu', 0, .15, z, 3.6, .3, 2.4); kutu('', 'celik', 0, .85, z - .5, 2.6, .12, .8, .16); kutu('', 'koyu', 0, .55, z - .5, 2.4, .5, .6); kisi('', -.5, .3, z + .35, 0xc9c0ae); kisi('', .6, .3, z + .4, 0x59606e); };

  const KUR = {
    Sahne() { platform(11.2, 7.6, 1.2, .5); altiBacak(12, 6, 7.4, 0, 7.4); isiklar(7.4); bak = {p: [13.5, 5, 27.5], h: [.75, 3.45, -1.6], f: 21.5}; },
    Konser() { platform(11.2, 7.6, 1.2, .5); altiBacak(12, 6, 7.4, 0, 7.4); isiklar(7.4); ekran(0, 1.75, -6.7, 9.2, 4.6); grup(1.2, -2.2); for (const s of [-1, 1]) { dizi(s * 9, 7.2, 0, 10, 1.35, -s * .1); for (const x of [-1.25, 0, 1.25]) for (const y of [0, .58]) bas(s * 9 + x, 1.2, y); }
      seyirci(4.4, 10, 24, (x, z) => Math.abs(x) < 2.6 && z > 10.6 && z < 14.6); reji(12.6); bak = {p: [14, 9.6, 31], h: [.3, 2.7, .6], f: 36.5};
      etiket = [['Ses', 'Ses', -9, 6.6, 0], ['Işık', 'Işık', 1.5, 7.7, 0], ['LED', 'LED ekran', -2.6, 4.9, -6.6], ['Sahne', '6 bacaklı truss', 12, 7.7, 0]]; },
    Festival() { platform(11.2, 8.6, 1.5, .5); altiBacak(12, 6, 8.6, 0, 8.4); isiklar(8.6, 1); ekran(0, 2.1, -7.6, 9.6, 5.2); for (const s of [-1, 1]) { ekran(s * 14.7, 2.2, -.6, 3.6, 4.8, 1); dizi(s * 9, 8.4, 0, 13, 1.35, -s * .1); for (const x of [-1.8, -.6, .6, 1.8]) for (const y of [0, .58]) bas(s * 9 + x, 1.2, y);
        truss('Ses', V(s * 12.5, .1, 15), V(s * 12.5, 6.3, 15)); kutu('Ses', 'celik', s * 12.5, .06, 15, 1.6, .1, 1.6); kutu('Ses', 'metal', s * 12.5, 6.4, 15.35, .3, .2, 1.3); dizi(s * 12.5, 6.3, 15.8, 6, 1.05); }
      grup(1.5, -3); djMasa(4, 1.5, -1.2); seyirci(4.6, 13, 30, (x, z) => (Math.abs(x) < 2.6 && z > 14.4 && z < 18.6) || (Math.abs(Math.abs(x) - 12.5) < 1.3 && z > 13.4 && z < 17)); reji(16.6); bak = {p: [11.5, 13, 40], h: [0, 2.6, 1.6], f: 41};
      etiket = [['Ses', 'Ses', 9, 7.7, 0], ['Işık', 'Işık', 3.6, 9.1, 0], ['LED', 'LED ekran', -14.7, 4.4, -.6], ['Sahne', '6 bacaklı truss', -6, 8.9, 0], ['DJ', 'DJ', 4, 3.5, -1.4]]; },
    Açılış() { kutu('', 'cephe', 0, 3.4, -5.6, 26, 6.8, 2); kutu('', 'altin', 0, 5, -4.55, 26, .12, .06); for (const x of [-10.4, -7.2, 7.2, 10.4]) { kutu('', 'cam', x, 2.35, -4.58, 2.7, 4.1, .06); kutu('', 'siyah', x, 2.35, -4.54, .07, 4.1, .04); kutu('', 'siyah', x, 3.3, -4.54, 2.7, .07, .04); }
      platform(8, 3.6, .45, 0, false); kutu('Sahne', 'metal', 0, .12, .25, 2.4, .24, .5); ekran(0, 1, -3.2, 5.6, 2.8); djMasa(2.3, .45, -1.3); kisi('', -1.3, .45, -.7, 0xcfc6b4); boru('', V(-1.3, .45, -.4), V(-1.3, 1.9, -.4), .014, 'celik'); for (const s of [-1, 1]) direkHoparlor(s * 5.4, .1);
      for (const x of [-2.4, 2.4]) { boru('', V(x, 0, 1.6), V(x, 1, 1.6), .035, 'altin'); disk('', 'altin', x, .02, 1.6, .2, .04); } boru('', V(-2.4, .92, 1.6), V(0, .74, 1.6), .035, 'altin'); boru('', V(0, .74, 1.6), V(2.4, .92, 1.6), .035, 'altin');
      seyirci(3.6, 7, 17, () => false, .42); bak = {p: [10, 6.6, 23], h: [0, 1.9, -.4], f: 36}; etiket = [['Ses', 'Ses', -5.4, 2.75, .1], ['LED', 'LED ekran', -.8, 4, -3.1], ['Sahne', 'Sahne', -3.4, .55, -.1], ['DJ', 'DJ', 2.6, 2.4, -1.8]]; },
    Konferans() { platform(13, 4.8, .6, 0, false); kutu('Sahne', 'metal', 0, .15, .28, 2.4, .3, .55); for (let i = 0; i < 34; i++) kutu('', 'perde', -9.9 + i * .6, 3.1, -5.4 + (i % 2) * .12, .62, 6.2, .22); siraBacak(14.4, 3, 6, .1); for (let i = 0; i < 6; i++) robot(-5 + i * 2, 5.78, .1, .62, 0, SICAK, 0, .24); for (const s of [-1, 1]) { ekran(s * 4, 1.7, -4.6, 5, 2.8); dizi(s * 8.7, 5.8, .1, 6, .95, -s * .15); }
      kutu('', 'ahsap', -4.4, 1.15, -1.2, .9, 1.1, .5); kutu('', 'altin', -4.4, 1.72, -1.2, 1, .05, .6); kisi('', -4.4, .6, -1.75, 0x3d4350); for (let i = 0; i < 3; i++) { const x = .6 + i * 1.7; kutu('', 'celik', x, .95, -2, .9, .3, .8); kutu('', 'celik', x, 1.35, -2.38, .9, .8, .14); kisi('', x, .32, -2, [0x8a7a66, 0x525c6c, 0xa79c88][i]); }
      for (let r = 0; r < 10; r++) for (let c = 0; c < 20; c++) { if (c === 9 || c === 10) continue; const x = -9.5 + c, z = 4.6 + r * 1.45, q = r * 31 + c; kutu('', 'koyu', x, .45, z, .5, .06, .48); kutu('', 'koyu', x, .74, z + .25, .5, .52, .05); boru('', V(x, 0, z), V(x, .45, z), .03, 'celik'); if (rnd(q) > .16) kisi('', x, -.4, z - .02, ton(q + 5)); }
      bak = {p: [12, 9.6, 31], h: [0, 2, 1], f: 33}; etiket = [['Ses', 'Ses', -8.7, 5.2, .1], ['Işık', 'Işık', 1.2, 6.4, .1], ['LED', 'LED ekran', 5, 4.5, -4.5], ['Sahne', 'Sahne', 6.3, .7, -.3]]; },
    Düğün() { platform(10, 5.4, .8, 0); siraBacak(11.4, 3.4, 6.2, .1); isikDizisi(8, 9.6, 5.98, .1, -.62, .34); for (const s of [-1, 1]) { dizi(s * 7.4, 6, .1, 7, 1, -s * .12); for (const x of [-.65, .65]) bas(s * 7.4 + x, .9); } grup(.8, -1.7); djMasa(8.2, 0, 4.6);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) kutu('', (i + j) % 2 ? 'acik' : 'tas', -4.9 + i * 1.4, .03, 3.4 + j * 1.4, 1.39, .06, 1.39); kisi('', -.3, .06, 6.2, 0x17181c); kisi('', .3, .06, 6.25, 0xf4eee2, {gelin: 1});
      for (const [x, z] of [[-9.6, 4.6], [-9.4, 9], [-9.8, 13.6], [9.8, 9.2], [9.4, 13.8], [-5.2, 12.8], [0, 13.2], [5, 12.8], [-6.6, 17.6], [-1.9, 17.8], [2.9, 17.6], [7.4, 18]]) { disk('', 'acik', x, .38, z, 1.02, .74); disk('', 'altin', x, .8, z, .16, .1); for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2 + x, X = x + Math.cos(t) * 1.55, Z = z + Math.sin(t) * 1.55; kutu('', 'acik', X, .45, Z, .42, .05, .42, 0, -t); kutu('', 'acik', X + Math.cos(t) * .22, .72, Z + Math.sin(t) * .22, .05, .56, .42, 0, -t); if (rnd(a * 3 + x * 7 + z) > .14) kisi('', X, -.4, Z, ton(a + x * 3 + z)); } }
      bak = {p: [14, 11.5, 34], h: [0, 1.7, 3.8], f: 35}; etiket = [['Ses', 'Ses', -7.4, 5.4, .1], ['Işık', 'Işık', 2.1, 6.6, .1], ['Sahne', 'Sahne', 4.6, .9, -.2], ['DJ', 'DJ', 8.2, 1.95, 4]]; }
  };
  function isiklar(h, cok) { isikDizisi(cok ? 10 : 8, 10.6, h - .22, 0, .58, .6); isikDizisi(cok ? 8 : 6, 10, h - .22, -(cok ? 8.4 : 7.4), -.78, .72, 1); for (const s of [-1, 1]) for (const z of [-2.4, -5]) robot(s * 6, h - .22, z, 0, s * .6, SERIN, z, .3); }

  function goster(ad) {
    if (kok) { S.remove(kok); kok.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isPoints || o.geometry?.type === 'PlaneGeometry') o.geometry.dispose(); if (o.material && !o.material.userData.k) o.material.dispose(); }); Object.values(mats).forEach(m => m.dispose()); }
    tur = ad; kok = new T.Group(); mats = {}; kutular = {}; borular = {}; kisiler = []; robotlar = []; etiket = []; kalabalik = []; az = el = 0; KUR[ad]();
    for (const [liste, geo] of [[kutular, G.kutu], [borular, G.boru]]) for (const [a, l] of Object.entries(liste)) { const [k, m] = a.split('|'), q = new T.InstancedMesh(geo, mat(k, m), l.length); l.forEach((x, i) => q.setMatrixAt(i, x)); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; kok.add(q); }
    for (const k of ['', 'DJ']) for (const kol of [false, true]) { const l = kisiler.filter(p => p[0] === k && !!p[5].kol === kol); if (!l.length) continue; const m = mats[k + 'kisi' + kol] = new T.MeshStandardMaterial({vertexColors: true, roughness: .85}); m.userData = {k, c: new T.Color(1, 1, 1), e: new T.Color(0)};
      const q = new T.InstancedMesh(kol ? G.kalk : G.dur, m, l.length); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; l.forEach((p, i) => q.setColorAt(i, new T.Color(p[4]))); kok.add(q); kalabalik.push([q, l]); }
    const gelin = kisiler.find(p => p[5].gelin); if (gelin) { const e = new T.Mesh(new T.CylinderGeometry(.16, .52, 1, 20), mat('', 'acik')); e.position.set(gelin[1], .56, gelin[3]); e.castShadow = true; kok.add(e); }
    S.add(kok); const buyuk = ad === 'Konser' || ad === 'Festival' || ad === 'Sahne'; onSicak.intensity = ad === 'Açılış' ? 1.1 : 1.9; arkaSerin.intensity = buyuk ? 1.5 : 0;
    etiketler.innerHTML = etiket.map(e => `<span data-h="${e[0]}">${e[1]}</span>`).join(''); vurgula(null); kisileriYaz(0); R.shadowMap.needsUpdate = true; kare(son);
  }
  function kisileriYaz(t) { for (const [q, l] of kalabalik) { l.forEach(([, x, y, z, , o], i) => { D.position.set(x, y + (o.zip ? Math.abs(Math.sin(t * 2.1 + rnd(i) * 1.4)) * .05 : 0), z); D.rotation.set(0, (rnd(i + x) - .5) * .5, 0); D.scale.setScalar(o.o || 1); D.updateMatrix(); q.setMatrixAt(i, D.matrix); }); q.instanceMatrix.needsUpdate = true; } }
  function vurgula(h) { vurgu = h; for (const m of Object.values(mats)) { const {k, c, e} = m.userData, f = !h || k === h ? 1 : .2; m.color.copy(c).multiplyScalar(f); m.envMapIntensity = f; if (m.emissive) { m.emissive.copy(e).multiplyScalar(f); if (h && k === h) m.emissive.lerp(new T.Color(0x9a7230), .3); } } for (const s of etiketler.children) s.classList.toggle('sonuk', !!h && s.dataset.h !== h); kare(son); }

  /* ---------- Çizim ---------- */
  let son = 2.4, onceki = 0, w = 0, h = 0, kareNo = 0, yavas = 0, oran = 2; const p = V(0, 0, 0), sakin = matchMedia('(prefers-reduced-motion:reduce)');
  function boyut() { const a = tuval.clientWidth, b = tuval.clientHeight; if (!a || (a === w && b === h)) return; w = a; h = b; R.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75, oran)); R.setSize(a, b, false); K.aspect = a / b; }
  function kare(t) {
    if (!kok) return; boyut(); son = t; const f = vurgu && vurgu !== 'Işık' ? .22 : 1;
    for (const r of robotlar) { const s = tur === 'Konferans' ? 0 : 1; r.cat.rotation.y = r.yon + s * Math.sin(t * .42 + r.i * .7) * .3; r.kafa.rotation.x = r.egim + s * Math.sin(t * .55 + r.i * .9) * .17; r.h.material.uniforms.g.value = r.guc * f * (vurgu === 'Işık' ? 1.5 : 1); r.p.material.opacity = f; }
    if (kareNo++ % 3 === 0) ekranCiz(t); if (kareNo % 2) kisileriYaz(t);
    const o = V(...bak.h), d = V(...bak.p).sub(o), a = Math.atan2(d.x, d.z) + az + Math.sin(t * .16) * .07, e = Math.asin(d.y / d.length()) + el, u = d.length(); K.fov = bak.f; K.position.set(o.x + Math.sin(a) * Math.cos(e) * u, o.y + Math.sin(e) * u, o.z + Math.cos(a) * Math.cos(e) * u); K.lookAt(o); K.updateProjectionMatrix(); K.updateMatrixWorld(); R.render(S, K);
    etiket.forEach((q, i) => { p.set(q[2], q[3], q[4]).project(K); const s = etiketler.children[i], yar = s.offsetWidth / 2 + 6; s.style.transform = `translate(${Math.max(yar, Math.min(w - yar, (p.x + 1) / 2 * w)).toFixed(1)}px,${((1 - p.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`; });
  }
  let gorunur = false, calisiyor = false; const dongu = z => { if (!gorunur || document.hidden || sakin.matches) { calisiyor = false; return; } const dt = Math.min(.05, (z - onceki) / 1000 || 0); onceki = z; if (dt > .034 && ++yavas > 45 && oran > 1) { oran = 1; w = 0; } kare(son + dt); // yavaş cihazda çözünürlüğü düşürür
    requestAnimationFrame(dongu); };
  const baslat = () => { if (!calisiyor && gorunur && !sakin.matches) { calisiyor = true; onceki = performance.now(); requestAnimationFrame(dongu); } };
  new IntersectionObserver(l => { gorunur = l[l.length - 1].isIntersecting; if (gorunur) { kare(son); baslat(); } }).observe(tuval); document.addEventListener('visibilitychange', baslat); addEventListener('resize', () => kare(son));
  let tut = null; tuval.onpointerdown = e => { tut = [e.clientX, e.clientY, az, el]; tuval.setPointerCapture(e.pointerId); }; tuval.onpointermove = e => { if (!tut) return; az = Math.max(-1.1, Math.min(.75, tut[2] - (e.clientX - tut[0]) * .005)); if (e.pointerType === 'mouse') el = Math.max(-.2, Math.min(.5, tut[3] + (e.clientY - tut[1]) * .004)); if (!calisiyor) kare(son); }; tuval.onpointerup = tuval.onpointercancel = () => tut = null;
  return {goster, vurgula, resim(ad, g, y, t = 2.4) { goster(ad); tuval.style.cssText = `width:${g / 2}px;height:${y / 2}px`; w = 0; boyut(); R.setPixelRatio(2); R.setSize(g / 2, y / 2, false); K.aspect = g / y; kareNo = 0; kare(t); const u = tuval.toDataURL('image/jpeg', .86); tuval.style.cssText = ''; w = 0; return u; }};
}
