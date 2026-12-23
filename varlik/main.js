{
const $ = s => document.querySelector(s);
const DATA = JSON.parse($('#veri').textContent); // telefon ve iş kartları, index.html içinde
const TAU = Math.PI * 2;

/* ---------- Etkinlik önerileri ---------- */
const events = {
  Konser: ['Ses her sıraya eşit ulaşsın, sahne uzaktan da görünsün.', {Ses: 'İki yanda truss’tan sarkan sistem, önde bas kabinleri', Işık: 'Truss’a asılı robot ışıklar', Sahne: 'Uzay çatı, 6 bacaklı truss, düz platform, sağda podyum merdiven', 'LED ekran': 'Sahne arkasında büyük ekran'}],
  Festival: ['Geniş alan, art arda çıkan ekipler, uzun gün.', {Ses: 'Ana sistem ve arka sıralar için ek hoparlör', Işık: 'Sahne ve alan aydınlatması', Sahne: 'Uzay çatı, 6 bacaklı yüksek truss, düz platform, sağda podyum merdiven', 'LED ekran': 'Arkada büyük, iki yanda truss’a asılı ekran', DJ: 'Grup aralarında müzik'}],
  Açılış: ['Kısa sürede kurulur, girişi kapatmaz, dikkat çeker.', {Ses: 'Anons ve müzik için yer sistemi', Sahne: 'Alçak podyum', 'LED ekran': 'Logo ve tanıtım videosu', DJ: 'Gün boyu müzik'}],
  Konferans: ['Önemli olan konuşmanın net anlaşılması.', {Ses: 'Kürsü ve yaka mikrofonu, salona yayılan hoparlör', Işık: 'Konuşmacıya sabit, yumuşak ışık', Sahne: 'Uzay çatı, podyum ve kürsü', 'LED ekran': 'Sunum için iki yan ekran'}],
  Düğün: ['Pistte güçlü, masalarda sohbet edilebilecek kadar ses.', {Ses: 'Piste yönlenen ana sistem', Işık: 'İlk dans ve pist ışığı', Sahne: 'Uzay çatılı orkestra sahnesi', DJ: 'Orkestra öncesi ve sonrası'}]
};
/* İş kartlarındaki çizimlerin ışığı ve ekranı */
const styles = {
  altin: {tones: [0, 1, 0]}, neon: {tones: [0, 3, 0]}, mavi: {tones: [4, 2, 4]},
  acik: {tones: [0, 1, 0], sky: ['#26334a', '#7d6a6a', '#c08a5a']}
};
const scenes = DATA.isler.map(j => ({lines: j.satirlar, art: styles[j.stil] ? j.stil : 'altin', ...(styles[j.stil] || styles.altin)}));

/* ---------- Etkinlik seçici ---------- */
const seeded = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const names = Object.keys(events);
$('#tabs').innerHTML = names.map(n => `<button type="button" data-n="${n}">${n}</button>`).join('');
const needs = [...document.querySelectorAll('#needs input')];
const dosya = {Konser: 'konser', Festival: 'festival', Açılış: 'acilis', Konferans: 'konferans', Düğün: 'dugun'};
const DOSYA = {Ses: 'ses', Işık: 'isik', Sahne: 'sahne', LED: 'led', DJ: 'dj'};
const ETIKET = {
  Konser: [["Ses", "Ses", 19.2, 36], ["Işık", "Işık", 33.7, 35.3], ["LED", "LED ekran", 60.1, 40.6], ["Sahne", "Uzay çatı", 49.5, 21.8]],
  Festival: [["Ses", "Ses", 24.8, 35.8], ["Işık", "Işık", 58.2, 35.1], ["LED", "LED ekran", 84, 42.3], ["Sahne", "Uzay çatı", 50.1, 21.2], ["DJ", "DJ", 62, 55.4]],
  Açılış: [["Ses", "Ses", 23.6, 45.8], ["LED", "LED ekran", 50.4, 37.7], ["Sahne", "Sahne", 33.1, 60], ["DJ", "DJ", 64.6, 48.5]],
  Konferans: [["Ses", "Ses", 20.2, 35], ["Işık", "Işık", 54.5, 31.5], ["LED", "LED ekran", 74, 39], ["Sahne", "Sahne", 75, 63.2]],
  Düğün: [["Ses", "Ses", 29.2, 30.7], ["Işık", "Işık", 60.8, 27.8], ["Sahne", "Sahne", 45.5, 54], ["DJ", "DJ", 80.8, 60.5]]
}; // ekipman, yazı, soldan %, üstten %
let current;
function pick(n) {
  current = n; lit = null;
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === n));
  $('#mekanresim').src = `varlik/foto/kurulum-${dosya[n]}.jpg?v=5`; $('#etiketler').innerHTML = ETIKET[n].map(e => `<span data-h="${e[0]}" style="left:${e[2]}%;top:${e[3]}%">${e[1]}</span>`).join(''); light(null); videoKur();
  const [t, kit] = events[n];
  $('#kit').innerHTML = `<h3>${n}</h3><p>${t}</p><div class="gear">${Object.entries(kit).map(([a, b]) => `<button type="button" data-h="${a.split(' ')[0]}" aria-pressed="false"><b>${a}</b><span>${b}</span></button>`).join('')}</div><a class="btn" href="#teklif">Bu kurulum için teklif al</a>`;
}
const secili = new Set(); // hizmet kartlarından seçilenler; doluyken formdaki ihtiyaçları kartlar belirler
function fill(n) {
  $('#f-tur').value = n;
  if (events[n] && !secili.size) needs.forEach(i => i.checked = i.value in events[n][1]);
  compose();
}
$('#tabs').onclick = e => { const n = e.target.dataset.n; if (n) pick(n); };
let lit = null; // listede seçilen ekipmanı mekânda öne çıkarır
const video = $('#mekanvideo'), vurgu = $('#mekanvurgu'), hareketsiz = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData;
let mekanda = false; // video yalnızca bölüm ekrandayken yüklenir ve oynar
function light(h) {
  const var_ = h && ETIKET[current].some(e => e[0] === h);
  if (var_) vurgu.src = `varlik/foto/kurulum-${dosya[current]}-${DOSYA[h]}.jpg?v=5`;
  vurgu.classList.toggle('acik', !!var_);
  document.querySelectorAll('#etiketler span').forEach(x => x.classList.toggle('sonuk', !!var_ && x.dataset.h !== h));
}
function videoKur() {
  const yol = `varlik/video/${dosya[current]}${matchMedia('(max-width:640px)').matches ? '-k' : ''}.mp4?v=5`;
  if (hareketsiz || !mekanda) return video.pause();
  if (video.getAttribute('src') !== yol) { video.classList.remove('acik'); video.src = yol; }
  video.play().catch(() => {}); // oynatma engellenirse hazır resim kalır
}
video.onplaying = () => video.classList.add('acik');
new IntersectionObserver(l => { mekanda = l[l.length - 1].isIntersecting; videoKur(); }, {rootMargin: '150px'}).observe($('#mekan'));
$('#kit').onclick = e => {
  if (e.target.closest('a')) { secili.clear(); kartlar(); return fill(current); }
  const b = e.target.closest('[data-h]'); if (!b) return; lit = lit === b.dataset.h ? null : b.dataset.h;
  document.querySelectorAll('#kit [data-h]').forEach(x => x.setAttribute('aria-pressed', x.dataset.h === lit)); light(lit);
};
$('#kit').onpointerover = e => { const b = e.target.closest('[data-h]'); if (b && e.pointerType === 'mouse') light(b.dataset.h); };
$('#kit').onpointerout = e => { if (e.pointerType === 'mouse') light(lit); };

