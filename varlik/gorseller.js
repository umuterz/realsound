/* Real Sound: etkinlik seçicideki üç boyutlu mekân çizimi (SVG) */
const Gorsel = (() => {
  const TAU = Math.PI * 2, rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };


  /* ================= Üç boyutlu mekân: x sağa, y seyirciye, z yukarı (metre) ================= */
  function mekan(kind, need, only) {
    const S = 19, O = [455, 232], P = (x, y, z = 0) => [O[0] + (x * .92 - y * .5) * S, O[1] + (x * .28 + y * .62 - z * .95) * S], items = [];
    const f = a => a.map(p => P(...p).map(v => v.toFixed(1)).join()).join(' ');
    const add = (k, s) => items.push([k, s]);
    const poly = (pts, fill, extra = '') => `<polygon points="${f(pts)}" fill="${fill}" ${extra}/>`;
    const cube = (x, y, z, w, d, h, [t, a, b], e = '') => `<g ${e}>` + poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], t) + poly([[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]], a) + poly([[x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z]], b) + '</g>';
    const dark = ['#56575d', '#2c2d32', '#1b1c1f'], wood = ['#4a4b51', '#2b2c30', '#1d1e21'];
    const line = (a, b, w, c = '#918d84') => { const p = P(...a), q = P(...b); return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`; };
    const truss = (a, b, up) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .7)), at = (t, o) => a.map((v, i) => v + (b[i] - v) * t + (o ? up[i] : 0)); let s = line(a, b, 1.6) + line(at(0, 1), at(1, 1), 1.6, '#b9b4a8'); for (let i = 0; i < n; i++) s += line(at(i / n, i % 2), at((i + 1) / n, !(i % 2)), .8, '#77746d'); return s; };
    const plane = (x, y, z, body) => { const p = P(x, y, z); return `<g transform="matrix(${.92 * S} ${.28 * S} 0 ${.95 * S} ${p[0]} ${p[1]})">${body}</g>`; }; // öne bakan yüzey, birim metre
    const flat = (x, y, z, body) => { const p = P(x, y, z); return `<g transform="matrix(${.92 * S} ${.28 * S} ${-.5 * S} ${.62 * S} ${p[0]} ${p[1]})">${body}</g>`; };
    const led = (x, y, z, w, h, n) => { let b = `<rect x="-.12" y="-.12" width="${w + .24}" height="${h + .24}" fill="#2f3035"/><rect width="${w}" height="${h}" fill="#0b0c0f"/><rect width="${w}" height="${h}" fill="url(#i-led)"/>`; const c = w / n; for (let i = 0; i < n; i++) { const m = Math.round((.3 + .7 * rnd(i + w) * (1 - Math.abs(i / n - .5))) * 9); for (let j = 0; j < m; j++) b += `<rect x="${(i * c + c * .16).toFixed(3)}" y="${(h - (j + 1) * h / 11).toFixed(3)}" width="${(c * .68).toFixed(3)}" height="${(h / 11 * .66).toFixed(3)}" fill="${j > 7 ? '#d06a50' : j > 5 ? '#e2b765' : '#a5bd78'}"/>`; } return plane(x, y, z + h, b); };
    const person = (x, y, z, c, s = 1) => { const p = P(x, y, z); return `<use href="#i-p" x="0" y="0" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${s})" fill="${c}"/>`; };
    const G = (c, s) => `<g class="e ${c}">${s}</g>`;
    const has = k => k in need, big = {Konser: 13, Festival: 15, Açılış: 8, Konferans: 11, Düğün: 9, Sahne: 13}[kind], h = kind === 'Açılış' ? .5 : kind === 'Konferans' ? .7 : 1.2, dep = kind === 'Açılış' ? 4 : 6, L = -big / 2, R = big / 2, roof = kind === 'Festival' ? 8.6 : 7.6, covered = ['Konser', 'Festival', 'Sahne'].includes(kind);
    // zemin
    const fy = only ? 9 : 22; let fl = cube(-13, -2.4, -.7, 26, fy + 2.4, .7, ['url(#i-floor)', '#1b1c20', '#131417']);
    for (let x = -12; x <= 12; x += 2) fl += line([x, -2.4, 0], [x, fy, 0], .5, '#ffffff12'); for (let y = -2; y <= fy; y += 2) fl += line([-13, y, 0], [13, y, 0], .5, '#ffffff12'); add(-200, fl);
    // sahne
    let deck = cube(L, 0, 0, big, dep, h, ['url(#i-deck)', '#2c2d32', '#1b1c1f']); for (let i = 1; i < big / 1.5; i++) deck += line([L + i * 1.5, dep, h], [L + i * 1.5, dep, 0], .7, '#0d0e10'); deck += line([L, dep, h], [R, dep, h], 2.4, '#ecca8a'); deck += line([R, 0, h], [R, dep, h], 1.4, '#a88a55');
    if (h > .6) for (let i = 0; i < 3; i++) deck += cube(R, 1.5, 0, .5 * (3 - i), 1.6, h / 3 * (i + 1) - .1, dark); add(-150, G('Sahne', deck));
    if (covered) {
      const u = [0, 0, -.5], sx = [.5, 0, 0]; add(-160, G('Sahne', truss([L - .6, -.3, 0], [L - .6, -.3, roof], sx) + truss([R + .1, -.3, 0], [R + .1, -.3, roof], sx) + truss([L - .6, -.3, roof], [R + .6, -.3, roof], u)));
      // 6 bacak: arkada, ortada ve önde ikişer
      for (const x of [L - .6, R + .1]) { add(-155, G('Sahne', truss([x, dep / 2, 0], [x, dep / 2, roof], sx))); for (const y of [-.3, dep / 2, dep]) add(y < 0 ? -161 : y < dep ? -156 : -21, G('Sahne', cube(x - .25, y - .35, 0, 1, .7, .12, ['#77787e', '#3a3b40', '#232428']))); }
      add(-16, G('Sahne', truss([L - .6, dep / 2, roof], [R + .6, dep / 2, roof], u)));
      // yuvarlak truss: çatıya asılı, robot ışıklar çevresinde
      { const cy = dep / 2 + .2, cz = roof - 1.25, N = 28, at = (i, r, z) => [Math.cos(i / N * TAU) * r, cy + Math.sin(i / N * TAU) * r * .92, z]; let ring = '';
        for (const i of [3, 11, 17, 25]) ring += line(at(i, 2.5, cz), at(i, 2.5, roof - .3), 1.1, '#77746d');
        for (let i = 0; i < N; i++) ring += line(at(i, 2.7, cz), at(i + 1, 2.7, cz), 1.7, '#b9b4a8') + line(at(i, 2.25, cz), at(i + 1, 2.25, cz), 1.4) + line(at(i, i % 2 ? 2.7 : 2.25, cz), at(i + 1, i % 2 ? 2.25 : 2.7, cz), .8, '#77746d');
        add(-18, G('Sahne', ring));
        if (has('Işık') || only) { let m = ''; for (let i = 0; i < 8; i++) { const p = P(...at(i * 3.5 + 1.7, 2.48, cz - .15)), q = P(...at(i * 3.5 + 1.7, 4.1, h + .6)); m += `<polygon points="${p[0] - 1.5},${p[1] + 6} ${p[0] + 1.5},${p[1] + 6} ${q[0] + 9},${q[1]} ${q[0] - 9},${q[1]}" fill="url(#i-beam-${i % 2 ? 'b' : 'a'})" opacity=".55"/><rect x="${p[0] - 4}" y="${p[1] - 2}" width="8" height="9" rx="3.2" fill="#5e5f65"/><ellipse cx="${p[0]}" cy="${p[1] + 7}" rx="3.2" ry="1.7" fill="#fff6e0"/>`; } add(-14, G('Işık', m)); } }
      add(-20, G('Sahne', truss([L - .6, dep, 0], [L - .6, dep, roof], sx) + truss([R + .1, dep, 0], [R + .1, dep, roof], sx)));
      add(-15, G('Sahne', poly([[L - .9, -.6, roof], [R + .9, -.6, roof], [R + .9, dep + .4, roof + .1], [L - .9, dep + .4, roof + .1]], '#3a3b41', 'opacity=".2"') + truss([L - .6, dep, roof], [R + .6, dep, roof], u) + truss([L - .6, -.3, roof], [L - .6, dep, roof], u) + truss([R + .6, -.3, roof], [R + .6, dep, roof], u)));
    } else if (has('Işık')) { add(-160, G('Işık', truss([L, .1, 0], [L, .1, 5.4], [.4, 0, 0]) + truss([R - .4, .1, 0], [R - .4, .1, 5.4], [.4, 0, 0]) + truss([L, .1, 5.4], [R, .1, 5.4], [0, 0, -.45]))); }
    // ekranlar
    const lw = kind === 'Açılış' ? 5 : big * .66, lh = kind === 'Açılış' ? 2.8 : 3.9;
    if (has('LED ekran')) {
      if (kind !== 'Konferans') add(-120, G('LED', led(-lw / 2, .4, h + .4, lw, lh, 18)));
      if (kind === 'Konferans') for (const x of [L - 1.6, R - 2.6]) add(-120 + x, G('LED', led(x, .3, 1.7, 4.2, 2.7, 10) + line([x + 1, .3, 1.7], [x + 1, .3, 0], 2.5, '#4b4c52') + line([x + 3.2, .3, 1.7], [x + 3.2, .3, 0], 2.5, '#4b4c52')));
      if (kind === 'Festival') for (const x of [L - 4.6, R + 1.6]) add(-110 + x, G('LED', led(x, 1.5, 2, 3, 4.2, 7) + line([x + .5, 1.5, 2], [x + .5, 1.5, 0], 3, '#4b4c52') + line([x + 2.5, 1.5, 2], [x + 2.5, 1.5, 0], 3, '#4b4c52')));
    }
    // sahnedekiler
    const ink = '#0b0c0e', mus = (x, y, extra = '') => add(-60 + y, person(x, y, h, ink, 1.08) + extra);
    const drum = (x, y) => add(-70, cube(x - 1.3, y - .8, h, 2.6, 1.9, .3, dark) + [[-.7, .3, 9], [.7, .3, 9], [0, .6, 12]].map(([a, b, r]) => { const p = P(x + a, y + b, h + .75); return `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#17181b" stroke="#d6b272" stroke-width="1.5"/>`; }).join('') + person(x, y - .4, h + .4, ink) + [[-1.2, 0], [1.2, 0]].map(([a, b]) => { const p = P(x + a, y + b, h + 1.8); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="9" ry="3" fill="#d6b272"/>`; }).join(''));
    const guitar = (x, y) => { const p = P(x, y, h + .85); return `<g transform="translate(${p[0]} ${p[1]}) rotate(-28)"><ellipse rx="6" ry="4.5" fill="#a8573f"/><rect x="4" y="-1" width="17" height="2" fill="#c9a269"/></g>`; };
    if (['Konser', 'Festival', 'Düğün'].includes(kind)) { drum(0, 2.2); mus(-2.7, 3.2, guitar(-2.7, 3.2)); mus(2.8, 3.2, guitar(2.8, 3.2)); mus(0, 4.9, line([.35, 5.1, h], [.35, 5.1, h + 1.5], 1.4, '#b9b4a8')); }
    if (kind === 'Konferans') { mus(-1.6, 3.2); add(-50, cube(-2.2, 3.7, h, 1.2, .6, 1.15, ['#d9c299', '#8a6f43', '#5e4b2e'])); for (let i = 0; i < 3; i++) add(-55 + i, cube(1 + i * 1.3, 2.4, h, .9, .8, .5, ['#77787e', '#45464c', '#303136']) + person(1.45 + i * 1.3, 2.9, h + .25, '#34363b', .85)); }
    // ses
    const array = (x, y, z, n) => { let s = line([x + .7, y + .4, z + .5], [x + .7, y + .4, z], 1.5); for (let i = 0; i < n; i++) s += cube(x, y - i * i * .035, z - (i + 1) * .44, 1.4, .8, .4, ['#6d6e74', '#1a1b1e', '#101113']) + plane(x + .1, y + .8 - i * i * .035, z - i * .44 - .09, '<rect width="1.2" height=".24" fill="#3a3b40"/><rect x=".5" width=".2" height=".24" fill="#d6b272"/>'); return s; };
    const sub = (x, y, z = 0) => cube(x, y, z, 1.2, 1, 1, dark) + plane(x + .6, y + 1, z + .5, '<circle r=".4" fill="#0e0f11" stroke="#5d5e64" stroke-width=".05"/><circle r=".14" fill="#4d4e54"/>');
    if (has('Ses') || only) {
      if (!only) for (const s of [-1, 1]) add(-190, G('Ses cover', poly([[s * (R + 1), dep + .5, 0], [s * (R + 1) + s * 3.4, fy, 0], [s * 1.2, fy, 0]], 'url(#i-cov)')));
      for (const s of [-1, 1]) {
        if (covered) { const x = s < 0 ? L - 2.3 : R + 1; add(-10, G('Ses', truss([x + .5, dep - .6, 0], [x + .5, dep - .6, roof - .2], [.4, 0, 0]) + array(x, dep, roof - .9, kind === 'Festival' ? 9 : 7))); add(-5, G('Ses', sub(x, dep + .3) + sub(s < 0 ? x + 1.3 : x - 1.3, dep + .5))); }
        else { const x = s < 0 ? L - 1.6 : R + .6; add(-5, G('Ses', sub(x, dep - .6) + line([x + .6, dep, 1], [x + .6, dep, 2.2], 2.5) + cube(x + .1, dep - .3, 2, 1, .8, 1.5, dark) + plane(x + .22, dep + .5, 3.35, '<rect width=".76" height="1.2" rx=".08" fill="#0f1012"/><circle cx=".38" cy=".8" r=".3" fill="#3b3c41"/><rect x=".18" y=".12" width=".4" height=".24" fill="#d6b272"/>'))); }
        if (kind === 'Festival') { const x = s * 8.6 - .7; add(13.4, G('Ses', truss([x + .5, 13, 0], [x + .5, 13, 5.6], [.4, 0, 0]) + array(x, 13.2, 5.3, 5))); }
      }
    }
    // ışık
    if (has('Işık') || only) { const n = covered ? 6 : 4, top = covered ? roof : 5.4, y = covered ? dep : .3; let s = '';
      for (let i = 0; i < n; i++) { const x = L + .9 + i * (big - 1.8) / (n - 1), a = P(x, y, top - .7), tx = x * .55 + (i % 2 ? 1.3 : -1.3), ty = kind === 'Düğün' ? 10 : covered ? dep - 1.6 : 2.6, b = P(tx, ty, kind === 'Düğün' ? 0 : h), c = i % 3 === 1 ? 'b' : 'a';
        s += `<polygon points="${a[0] - 2},${a[1]} ${a[0] + 2},${a[1]} ${b[0] + 21},${b[1]} ${b[0] - 21},${b[1]}" fill="url(#i-beam-${c})"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="21" ry="8" fill="${c === 'a' ? '#ffe2ae' : '#a9c4e4'}" opacity=".3"/><rect x="${a[0] - 5}" y="${a[1] - 9}" width="10" height="12" rx="4" fill="#5e5f65"/><ellipse cx="${a[0]}" cy="${a[1] + 2}" rx="4" ry="2" fill="#fff6e0"/><circle cx="${a[0]}" cy="${a[1] + 2}" r="15" fill="url(#i-glow)"/>`; } add(-8, G('Işık', s)); }
    // DJ
    if (has('DJ')) { const [x, y, z] = {Düğün: [6.2, 5.2, 0], Açılış: [-1.1, 1.8, h], Festival: [4, 1.2, h]}[kind], k = z ? -65 : y; add(k, G('DJ', person(x + 1.1, y, z, '#0b0c0e', 1.05) + cube(x, y + .4, z, 2.4, .9, 1, ['#6d6e74', '#26272b', '#17181b']) + plane(x + .1, y + 1.3, z + .92, '<rect width="2.2" height=".08" fill="#ecca8a"/>') + flat(x + .55, y + .85, z + 1.02, '<circle r=".3" fill="#121316" stroke="#d6b272" stroke-width=".07"/><circle cx="1.3" r=".3" fill="#121316" stroke="#d6b272" stroke-width=".07"/>'))); }
    // seyirci
    const tone = q => ['#8b8d95', '#a39c8d', '#6c6f78', '#b3a78f', '#7d7468'][q * 5 | 0];
    if (!only) {
      if (kind === 'Konferans') { for (let r = 0; r < 8; r++) for (let c = 0; c < 16; c++) { if (c === 7 || c === 8) continue; const x = -9.4 + c * 1.24, y = 8.2 + r * 1.6; add(y + x * .02, cube(x - .35, y - .3, .4, .7, .6, .12, ['#6f7077', '#46474d', '#34353a']) + (rnd(r * 17 + c) > .14 ? person(x, y + .05, .15, tone(rnd(c * 7 + r)), .82) : cube(x - .35, y + .25, .5, .7, .08, .7, ['#6f7077', '#46474d', '#34353a']))); } }
      else if (kind === 'Düğün') {
        let d = ''; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -4.2 + i * 1.4, y = 7.4 + j * 1.4; d += poly([[x, y, .06], [x + 1.36, y, .06], [x + 1.36, y + 1.36, .06], [x, y + 1.36, .06]], (i + j) % 2 ? '#e6dccb' : '#c9b896'); } add(-140, d);
        add(9.8, person(-.35, 9.8, 0, '#15161a', 1.1)); add(9.9, person(.35, 9.9, 0, '#fffaf0', 1.05) + (() => { const p = P(.35, 9.9, 0); return `<path d="M${p[0]} ${p[1] - 18}q9 8 12 19q-12 5-24 0q3-11 12-19" fill="#fffaf0"/>`; })());
        for (const [x, y] of [[-9.6, 7.4], [-9.6, 12], [9.8, 10], [-6.6, 15], [-1.9, 15.2], [2.8, 15.2], [7.4, 14.4], [-9.4, 19], [-4.5, 19.2], [.3, 19.4], [5, 19.2], [9.8, 18.6]]) { const st = []; for (let a = 0; a < 7; a++) { const t = a / 7 * TAU, dx = Math.cos(t) * 1.75, dy = Math.sin(t) * 1.6; st.push([dy, person(x + dx, y + dy, .1, tone(rnd(a + x * 3)), .82)]); } let tb = ''; for (let i = 0; i <= 6; i++) tb += flat(x, y, i * .14, `<circle r="1.15" fill="${i === 6 ? '#f4efe4' : '#b9b09d'}"/>`); tb += flat(x, y, .86, '<circle r=".25" fill="#d6b272"/>'); const p = P(x, y, 1.2); tb += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#fff0c9"/><circle cx="${p[0]}" cy="${p[1]}" r="14" fill="url(#i-glow)" opacity=".7"/>`; st.push([.3, tb]); add(y, st.sort((a, b) => a[0] - b[0]).map(q => q[1]).join('')); }
      } else { const few = kind === 'Açılış';
        for (let r = 0; r < (few ? 7 : 11); r++) for (let c = 0; c < 20; c++) { const q = r * 40 + c, x = -11.6 + c * 1.2 + rnd(q) * .7, y = (few ? 7 : 8.6) + r * 1.2 + rnd(q + 9) * .6; if (few && (rnd(q + 3) > .42 || Math.abs(x) > 9)) continue; if (!few && Math.abs(x) < 2.6 && y > 14.2 && y < 18.6) continue; if (kind === 'Festival' && Math.abs(Math.abs(x) - 8.4) < 1.1 && y > 12.4 && y < 14.6) continue; add(y, person(x, y, 0, tone(rnd(q + 5)), .92 + rnd(q + 2) * .14)); }
        if (!few) add(16.2, cube(-2, 15, 0, 4, 2.6, .5, dark) + person(0, 16, .5, '#d8d2c4') + cube(-1.4, 16.4, .5, 2.8, .8, .9, ['#8b8c92', '#3a3b40', '#232428']));
      }
      if (kind === 'Açılış') { let s = cube(-12.4, -2.2, 0, 24.8, 1.4, 6.4, ['#3b3c42', '#26272c', '#1a1b1e']); for (const x of [-11.4, -8.2, 5.4, 8.6]) s += plane(x, -.8, 4.6, '<rect width="2.6" height="3.9" fill="#e6c88f" opacity=".75"/><path d="M1.3 0v3.9M0 1.4h2.6" stroke="#26272c" stroke-width=".12"/>'); s += plane(-12.4, -.8, 6.1, '<rect width="24.8" height=".16" fill="#ecca8a"/>'); add(-195, s); }
    }
    // etiketler
    const tag = (c, t, p, dx, dy) => { const w = t.length * 10.4 + 18, x = p[0] + dx, y = p[1] + dy; return `<g class="e tag ${c}"><path d="M${p[0]} ${p[1]}L${x} ${y}" stroke="#f3f0ea" stroke-width="1.2"/><circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#f3f0ea"/><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="8" fill="#f3f0ea"/><text x="${x}" y="${y + 5.5}" text-anchor="middle">${t}</text></g>`; };
    let tags = '';
    if (!only) {
      tags += tag('Ses', 'Ses', P(L - 1.4, dep + .8, covered ? roof - 2.4 : 3), -62, -34);
      if (has('LED ekran')) tags += kind === 'Konferans' ? tag('LED', 'LED ekran', P(R - .4, .3, 4.2), 44, -44) : tag('LED', 'LED ekran', P(covered ? -lw * .4 : 1, .4, h + (covered ? lh * .75 : lh)), covered ? -46 : 30, covered ? -92 : -58);
      if (has('Işık')) tags += tag('Işık', 'Işık', P(covered ? R - 1 : 0, covered ? dep : .1, covered ? roof - .3 : 5.3), covered ? 62 : -34, covered ? -58 : -46);
      if (has('Sahne')) tags += tag('Sahne', 'Sahne', P(R, dep * .6, h * .6), kind === 'Düğün' ? 96 : 74, kind === 'Düğün' ? -44 : 50);
      if (has('DJ')) tags += tag('DJ', 'DJ', kind === 'Düğün' ? P(8, 6, 1.2) : kind === 'Açılış' ? P(-1, 2.4, 1.6) : P(5.6, 1.8, 2.4), kind === 'Düğün' ? 84 : kind === 'Açılış' ? -30 : 112, kind === 'Düğün' ? 34 : kind === 'Açılış' ? 92 : -28);
    }
    const id = only ? 's' : 'p'; // iki SVG aynı sayfada: kimlikler çakışmasın
    const defs = `<defs><g id="i-p"><path d="M-5.6 0C-6.5-9-6.6-19-4.4-22.5Q0-25.6 4.4-22.5C6.6-19 6.5-9 5.6 0Q0 2.4-5.6 0Z"/><path d="M1.6-24.2Q6.6-24 5.6 0Q3.6 1.3 1 1.2Z" fill="#000" opacity=".28"/><circle cy="-28" r="4.5"/><path d="M-3.6-30.6a4.5 4.5 0 0 1 6-1.2" stroke="#fff" stroke-opacity=".5" fill="none"/></g>
      <linearGradient id="i-floor" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#46474e"/><stop offset="1" stop-color="#26272b"/></linearGradient><linearGradient id="i-deck" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4a4b51"/><stop offset="1" stop-color="#75716a"/></linearGradient>
      <linearGradient id="i-led" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7fa3c7" stop-opacity=".45"/><stop offset=".6" stop-color="#d8ab57" stop-opacity=".25"/><stop offset="1" stop-color="#c4583f" stop-opacity=".3"/></linearGradient><linearGradient id="i-cov" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e2b765" stop-opacity=".42"/><stop offset="1" stop-color="#e2b765" stop-opacity="0"/></linearGradient>
      <linearGradient id="i-beam-a" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe6b8" stop-opacity=".62"/><stop offset="1" stop-color="#ffe6b8" stop-opacity=".05"/></linearGradient><linearGradient id="i-beam-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b4cdea" stop-opacity=".62"/><stop offset="1" stop-color="#b4cdea" stop-opacity=".05"/></linearGradient>
      <radialGradient id="i-glow"><stop stop-color="#ffeac2" stop-opacity=".8"/><stop offset="1" stop-color="#ffeac2" stop-opacity="0"/></radialGradient></defs>`;
    return (defs + items.sort((a, b) => a[0] - b[0]).map(i => i[1]).join('') + tags).replace(/(id="|url\(#|href="#)i-/g, `$1${id}-`);
  }
  return {mekan};
})();