/* ---------- WhatsApp teklif mesajı ---------- */
function compose() {
  const v = id => $('#f-' + id).value.trim(), d = v('tarih');
  const want = needs.filter(i => i.checked).map(i => i.value);
  const t = ['Merhaba' + (v('ad') ? ', ben ' + v('ad') : '') + '. Etkinliğim için teklif almak istiyorum.', 'Etkinlik: ' + v('tur'),
    d && 'Tarih: ' + d.split('-').reverse().join('.'), v('yer') && 'Yer: ' + v('yer'), v('kisi') && 'Kişi sayısı: ' + v('kisi'),
    want.length && 'İhtiyaç: ' + want.join(', '), v('not') && 'Not: ' + v('not')].filter(Boolean).join('\n');
  $('#msg').textContent = t;
  return t;
}
$('#form').oninput = compose;
$('#f-tur').onchange = e => fill(e.target.value);
const ekle = [...document.querySelectorAll('.ekle')], [secB, secS] = $('#secim p').children, bos = [secB.textContent, secS.textContent];
function kartlar() {
  ekle.forEach(b => { const v = secili.has(b.dataset.ihtiyac); b.setAttribute('aria-pressed', v); b.lastChild.textContent = v ? 'Eklendi' : 'Teklife ekle'; });
  const n = secili.size, ad = ekle.map(b => b.dataset.ihtiyac).filter(x => secili.has(x));
  secB.textContent = n ? (n === ekle.length ? 'Eksiksiz kurulum' : n + ' hizmet seçtiniz') : bos[0]; secS.textContent = n ? ad.join(', ') : bos[1];
  $('#hepsi').textContent = n === ekle.length ? 'Temizle' : 'Hepsini seç';
}
const formaYaz = () => { if (secili.size) needs.forEach(i => i.checked = secili.has(i.value)); else fill($('#f-tur').value); compose(); };
$('#strips').onclick = e => { const b = e.target.closest('.ekle'); if (!b) return; const v = b.dataset.ihtiyac; secili.delete(v) || secili.add(v); kartlar(); formaYaz(); };
$('#hepsi').onclick = () => { if (secili.size === ekle.length) secili.clear(); else ekle.forEach(b => secili.add(b.dataset.ihtiyac)); kartlar(); formaYaz(); };
$('#needs').addEventListener('change', e => { if (!secili.size) return; e.target.checked ? secili.add(e.target.value) : secili.delete(e.target.value); kartlar(); });
$('#form').onsubmit = e => { e.preventDefault(); window.open(`https://wa.me/${DATA.tel}?text=${encodeURIComponent(compose())}`, '_blank', 'noopener'); };
{ const d = new Date(); $('#f-tarih').min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
pick('Konser'); fill('Konser');

/* ---------- Konsol: SEL kanalı ekrana alır, CUE tek başına bırakır, ON açar/kapatır ---------- */
const strips = [['Ses', '#93ab66', .78], ['Işık', '#d8ab57', .8], ['LED', '#7fa3c7', .8], ['Sahne', '#c9775c', 1], ['Master', '#e9e5dc', .82]]
  .map(([n, col, iyi]) => ({n, col, iyi, v: 0, on: true})); // müzik başlayana kadar hepsi kapalı; iyi: önerilen seviye
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const goal = {}, lv = {}; // hedef ve o anki seviye
let cue = null, sel = 0;
const dB = v => v <= .005 ? -Infinity : v >= .75 ? (v - .75) * 40 : v >= .5 ? (v - .75) * 40 : v >= .25 ? -10 - (.5 - v) * 80 : -30 - (.25 - v) * 120;
const dBtext = v => { const d = dB(v); return d === -Infinity ? '-∞' : (d > .05 ? '+' : '') + d.toFixed(1); };
function route() {
  const m = strips[4], gain = m.on ? Math.min(1, m.v * 1.22) : 0;
  strips.slice(0, 4).forEach((x, i) => { const open = x.on && (cue === null || cue === i || x.n === 'Sahne'); goal[x.n] = open ? Math.min(1, x.v * 1.22) * (x.n === 'Sahne' ? 1 : gain) : 0; });
}
route(); Object.assign(lv, goal);
const marks = [['+10', 1], ['0', .75], ['10', .5], ['30', .25], ['∞', 0]];
$('#desk').innerHTML = `<div class="lcd"><div><small id="lcd-ch"></small><b id="lcd-n"></b></div><canvas id="rta" aria-hidden="true"></canvas><p id="yon" aria-live="polite"></p><div class="val"><b id="lcd-db"></b><small>dB</small></div><button type="button" id="play" aria-pressed="false" aria-label="Müziği başlat"><i aria-hidden="true"></i><span>Müzik</span></button></div>` +
  strips.map((x, i) => `<div class="ch" style="--c:${x.col}">
    <button type="button" class="key sel" data-k="sel" data-i="${i}" aria-label="${x.n}: ekranda göster">SEL</button>
    <label class="name" for="fd${i}">${x.n}</label>
    <div class="keys"><button type="button" class="key on" data-k="on" data-i="${i}" aria-label="${x.n}: aç veya kapat">ON</button>${i < 4 ? `<button type="button" class="key cue" data-k="cue" data-i="${i}" aria-label="${x.n}: yalnız bunu bırak">CUE</button>` : ''}</div>
    <div class="fader"><span class="scale" aria-hidden="true">${marks.map(([t, p]) => `<em style="--p:${p}">${t}</em>`).join('')}</span><input id="fd${i}" type="range" min="0" max="100" value="${x.v * 100}"><i aria-hidden="true"></i></div>
  </div>`).join('');
const chEls = [...document.querySelectorAll('.ch')], metersEl = chEls.map(e => e.querySelector('i')), rta = $('#rta');
function panel() {
  chEls.forEach((el, i) => {
    const x = strips[i], set = (k, v) => el.querySelector('.' + k)?.setAttribute('aria-pressed', v);
    set('sel', sel === i); set('on', x.on); set('cue', cue === i); el.classList.toggle('off', !x.on);
    el.querySelector('input').setAttribute('aria-valuetext', dBtext(x.v) + ' dB');
  });
  const x = strips[sel]; $('#lcd-ch').textContent = sel < 4 ? 'CH ' + (sel + 1) : 'ST'; $('#lcd-n').textContent = x.n; $('#lcd-db').textContent = x.on ? dBtext(x.v) : 'OFF';
  $('.lcd').style.setProperty('--c', x.col);
}
/* Açılış sırası: müzik başlar, Master kendiliğinden açılır; ziyaretçi Ses, Işık, LED, Sahne potlarını sırayla açar */
let sira = -1, bitti = 0; const desk = $('#desk'), faders = chEls.map(e => e.querySelector('input')), surum = [];
function yonlendir() {
  while (sira >= 0 && sira < 4 && strips[sira].v > .3) sira++;
  const x = strips[sira], kapali = sira < 0;
  desk.classList.toggle('kapali', kapali); faders.forEach(f => f.disabled = kapali); desk.querySelectorAll('.key').forEach(b => b.disabled = kapali);
  chEls.forEach((el, i) => el.classList.toggle('sirada', i === sira && i < 4));
  clearTimeout(bitti); desk.classList.add('rehber');
  $('#yon').innerHTML = kapali ? '<b>Sahne sizde</b>Müziği başlatın' : x && sira < 4 ? `<b>${sira + 1}. ${x.n}</b>Potu yukarı çekin` : '<b>Sahne hazır</b>Şimdi dilediğiniz gibi ayarlayın';
  $('.lcd').style.setProperty('--c', kapali || sira > 3 ? '#d8ab57' : x.col);
  if (sira > 3) bitti = setTimeout(() => { desk.classList.remove('rehber'); panel(); }, 3500);
}
function kaydir(i, v) { // potu yumuşakça yerine götürür
  const n = surum[i] = (surum[i] || 0) + 1, a = strips[i].v, t0 = performance.now(), ms = still ? 1 : 700;
  const adim = t => { if (surum[i] !== n) return; const p = Math.min(1, Math.max(0, (t - t0) / ms)); strips[i].v = a + (v - a) * p * p * (3 - 2 * p); faders[i].value = strips[i].v * 100; changed(); if (p < 1) requestAnimationFrame(adim); };
  requestAnimationFrame(adim);
}
desk.onchange = () => { if (sira >= 0 && sira < 4) yonlendir(); };
desk.addEventListener('click', e => { if (sira < 0 && !e.target.closest('#play')) { desk.classList.remove('dikkat'); void desk.offsetWidth; desk.classList.add('dikkat'); } });
panel(); yonlendir();
const SES = .85;
function changed() {
  route(); panel(); if (desk.classList.contains('rehber') && sira < 0) $('.lcd').style.setProperty('--c', '#d8ab57');
  if (vol) vol.gain.setTargetAtTime(goal.Ses * SES, ac.currentTime, .03);
  if (still) { Object.assign(lv, goal); draw(1.2); }
}
$('#desk').oninput = e => { sel = +e.target.id.slice(2); surum[sel] = (surum[sel] || 0) + 1; desk.classList.remove('rehber'); strips[sel].v = e.target.value / 100; changed(); };
$('#desk').onclick = e => {
  const b = e.target.closest('.key'); if (!b) return; const i = +b.dataset.i;
  if (b.dataset.k === 'sel') sel = i; else if (b.dataset.k === 'on') strips[i].on = !strips[i].on; else cue = cue === i ? null : i;
  changed();
};
$('#desk').ondblclick = e => { if (e.target.type === 'range') { e.target.value = 75; desk.oninput(e); desk.onchange(); } }; // çift tık: 0 dB
function consoleTick(k) {
  const avg = eq.reduce((a, b) => a + b) / N, act = [avg * 1.45 * Math.min(1, lv.Ses * 3), lv.Işık * (.72 + .2 * k), lv.LED * (.5 + .6 * avg), lv.Sahne * .72];
  act.push(Math.max(act[0], act[1], act[2]) * .96);
  metersEl.forEach((m, i) => m.style.setProperty('--m', Math.min(1, act[i]).toFixed(3)));
  const p = Math.min(devicePixelRatio || 1, 2), w = rta.clientWidth, h = rta.clientHeight; if (!w) return;
  if (rta.width !== Math.round(w * p)) { rta.width = Math.round(w * p); rta.height = Math.round(h * p); }
  const g = rta.getContext('2d'); g.setTransform(p, 0, 0, p, 0, 0); g.clearRect(0, 0, w, h);
  g.strokeStyle = '#ffffff14'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 6; i++) { g.moveTo(w * i / 6, 0); g.lineTo(w * i / 6, h); } for (let i = 1; i < 3; i++) { g.moveTo(0, h * i / 3); g.lineTo(w, h * i / 3); } g.stroke();
  const pts = eq.map((v, i) => [w * i / (N - 1), h - 2 - (sel === 0 || sel === 4 ? v : act[sel] * (.55 + .4 * v)) * (h - 6)]);
  g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < N; i++) g.quadraticCurveTo(...pts[i - 1], (pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2); g.lineTo(...pts[N - 1]);
  g.strokeStyle = strips[sel].col; g.lineWidth = 1.6; g.stroke(); g.lineTo(w, h); g.lineTo(0, h); g.globalAlpha = .2; g.fillStyle = strips[sel].col; g.fill(); g.globalAlpha = 1;
}

/* ---------- Müzik: tarayıcıda üretilen kısa döngü, telifsiz ---------- */
let ac, vol, an, bins, timer, sessiz, step = 0, next = 0, startAt = 0, playing = false, noise;
const BEAT = 60 / 118;
function hit(t, kind, f) {
  const g = ac.createGain(); g.connect(vol);
  let o, len = .3;
  if (kind === 'hat' || kind === 'clap') {
    o = ac.createBufferSource(); o.buffer = noise; const fl = ac.createBiquadFilter();
    fl.type = kind === 'hat' ? 'highpass' : 'bandpass'; fl.frequency.value = kind === 'hat' ? 8000 : 1700; o.connect(fl); fl.connect(g);
    len = kind === 'hat' ? .05 : .16; g.gain.setValueAtTime(kind === 'hat' ? .22 : .5, t);
  } else {
    o = ac.createOscillator(); o.connect(g);
    // Telefon hoparlörü 300 Hz altını vermez: davula vuruş sesi, basa üst tonlar, üste melodi eklenir
    if (kind === 'kick') { o.frequency.setValueAtTime(950, t); o.frequency.exponentialRampToValueAtTime(170, t + .018); o.frequency.exponentialRampToValueAtTime(46, t + .13); g.gain.setValueAtTime(.9, t); }
    else {
      const [tip, ses, uzun, parlak] = {bass: ['sawtooth', .34, .22, 1100], pad: ['sawtooth', .085, .42, 2200], lead: ['square', .1, .3, 3200]}[kind], fl = ac.createBiquadFilter();
      o.disconnect(); o.type = tip; o.frequency.value = f; fl.frequency.setValueAtTime(parlak, t); fl.frequency.exponentialRampToValueAtTime(parlak * .35, t + uzun); o.connect(fl); fl.connect(g); len = uzun; g.gain.setValueAtTime(ses, t);
    }
  }
  g.gain.exponentialRampToValueAtTime(.001, t + len); o.start(t); o.stop(t + len + .02);
}
function schedule() {
  if (next < ac.currentTime) next = ac.currentTime + .02; // takılırsa geçmişi yığma
  while (next < ac.currentTime + .25) {
    const s = step % 16, bar = Math.floor(step / 16) % 4, root = [55, 55, 43.65, 49][bar];
    if (s % 4 === 0) hit(next, 'kick');
    if (s % 8 === 4) hit(next, 'clap');
    if (s % 4 === 2) hit(next, 'hat');
    if ([2, 3, 6, 10, 11, 14].includes(s)) hit(next, 'bass', root * (s === 11 ? 2 : 1));
    if ([0, 3, 6, 10].includes(s)) for (const r of [4, 4.8, 6]) hit(next, 'pad', root * r);
    const nota = [8, 0, 0, 9.6, 0, 0, 12, 0, 0, 0, 9.6, 0, 8, 0, 7.2, 0][s]; if (nota) hit(next, 'lead', root * nota);
    next += BEAT / 4; step++;
  }
}
/* iPhone'un sessiz tuşu sayfada üretilen sesi keser: sayfa kendini müzik çalar olarak tanıtır.
   Bunu bilmeyen eski iPhone'larda aynı işi arkada dönen sessiz bir kayıt görür. */
function sesiAc() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  if (!navigator.audioSession && navigator.maxTouchPoints) {
    if (!sessiz) {
      const n = 8000, v = new DataView(new ArrayBuffer(44 + n)), yaz = (i, m) => [...m].forEach((h, j) => v.setUint8(i + j, h.charCodeAt(0)));
      yaz(0, 'RIFF'); v.setUint32(4, 36 + n, true); yaz(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); yaz(36, 'data'); v.setUint32(40, n, true);
      for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
      sessiz = new Audio(URL.createObjectURL(new Blob([v], {type: 'audio/wav'}))); sessiz.loop = true;
    }
    sessiz.play().catch(() => {});
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
$('#play').onclick = e => {
  playing = !playing;
  const d = e.currentTarget; d.setAttribute('aria-label', playing ? 'Müziği durdur' : 'Müziği başlat'); d.lastChild.textContent = playing ? 'Durdur' : 'Müzik';
  d.setAttribute('aria-pressed', playing); desk.classList.remove('dikkat');
  strips.forEach(x => x.on = true); cue = null; sel = 0;
  if (!playing) { clearInterval(timer); ac.suspend(); sessiz?.pause(); strips.forEach((x, i) => kaydir(i, 0)); sira = -1; return yonlendir(); }
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    vol = ac.createGain(); vol.gain.value = goal.Ses * SES; an = ac.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .7; bins = new Uint8Array(128);
    const lim = ac.createDynamicsCompressor(); vol.connect(lim); lim.connect(an); an.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  sesiAc(); // dokunuşun içinde, beklemeden: telefon yalnız böyle izin verir
  step = 0; next = startAt = ac.currentTime + .06; clearInterval(timer); timer = setInterval(schedule, 40);
  strips.slice(0, 4).forEach((x, i) => { surum[i] = (surum[i] || 0) + 1; x.v = 0; faders[i].value = 0; }); kaydir(4, strips[4].iyi);
  sira = 0; yonlendir();
};
/* Sekme gizlenince müzik susar; dönünce ya da arama bitince ilk dokunuşta sürer */
document.addEventListener('visibilitychange', () => { if (!playing) return; if (document.hidden) { ac.suspend(); sessiz?.pause(); } else sesiAc(); });
for (const olay of ['touchend', 'click']) document.addEventListener(olay, () => { if (playing && ac.state !== 'running') sesiAc(); }, {passive: true});

/* ---------- Sahne ---------- */
let c, card = null; const cv = $('#stage'), hero = c = cv.getContext('2d');
const LW = 208, LH = 100, led = document.createElement('canvas'), l = led.getContext('2d'); // LED ekran: çizim birimi 208x100, çözünürlük ekrandaki gerçek boyut
const N = 15, eq = new Array(N).fill(.3);
let W = 0, H = 0, seen = true, scale = 1, quality = 1, drawnAt = 0;
const meter = q => q > .8 ? '#c4583f' : q > .55 ? '#d8ab57' : '#93ab66';
/* Yumuşak kenarlı ışık huzmesi: bir kez üretilir, sonra döndürülerek çizilir */
function beamSprite([r, g, b]) {
  const o = document.createElement('canvas'), w = o.width = 160, h = o.height = 512, q = o.getContext('2d'), im = q.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = y / h, d = (x - w / 2) / (2.5 + v * 58), a = Math.exp(-d * d * 2.6) * (1 - v) ** 1.5 * (.42 + .58 * Math.exp(-v * 7)), i = (y * w + x) * 4;
    im.data[i] = r; im.data[i + 1] = g; im.data[i + 2] = b; im.data[i + 3] = a * 255 + Math.random() - .5;
  }
  q.putImageData(im, 0, 0); return o;
}
function glowSprite(rgb) {
  const o = document.createElement('canvas'); o.width = o.height = 128; const q = o.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [s, a] of [[0, 1], [.12, .62], [.35, .2], [.65, .05], [1, 0]]) g.addColorStop(s, `rgba(${rgb},${a})`);
  q.fillStyle = g; q.fillRect(0, 0, 128, 128); return o;
}
const tones = [[255, 214, 150], [255, 240, 218], [158, 184, 218], [240, 128, 112], [92, 136, 232], [255, 74, 168], [58, 222, 214], [150, 98, 255], [104, 232, 128], [255, 72, 58], [255, 156, 44]], beams = tones.map(beamSprite), glows = tones.map(glowSprite);

/* Işık programı: her tablo 6 saniye sürer, sonra yumuşakça diğerine geçer. Sıra: iki huzme rengi, fon boyası sol/sağ, yer ışığı */
const looks = [[10, 6, 4, 5, 6], [5, 4, 7, 5, 10], [6, 1, 4, 6, 7], [9, 10, 9, 7, 5], [8, 6, 6, 4, 10], [7, 5, 4, 7, 6]];
function look(t) { const q = Math.max(0, t) / 6, i = Math.floor(q), f = Math.max(0, (q - i - .85) / .15); return [looks[i % looks.length], looks[(i + 1) % looks.length], f * f * (3 - 2 * f)]; }

function levels(t) {
  const beat = playing ? Math.max(0, ac.currentTime - startAt) / BEAT : t / BEAT, k = Math.exp(-(beat % 1) * 3.2);
  if (playing) an.getByteFrequencyData(bins);
  for (let i = 0; i < N; i++) {
    const shape = .4 + .6 * Math.exp(-(((i - 7) / 5) ** 2));
    const v = playing ? bins[Math.floor(1 + (i / N) ** 1.8 * 70)] / 255 * 1.05 : lv.Ses * shape * (.55 + .3 * k + .25 * Math.sin(t * 3.1 + i * 1.7) * Math.sin(t * 1.3 + i));
    eq[i] += (Math.min(1, Math.max(.04, v)) - eq[i]) * .22;
  }
  return k * lv.Ses;
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function cardLed() { // iş kartlarında ekrandaki görüntü
  const {lines, art} = card, g = l.createLinearGradient(0, 0, LW, LH), v = {altin: ['#5a4220', '#1d1712'], neon: ['#1b1a10', '#0d0e0b'], mavi: ['#1a2c63', '#3a1f55'], acik: ['#22304a', '#8a5532']}[art];
  g.addColorStop(0, v[0]); g.addColorStop(1, v[1]); l.fillStyle = g; l.fillRect(0, 0, LW, LH);
  if (art === 'neon') { l.strokeStyle = '#c3cf5c'; l.lineWidth = 1.8; l.shadowColor = '#c3cf5c'; l.shadowBlur = 6; for (let i = 0; i < 17; i++) { l.beginPath(); for (let y = 6; y <= 94; y += 2) l.lineTo(8 + i * 12 + Math.sin(y * .09 + i * .5) * 4, y); l.stroke(); } l.shadowBlur = 0; l.fillStyle = 'rgba(12,13,10,.78)'; l.fillRect(0, 30, LW, 40); }
  if (art === 'mavi') { l.globalAlpha = .5; for (let i = 0; i < 26; i++) { const x = seeded(i) * LW, y = seeded(i + 50) * LH, q = l.createRadialGradient(x, y, 0, x, y, 5 + seeded(i + 9) * 13); q.addColorStop(0, '#86a6f0'); q.addColorStop(1, '#86a6f000'); l.fillStyle = q; l.fillRect(0, 0, LW, LH); } l.globalAlpha = 1; }
  if (art === 'acik') { l.fillStyle = '#2a2f3c'; l.beginPath(); l.moveTo(0, 100); for (let x = 0; x <= LW; x += 8) l.lineTo(x, 74 + Math.sin(x * .04) * 6 + Math.sin(x * .11) * 3); l.lineTo(LW, 100); l.fill(); }
  l.fillStyle = '#fff8ea'; l.textAlign = 'center'; let f = lines.length > 1 ? 36 : 44; do l.font = `700 ${--f}px Archivo,Arial`; while (Math.max(...lines.map(x => l.measureText(x).width)) > 186);
  lines.forEach((x, i) => l.fillText(x, 104, 50 + f * .36 + (i - (lines.length - 1) / 2) * f * 1.05));
}
function figure(x, y, h) { // sahnedeki müzisyen silueti
  c.beginPath(); c.ellipse(x, y - h * .92, h * .062, h * .08, 0, 0, TAU);
  c.moveTo(x - h * .13, y - h * .74); c.quadraticCurveTo(x, y - h * .87, x + h * .13, y - h * .74); c.lineTo(x + h * .1, y - h * .44); c.lineTo(x + h * .12, y); c.lineTo(x + h * .035, y); c.lineTo(x, y - h * .4); c.lineTo(x - h * .035, y); c.lineTo(x - h * .12, y); c.lineTo(x - h * .1, y - h * .44); c.closePath(); c.fill();
}
function band(cx, y, h) {
  const gold = '#d2ab66', cym = (x, yy, w) => { c.strokeStyle = '#8d8779'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy); c.lineTo(x, y - h * .1); c.stroke(); c.fillStyle = gold; c.beginPath(); c.ellipse(x, yy, w, w * .2, -.12, 0, TAU); c.fill(); };
  c.fillStyle = '#0b0c0e'; figure(cx + h * .75, y - h * .26, h * .8); // davul
  for (const [dx, dy, r] of [[.75, .24, .2], [.5, .3, .12], [1, .3, .12], [.64, .5, .09], [.86, .5, .09]]) { c.fillStyle = '#1b1b1f'; c.strokeStyle = gold; c.lineWidth = 1.4; c.beginPath(); c.arc(cx + h * dx, y - h * dy, h * r, 0, TAU); c.fill(); c.stroke(); }
  cym(cx + h * .4, y - h * .72, h * .15); cym(cx + h * 1.12, y - h * .74, h * .15);
  for (const [dx, s] of W < 420 ? [[-1.3, 1], [-.68, 1]] : [[-1.35, 1], [-.72, 1], [1.7, -1]]) { const x = cx + h * dx; c.fillStyle = '#0b0c0e'; figure(x, y, h); c.save(); c.translate(x, y - h * .5); c.scale(s, 1); c.rotate(-.42); c.fillStyle = '#a4593e'; c.beginPath(); c.ellipse(-h * .05, 0, h * .12, h * .085, 0, 0, TAU); c.ellipse(h * .07, 0, h * .08, h * .065, 0, 0, TAU); c.fill(); c.fillStyle = gold; c.fillRect(h * .08, -h * .014, h * .4, h * .028); c.restore(); }
  c.fillStyle = '#0b0c0e'; figure(cx, y + h * .06, h * 1.06); c.strokeStyle = '#c9c4b8'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx + h * .24, y + h * .06); c.lineTo(cx + h * .24, y - h * .7); c.lineTo(cx + h * .07, y - h * .84); c.stroke();
}
/* Ekranda akan ışık dalgaları: renkleri sahnenin o anki ışıklarından gelir */
function dalga(g, x, y, w, h, t, renkler, faz = 0) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = h * .0085;
  renkler.forEach(([q, a], b) => {
    const orta = y + h * (.5 + .1 * Math.sin(t * .23 + b * 2.4)), guc = h * (.17 + .13 * eq[4 + b * 3]);
    for (let i = 0; i < 9; i++) {
      const f = i / 8, ic = Math.sin(f * Math.PI); g.strokeStyle = `rgba(${tones[q]},${a * (.1 + .5 * ic * ic)})`; g.beginPath();
      for (let n = 0; n <= 22; n++) { const o = n / 22, X = o * 4.2 + faz; g.lineTo(x + w * o, orta + guc * (Math.sin(X + t * .55 + b * 1.9 + f * .9) + .55 * Math.sin(X * 1.7 - t * .38 + b + f * 1.7)) * (.45 + .55 * f)); }
      g.stroke();
    }
  });
  g.restore();
}
/* Logonun değişmeyen kısmı (kulaklık ve yazı) bir kez çizilir */
const logoT = document.createElement('canvas'), LOGOYAZI = '900 expanded 15px Archivo'; let yaziHazir = false;
function logoCiz() {
  const anahtar = [led.width, led.height, yaziHazir].join();
  if (logoT.a === anahtar) return logoT;
  logoT.a = anahtar; logoT.width = led.width; logoT.height = led.height;
  const q = logoT.getContext('2d'); q.scale(led.width / LW, led.height / LH);
  let g = q.createRadialGradient(104, 48, 10, 104, 48, 92); g.addColorStop(0, 'rgba(8,8,11,.86)'); g.addColorStop(.55, 'rgba(8,8,11,.6)'); g.addColorStop(1, 'rgba(8,8,11,0)'); q.fillStyle = g; q.fillRect(0, 0, LW, LH);
  q.fillStyle = '#fffaf0'; q.shadowColor = 'rgba(255,236,200,.55)'; q.shadowBlur = led.width * .014;
  q.save(); q.translate(104, 8); q.scale(.158, .158); q.translate(-349, -55); // logo dosyasının ölçüleri
  q.beginPath(); q.moveTo(74, 300); q.bezierCurveTo(74, 150, 200, 55, 347, 55); q.bezierCurveTo(494, 55, 620, 150, 620, 300); q.lineTo(594, 300); q.bezierCurveTo(588, 172, 474, 90, 347, 90); q.bezierCurveTo(220, 90, 106, 172, 100, 300); q.closePath(); q.fill();
  q.beginPath(); q.roundRect(57, 274, 88, 169, [84, 8, 8, 84]); q.roundRect(153, 271, 47, 173, 22); q.roundRect(501, 271, 47, 173, 22); q.roundRect(556, 274, 86, 169, [8, 84, 84, 8]); q.fill(); q.restore();
  q.font = LOGOYAZI + ',Arial'; q.textAlign = 'center'; q.fillText('REAL SOUND', 104, 88.5);
  return logoT;
}
function drawLed(w, h, t, renkler) {
  const o = c.getTransform().a, gw = Math.max(1, Math.round(w * o)), gh = Math.max(1, Math.round(h * o));
  if (led.width !== gw || led.height !== gh) { led.width = gw; led.height = gh; }
  l.setTransform(gw / LW, 0, 0, gh / LH, 0, 0);
  if (card) return cardLed();
  const g = l.createLinearGradient(0, 0, LW, LH); g.addColorStop(0, '#15161d'); g.addColorStop(.5, '#0b0b10'); g.addColorStop(1, '#17131b'); l.fillStyle = g; l.fillRect(0, 0, LW, LH);
  dalga(l, 0, 0, LW, LH, t, renkler);
  l.drawImage(logoCiz(), 0, 0, LW, LH);
  // logodaki ekolayzır müzikle oynar
  for (let i = 0; i < 6; i++) { const m = Math.max(1, Math.round(eq[2 + i * 2] * 7)); for (let j = 0; j < m; j++) { l.fillStyle = ['#5fb573', '#5fb573', '#5fb573', '#e0b45c', '#e0b45c', '#e06a55', '#e06a55'][j]; l.beginPath(); l.roundRect(82.7 + i * 7.18, 60.1 - j * 4.65, 6.5, 3.95, 1.2); l.fill(); } }
}
function yanEkran(x, y, w, h, t, renkler, s) { // iki yan ekran: aynı dalga ve ortadan açılan ses çubukları
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#15161d'); g.addColorStop(1, '#0c0b11'); c.fillStyle = g; c.fillRect(x, y, w, h);
  dalga(c, x, y, w, h, t, renkler, s * 2.6);
  const n = 7, a = w * .8 / n, q = c.createLinearGradient(0, y + h * .1, 0, y + h * .9); q.addColorStop(0, '#e0b45c'); q.addColorStop(.5, '#fffaf0'); q.addColorStop(1, '#e0b45c'); c.fillStyle = q; c.beginPath();
  for (let i = 0; i < n; i++) { const b = Math.max(a * .55, h * .76 * eq[Math.abs(i - 3) * 2 + 4] * (1 - Math.abs(i - 3) * .13)); c.roundRect(x + w * .1 + a * (i + .22), y + (h - b) / 2, a * .56, b, a * .28); } c.fill();
}
function screen(x, y, w, h, r, on) {
  c.fillStyle = '#26262a'; rr(c, x - 3, y - 3, w + 6, h + 6, r + 3); c.fill();
  c.save(); rr(c, x, y, w, h, r); c.clip(); c.fillStyle = '#0b0b0d'; c.fillRect(x, y, w, h); c.globalAlpha = lv.LED; on(); c.restore();
}
/* Işıklar toplanarak çizilir; değişmeyen parçalar (iskelet, hoparlörler) hazır resimden basılır */
function isikla(ciz) { c.save(); c.globalCompositeOperation = 'lighter'; ciz(); c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
const kat = {};
function sabit(ad, ciz, dilim) { // dilim: yalnız bu dikey şeritler basılır [x, genişlik]
  if (card) return ciz();
  const k = kat[ad] ||= {t: document.createElement('canvas')}, anahtar = [W, H, scale, lv.Sahne.toFixed(3)].join();
  if (k.a !== anahtar) { k.a = anahtar; k.t.width = cv.width; k.t.height = cv.height; const ana = c; c = k.t.getContext('2d'); c.setTransform(scale, 0, 0, scale, 0, 0); ciz(); c = ana; }
  if (!dilim) return c.drawImage(k.t, 0, 0, cv.width / scale, cv.height / scale);
  for (const [x, w] of dilim) { const a = Math.max(0, Math.floor(x * scale)), b = Math.min(cv.width, Math.ceil((x + w) * scale)); c.drawImage(k.t, a, 0, b - a, cv.height, a / scale, 0, (b - a) / scale, cv.height / scale); }
}
function draw(t) {
  const ease = card ? 0 : 1 - Math.exp(-Math.min(.25, Math.max(0, t - drawnAt)) * 10); if (!card) drawnAt = t; // kare hızından bağımsız geçiş
  for (const n in goal) lv[n] += (goal[n] - lv[n]) * ease;
  const k = card ? .5 : levels(t), mob = !!card || W < 861, L = lv.Işık, V = lv.LED;
  const cx = W / 2, sw = Math.min(W * (mob ? 1 : .84), H * 1.75), deck = H * (mob ? .8 : .55), top0 = card ? H * .05 : mob ? 82 : 88, u = sw / 1200;
  const roof = deck - (deck - top0) * (.34 + .66 * lv.Sahne), room = deck - roof, x0 = cx - sw / 2, x1 = cx + sw / 2;
  const arch = room * .17, d = Math.max(8, 17 * u), ry = p => roof + arch * 4 * (p - .5) ** 2, back = deck - room * .1, bow = 26 * u + 5;
  if (!card) consoleTick(k);
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d0e11'); g.addColorStop(.55, '#191a1e'); g.addColorStop(1, '#101114'); if (card?.sky) { g = c.createLinearGradient(0, 0, 0, deck); card.sky.forEach((q, i) => g.addColorStop(i / 2, q)); } c.fillStyle = g; c.fillRect(0, 0, W, H); if (card?.sky) { c.fillStyle = '#1d1a19'; c.fillRect(0, deck, W, H); }
  const glow = (i, x, y, w, h, a) => { c.globalAlpha = Math.min(1, a); c.drawImage(glows[i], x - w / 2, y - h / 2, w, h); };
  const [la, lb, lf] = look(t), renkli = (j, ciz) => { if (card) return ciz(card.tones[j % 3], 1); if (lf < 1) ciz(la[j], 1 - lf); if (lf > 0) ciz(lb[j], lf); };
  // sahne arkasında yerden yukarı vuran ışıklar
  const yn = mob ? 6 : 10, yer = card ? [] : Array.from({length: yn}, (_, i) => { const o = i / (yn - 1) * 2 - 1; return {x: cx + o * sw * .31, a: o * .2 + Math.sin(t * .5 + i * .8) * .14}; });
  isikla(() => {
  // arka fon ve sis
  glow(0, cx, back - room * .3, sw * 1.35, room * 2, card ? .14 + .34 * L + .06 * k : .1 + .16 * L + .05 * k);
  glow(2, x0 + sw * .1, back - room * .2, sw * .8, room * 1.6, .22 * L); glow(2, x1 - sw * .1, back - room * .2, sw * .8, room * 1.6, .22 * L);
  if (!card) for (const [j, s] of [[2, -1], [3, 1]]) renkli(j, (q, a) => { glow(q, cx + s * sw * .3, back - room * .34, sw * .85, room * 1.7, .5 * L * a); glow(q, cx + s * sw * .22, back, sw * .6, room * .5, .34 * L * a); }); // fon boyası
  for (let i = 0; i < 5; i++) glow(1, cx + Math.sin(t * .07 + i * 2.1) * sw * .5, back - room * (.12 + .1 * i), sw * .55, room * .42, .07 * L);
  if (L > .01) for (const b of yer) renkli(4, (q, a) => { const len = room * 1.25; c.save(); c.translate(b.x, back); c.rotate(Math.PI + b.a); c.globalAlpha = L * a * (.5 + .2 * k); c.drawImage(beams[q], -len * .12, 0, len * .24, len); c.restore(); });
  });
  // sahne zemini: kavisli ön kenar
  const dh = 26 * u + 8, inset = 34 * u, edge = () => c.quadraticCurveTo(cx, deck + bow * 2, x0 - 14, deck);
  sabit('iskelet', () => {
  g = c.createLinearGradient(0, back, 0, deck + bow); g.addColorStop(0, '#1d1d21'); g.addColorStop(1, '#303035'); c.fillStyle = g;
  c.beginPath(); c.moveTo(x0 + inset, back); c.lineTo(x1 - inset, back); c.lineTo(x1 + 14, deck); edge(); c.fill();
  // kemer çatı ve kuleler
  g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#4d4c4b'); g.addColorStop(.5, '#a19b90'); g.addColorStop(1, '#4d4c4b');
  c.strokeStyle = g; c.lineWidth = Math.max(.8, 1.3 * u); c.lineJoin = 'round'; c.beginPath();
  const seg = Math.round(sw / d / 1.3) & ~1;
  for (const o of [0, d]) for (let i = 0; i <= seg; i++) c[i ? 'lineTo' : 'moveTo'](x0 + sw * i / seg, ry(i / seg) + o);
  for (let i = 0; i <= seg; i++) c[i ? 'lineTo' : 'moveTo'](x0 + sw * i / seg, ry(i / seg) + (i % 2 ? d : 0));
  for (const x of [x0, x1 - d]) { const a = ry(0), n = Math.max(2, Math.round((deck - a) / d / 1.3)); c.moveTo(x, a); c.lineTo(x, deck); c.moveTo(x + d, a); c.lineTo(x + d, deck); for (let i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](x + (i % 2 ? d : 0), a + (deck - a) * i / n); }
  c.stroke();
  });
  // ekranlar
  const free = back - roof - d, lh = Math.min(free * .7, sw * (mob ? .5 : .4) * LH / LW), lw = lh * LW / LH, ly = roof + d + (free - lh) * .16, lx = cx - lw / 2;
  c.globalCompositeOperation = 'lighter'; glow(1, cx, ly + lh / 2, lw * 1.9, lh * 2.1, .2 * V); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const ekranR = []; renkli(0, (q, a) => ekranR.push([q, a])); renkli(1, (q, a) => ekranR.push([q, a])); renkli(2, (q, a) => ekranR.push([q, a]));
  drawLed(lw, lh, t, ekranR);
  screen(lx, ly, lw, lh, 7 * u + 2, () => c.drawImage(led, lx, ly, lw, lh));
  const pw = sw * (mob ? .065 : .085), ph = lh * .8, py = ly + lh * .14;
  for (const s of [-1, 1]) { const px = cx + s * (lw / 2 + pw * .78) - pw / 2; screen(px, py, pw, ph, 6 * u + 2, () => yanEkran(px, py, pw, ph, t, ekranR, s)); }
  // zemindeki yansıma
  c.save(); c.beginPath(); c.moveTo(x0 + inset, back); c.lineTo(x1 - inset, back); c.lineTo(x1 + 14, deck); edge(); c.clip();
  c.globalAlpha = .16 * V; c.translate(0, back * 2 + 4); c.scale(1, -1); c.drawImage(led, lx - lw * .04, back - bow, lw * 1.08, bow + 4 + lh * .25); c.restore();
  // yer ışıklarının gövdeleri ve sahne arkasındaki renkli LED barlar
  for (const b of yer) { const z = 7 * u + 2; c.fillStyle = '#26262a'; rr(c, b.x - z, back - z * .5, z * 2, z * 1.3, z * .3); c.fill(); }
  // truss'taki ışıklar: robotlar, aralarında boya (par) ışıkları, iki yanda blinder
  const n = card ? 7 : mob ? 8 : 14, uc = .17; // uc: hoparlörlerin önü boş kalsın
  const heads = Array.from({length: n}, (_, i) => { const p = uc + (1 - 2 * uc) * i / (n - 1), m = i < n / 2 ? i : n - 1 - i, sd = i < n / 2 ? 1 : -1; return {x: x0 + sw * p, y: ry(p) + d + 10 * u + 2, a: sd * (Math.sin(t * .42 + m * .55) * .3 + .08), j: card ? m : m % 2, beyaz: !card && m % 4 === 3}; });
  const renk = (b, ciz) => b.beyaz ? ciz(1, .8) : renkli(b.j, ciz);
  const parlar = card ? [] : heads.slice(1).map((b, i) => { const p = uc + (1 - 2 * uc) * (i + .5) / (n - 1); return {x: x0 + sw * p, y: ry(p) + d + 5 * u + 2, j: 2 + i % 3}; });
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  for (const b of parlar) { const z = 6.5 * u + 1.8; c.fillStyle = '#1f1f23'; c.beginPath(); c.arc(b.x, b.y, z, 0, TAU); c.fill(); renkli(b.j, (q, a) => { c.fillStyle = `rgba(${tones[q]},${a * L})`; c.beginPath(); c.arc(b.x, b.y, z * .7, 0, TAU); c.fill(); }); }
  for (const b of heads) {
    const z = 9 * u + 2.4; c.fillStyle = '#2b2b2f'; rr(c, b.x - z * .8, b.y - z * 1.5, z * 1.6, z * .8, z * .3); c.fill();
    c.save(); c.translate(b.x, b.y); c.rotate(-b.a); g = c.createLinearGradient(-z, 0, z, 0); g.addColorStop(0, '#3e3d3f'); g.addColorStop(.4, '#5c5a58'); g.addColorStop(1, '#242427'); c.fillStyle = g; rr(c, -z * .85, -z, z * 1.7, z * 2, z * .65); c.fill();
    c.fillStyle = `rgba(255,246,226,${L})`; c.beginPath(); c.ellipse(0, z * .9, z * .66, z * .28, 0, 0, TAU); c.fill(); c.restore();
  }
  if (L > .01) isikla(() => {
  if (L > .01) for (const b of heads) renk(b, (q, a) => {
    const len = H * (mob ? 1.05 : .95); c.save(); c.translate(b.x, b.y); c.rotate(-b.a); c.globalAlpha = L * a * (.62 + .2 * k); c.drawImage(beams[q], -len * .14, 0, len * .28, len); c.restore();
    const hitX = b.x + Math.tan(b.a) * (deck - b.y); if (hitX > x0 && hitX < x1) glow(q, hitX, deck - room * .03, 150 * u + 24, 34 * u + 8, .42 * L * a);
  });
  if (!card && L > .01) { // ince lazer yelpazesi, müziğin vuruşuyla açılır
    const ln = mob ? 5 : 8, ac_ = .5 + .5 * Math.sin(t * .37); c.lineWidth = Math.max(.7, 1.1 * u);
    for (const s of [-1, 1]) for (let i = 0; i < ln; i++) { const X = cx + s * sw * .3, Y = roof + d + room * .1, a = s * (-.15 - (i / (ln - 1)) * (.35 + .55 * ac_)) + Math.sin(t * .6) * .12, u2 = room * 1.15, q = tones[la[1]]; g = c.createLinearGradient(X, Y, X + Math.sin(a) * u2, Y + Math.cos(a) * u2); g.addColorStop(0, `rgba(${q},${.5 * L * (.45 + .55 * k) * (1 - lf)})`); g.addColorStop(1, `rgba(${q},0)`); c.strokeStyle = g; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.sin(a) * u2, Y + Math.cos(a) * u2); c.stroke(); }
  }
  for (const b of heads) renk(b, (q, a) => glow(q, b.x + Math.sin(b.a) * 9 * u, b.y + 9 * u, 78 * u + 22, 78 * u + 22, .7 * L * a));
  for (const b of parlar) renkli(b.j, (q, a) => glow(q, b.x, b.y, 58 * u + 14, 58 * u + 14, .6 * L * a));
  for (const b of yer) renkli(4, (q, a) => glow(q, b.x, back - 2, 52 * u + 16, 52 * u + 16, .8 * L * a));
  });
  if (card) band(cx, deck + bow * .3, room * .37); else {
  // DJ
  const e = Math.max(.05, Math.min(u + (mob ? .3 : .16), room / 265)), by = Math.sin(t * TAU / BEAT / 2) * 2 * e, fy = deck + bow * .45, hy = fy - 98 * e + by;
  c.fillStyle = c.strokeStyle = '#0c0c0e'; c.lineCap = 'round';
  c.beginPath(); c.ellipse(cx, hy, 10 * e, 12.5 * e, 0, 0, TAU); c.fill(); c.fillRect(cx - 4.5 * e, hy + 8 * e, 9 * e, 12 * e);
  c.beginPath(); c.moveTo(cx - 24 * e, fy - 40 * e); c.bezierCurveTo(cx - 28 * e, hy + 24 * e, cx - 22 * e, hy + 18 * e, cx - 5 * e, hy + 15 * e); c.lineTo(cx + 5 * e, hy + 15 * e); c.bezierCurveTo(cx + 22 * e, hy + 18 * e, cx + 28 * e, hy + 24 * e, cx + 24 * e, fy - 40 * e); c.fill();
  c.lineWidth = 8 * e; c.beginPath(); c.moveTo(cx - 21 * e, hy + 26 * e); c.quadraticCurveTo(cx - 31 * e, hy + 42 * e, cx - 17 * e, fy - 45 * e); c.moveTo(cx + 21 * e, hy + 26 * e); c.quadraticCurveTo(cx + 32 * e, hy + 40 * e, cx + 20 * e, fy - 45 * e); c.stroke();
  c.strokeStyle = '#d8b878'; c.lineWidth = 2.4 * e; c.beginPath(); c.arc(cx, hy - e, 12.5 * e, Math.PI * 1.04, -Math.PI * .04); c.stroke(); c.lineWidth = 5 * e; c.beginPath(); c.moveTo(cx - 12 * e, hy); c.lineTo(cx - 12 * e, hy + 5 * e); c.moveTo(cx + 12 * e, hy); c.lineTo(cx + 12 * e, hy + 5 * e); c.stroke();
  g = c.createLinearGradient(cx - 80 * e, 0, cx + 80 * e, 0); g.addColorStop(0, '#1a1a1d'); g.addColorStop(.5, '#38373a'); g.addColorStop(1, '#1a1a1d'); c.fillStyle = g;
  c.beginPath(); c.moveTo(cx - 78 * e, fy - 46 * e); c.quadraticCurveTo(cx, fy - 40 * e, cx + 78 * e, fy - 46 * e); c.lineTo(cx + 68 * e, fy - 3 * e); c.quadraticCurveTo(cx, fy + 5 * e, cx - 68 * e, fy - 3 * e); c.closePath(); c.fill();
  c.strokeStyle = `rgba(226,196,138,${.35 + .6 * L})`; c.lineWidth = Math.max(1.2, 2 * e); c.beginPath(); c.moveTo(cx - 78 * e, fy - 46 * e); c.quadraticCurveTo(cx, fy - 40 * e, cx + 78 * e, fy - 46 * e); c.stroke();
  }
  // ön yüz ve kenar ışığı
  g = c.createLinearGradient(0, deck, 0, deck + bow + dh); g.addColorStop(0, '#1c1c1f'); g.addColorStop(1, '#0c0c0e'); c.fillStyle = g;
  c.beginPath(); c.moveTo(x1 + 14, deck); edge(); c.lineTo(x0 - 14, deck + dh); c.quadraticCurveTo(cx, deck + dh + bow * 2, x1 + 14, deck + dh); c.fill();
  c.beginPath(); c.moveTo(x1 + 14, deck); edge(); c.strokeStyle = `rgba(226,190,120,${.12 * L})`; c.lineWidth = 9 * u + 3; c.stroke(); c.strokeStyle = `rgba(240,214,164,${.25 + .7 * L})`; c.lineWidth = Math.max(1.2, 2 * u); c.stroke();
  sabit('hoparlor', () => {
  // asılı hoparlörler: dümdüz iner, ışıklardan sonra çizildiği için üstüne huzme düşmez
  const kabin = (x, y, w, h, s) => { g = c.createLinearGradient(x, 0, x + w, 0); const q = s < 0 ? ['#25262a', '#3d3d40'] : ['#3d3d40', '#25262a']; g.addColorStop(0, q[0]); g.addColorStop(1, q[1]); c.fillStyle = g; rr(c, x, y, w, h, Math.min(3, h * .14)); c.fill(); };
  for (const s of [-1, 1]) {
    const bw = 66 * u + 8, ax = cx + s * sw * .425, ust = ry(.075) + d, ay = ust + 13 * u + 5, adet = 8, bh = Math.min((back - ay) * .098, 27 * u + 4);
    c.strokeStyle = '#8a867d'; c.lineWidth = Math.max(1, 1.4 * u); c.beginPath(); for (const q of [-.3, .3]) { c.moveTo(ax, ust); c.lineTo(ax + q * bw, ay - 2); } c.stroke();
    c.fillStyle = '#56534e'; rr(c, ax - bw * .46, ay - 4 * u - 2, bw * .92, 4 * u + 2, 1); c.fill();
    c.fillStyle = '#0b0b0d'; c.fillRect(ax - bw * .47, ay, bw * .94, bh * adet);
    for (let i = 0; i < adet; i++) {
      const y = ay + i * bh; kabin(ax - bw / 2, y + bh * .04, bw, bh * .9, s);
      c.fillStyle = '#131316'; rr(c, ax - bw * .44, y + bh * .15, bw * .88, bh * .68, 1.5); c.fill(); // ön ızgara
      c.fillStyle = '#2c2c30'; for (const q of [-.27, .27]) { c.beginPath(); c.arc(ax + q * bw, y + bh * .49, bh * .27, 0, TAU); c.fill(); } c.fillStyle = '#19191c'; for (const q of [-.27, .27]) { c.beginPath(); c.arc(ax + q * bw, y + bh * .49, bh * .13, 0, TAU); c.fill(); }
      c.fillStyle = '#3a3a3e'; c.fillRect(ax - bw * .05, y + bh * .2, bw * .1, bh * .58);
    }
  }
  // sahne altında, yerde üst üste üçer bas kabini
  const sw2 = 82 * u + 12, sh = 36 * u + 5, dip = deck + dh + bow * .45;
  for (const s of [-1, 1]) {
    const bx = cx + s * sw * .425 - sw2 / 2; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(bx + sw2 / 2, dip, sw2 * .62, 5 * u + 2, 0, 0, TAU); c.fill();
    for (let i = 0; i < 3; i++) {
      const y = dip - (i + 1) * sh; kabin(bx, y, sw2, sh - 1.5, s); c.fillStyle = '#121215'; rr(c, bx + sw2 * .05, y + sh * .1, sw2 * .9, sh * .74, 2); c.fill();
      for (const q of [.28, .72]) { const X = bx + sw2 * q, Y = y + sh * .47, R0 = sh * (.33); g = c.createRadialGradient(X, Y, R0 * .12, X, Y, R0); g.addColorStop(0, '#4a4844'); g.addColorStop(.32, '#1d1d20'); g.addColorStop(.84, '#17171a'); g.addColorStop(1, '#4b4a4d'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R0, 0, TAU); c.fill(); }
    }
  }
  }, [-1, 1].map(q => [cx + q * sw * .425 - 60 * u - 14, 120 * u + 28]));
  // seyirci: her sıra tek siluet, üstten hafif ışık alır
  for (let r = 0; r < 4; r++) {
    const z = (mob ? 8.5 : 12) + r * (mob ? 2.6 : 5.5), yy = deck + dh + bow * .7 + (mob ? 6 : 12) + r * z * 1.35, gap = z * 2.35, lit = .35 + .65 * L;
    g = c.createLinearGradient(0, yy - z * 1.8, 0, yy + z * 2.6); const top = [[190, 162, 116], [142, 122, 90], [98, 86, 67], [64, 58, 49]][r].map(v => v * lit | 0); g.addColorStop(0, `rgb(${top})`); g.addColorStop(.6, '#1d1c1c'); g.addColorStop(1, '#111114'); c.fillStyle = c.strokeStyle = g;
    const arms = []; c.beginPath();
    for (let i = -1; i * gap < W + gap; i++) {
      const q = seeded(i + r * 97), q2 = seeded(i * 3 + r * 41 + 5), m = z * (.9 + q2 * .2), x = i * gap + q * z * 1.1, y = yy + q2 * z * .9 - Math.abs(Math.sin(t * TAU / BEAT / 2 + q * 1.2)) * z * .16 * (.3 + lv.Ses);
      c.moveTo(x + m * .5, y); c.ellipse(x, y, m * .5, m * .64, 0, 0, TAU);
      c.moveTo(x - m * 1.25, y + m * 4); c.bezierCurveTo(x - m * 1.3, y + m * 1.3, x - m * 1.05, y + m * 1.15, x - m * .3, y + m * .85); c.lineTo(x - m * .24, y + m * .3); c.lineTo(x + m * .24, y + m * .3); c.lineTo(x + m * .3, y + m * .85); c.bezierCurveTo(x + m * 1.05, y + m * 1.15, x + m * 1.3, y + m * 1.3, x + m * 1.25, y + m * 4); c.closePath();
      if (q > .7) arms.push([x, y, m, q > .85 ? 1 : -1, Math.sin(t * 2.2 + q * 40) * .14 * lv.Ses]);
    }
    c.fill(); c.lineCap = c.lineJoin = 'round'; c.lineWidth = z * .34; c.beginPath();
    for (const [x, y, m, s, w] of arms) { c.moveTo(x + s * m * .95, y + m * 1.4); c.quadraticCurveTo(x + s * m * 1.45, y + m * .3, x + s * m * (1.02 + w), y - m * 1.35); } c.stroke();
    c.beginPath(); for (const [x, y, m, s, w] of arms) { const hx = x + s * m * (1.02 + w), h = y - m * 1.5; c.moveTo(hx + m * .22, h); c.ellipse(hx, h, m * .22, m * .27, 0, 0, TAU); } c.fill();
  }
}
function size() {
  const r = cv.getBoundingClientRect(); scale = Math.min(devicePixelRatio || 1, innerWidth < 861 ? 1.5 : 1.3) * quality;
  W = r.width; H = r.height; cv.width = W * scale; cv.height = H * scale; c.setTransform(scale, 0, 0, scale, 0, 0); draw(last || 1.2);
}
let last = 0;
const sizeRo = new ResizeObserver(size); sizeRo.observe(cv);
/* Sahne saniyede 30 kare çizilir, sayfa kaydırılırken bekler: ekran kartı kaydırmaya kalsın */
let raf = 0, slow = 0, count = 0, onceki = 0, kayma = -1e9, kotu = 0;
addEventListener('scroll', () => kayma = performance.now(), {passive: true});
const loop = ms => {
  raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0;
  const gap = ms - onceki; onceki = ms;
  if (performance.now() - kayma < 140) return;
  if (ms / 1000 - last > .03) { last = ms / 1000; draw(last); }
  if (gap < 100 && ms > 4000) { slow += gap; if (++count === 60) { kotu = slow / count > 25 ? kotu + 1 : 0; if (kotu > 1 && quality > .7) { quality *= .85; kotu = 0; size(); } slow = count = 0; } } // sürekli takılıyorsa çözünürlüğü düşür
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && seen && !still && !raf) raf = requestAnimationFrame(loop); });
const heroIo = new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen && !still && !raf) raf = requestAnimationFrame(loop); }); heroIo.observe($('.hero'));

/* ---------- Yapılan işler: kartta sessiz döngü, tıklayınca sesli tam video ---------- */
const klipler = [...document.querySelectorAll('.kare video')], izle = $('#izle');
const klipIo = new IntersectionObserver(l => l.forEach(({target: v, isIntersecting}) => {
  v.gorunur = isIntersecting;
  if (!isIntersecting || izle.open) return v.pause();
  if (!v.src) v.src = v.dataset.src; v.play().catch(() => {});
}), {threshold: .35});
if (!hareketsiz) klipler.forEach(v => klipIo.observe(v));
if (izle.showModal) document.querySelectorAll('#isler a').forEach(a => a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault();
  const el = document.createElement(a.dataset.is === 'video' ? 'video' : 'img'), ad = a.querySelector('h3').textContent;
  if (a.dataset.is === 'video') { el.controls = el.playsInline = el.autoplay = true; el.poster = a.querySelector('video').poster; } else el.alt = ad;
  el.src = a.href; izle.querySelector('div').replaceChildren(el); izle.querySelector('p').textContent = ad + ', ' + a.querySelector('p').textContent;
  klipler.forEach(v => v.pause()); izle.showModal();
}));
izle.addEventListener('click', e => { if (e.target === izle || e.target.closest('button')) izle.close(); });
izle.addEventListener('close', () => { izle.querySelector('video')?.pause(); izle.querySelector('div').replaceChildren(); klipler.forEach(v => { if (v.gorunur) v.play().catch(() => {}); }); });

/* ---------- İş kartları: aynı sahne, o etkinliğin ışığı ve ekranıyla ---------- */
function poster(el) {
  const r = el.getBoundingClientRect(); if (!r.width) return;
  const keep = {W, H, lv: {...lv}, eq: [...eq]}, p = Math.min(devicePixelRatio || 1, 2);
  el.width = r.width * p; el.height = r.height * p; c = el.getContext('2d'); c.scale(p, p); W = r.width; H = r.height;
  card = scenes[el.dataset.i]; Object.assign(lv, {Ses: .9, Işık: 1, LED: 1, Sahne: 1}); for (let i = 0; i < N; i++) eq[i] = .3 + .6 * seeded(i + 7 * el.dataset.i);
  try {
    draw(2.4 + el.dataset.i * 1.7);
    if (card.art === 'acik') for (let b = 0; b < 3; b++) { // açık hava ampul dizileri
      const y = 2 + b * 5, sag = H * (.035 + b * .012); c.strokeStyle = '#17181b'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(W / 2, y + sag * 2, W, y); c.stroke();
      for (let i = 1; i < 16; i++) { const t = i / 16, x = W * t, yy = y + sag * 4 * t * (1 - t); c.globalCompositeOperation = 'lighter'; c.drawImage(glows[0], x - 11, yy - 8, 22, 22); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(x, yy + 3, 2, 0, TAU); c.fill(); }
    }
  } finally { card = null; c = hero; W = keep.W; H = keep.H; Object.assign(lv, keep.lv); keep.eq.forEach((v, i) => eq[i] = v); }
}
const posters = [...document.querySelectorAll('canvas.pic')], posterRo = new ResizeObserver(es => es.forEach(e => poster(e.target)));
posters.forEach(p => posterRo.observe(p));
/* Yazı tipi dosyası sayfadan sonra gelir: hazır olunca ekrandaki yazılar onunla yeniden çizilir */
const yaziTipi = () => Promise.all([document.fonts.load(LOGOYAZI, 'REAL SOUND'), document.fonts.load('700 40px Archivo', 'ÖĞŞ')]).then(([a]) => { if (yaziHazir || !a.length) return; yaziHazir = true; posters.forEach(poster); if (still) draw(1.2); }, () => {});
yaziTipi(); if (document.readyState !== 'complete') addEventListener('load', yaziTipi);
}
