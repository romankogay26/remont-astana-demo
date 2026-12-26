/* Стёганая куртка на молнии. Ткань нарисована один раз, при движении бегунка каждая узкая полоса сжимается к своему краю */
(function () {
  var box = document.getElementById('jacket'), cv = document.getElementById('cloth'), g = cv.getContext('2d'), pull = document.getElementById('pull'), hint = document.getElementById('hint'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var W, H, C, D, G, small, tex = [], pos = .3, raf = 0, drag = null, moved = false;
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function cloth(h, up) { /* половина куртки: стёжка трубками вдоль молнии */
    var c = document.createElement('canvas'), x = c.getContext('2d'), r = rnd(up ? 7 : 23), t = small ? 74 : 118, y, i; c.width = W * D; c.height = h * D; x.scale(D, D); x.fillStyle = '#B92D17'; x.fillRect(0, 0, W, h);
    for (y = up ? h - 34 : 34; up ? y > -t : y < h + t; y += up ? -t : t) {
      var a = up ? y - t : y, l = x.createLinearGradient(0, a, 0, a + t); l.addColorStop(0, 'rgba(70,8,0,.50)'); l.addColorStop(.10, 'rgba(90,12,0,.18)'); l.addColorStop(.34, 'rgba(255,130,95,.20)'); l.addColorStop(.62, 'rgba(120,20,5,.04)'); l.addColorStop(1, 'rgba(70,8,0,.48)'); x.fillStyle = l; x.fillRect(0, a, W, t);
      for (i = 0; i < W; i += 9 + r() * 20) [0, 1].forEach(function (s) { /* сборки у шва */
        var b = s ? a + t : a, n = (s ? -1 : 1) * t * (.12 + r() * .30), w = 3 + r() * 7, k = r() * 12 - 6, dark = r() > .45, q = x.createLinearGradient(0, b, 0, b + n), v = dark ? '70,6,0' : '255,150,115'; q.addColorStop(0, 'rgba(' + v + ',' + (dark ? .20 : .12) + ')'); q.addColorStop(1, 'rgba(' + v + ',0)'); x.fillStyle = q; x.beginPath(); x.moveTo(i - w, b); x.quadraticCurveTo(i, b + n * .3, i + k, b + n); x.quadraticCurveTo(i + 2, b + n * .3, i + w, b); x.fill(); });
      x.strokeStyle = 'rgba(60,5,0,.75)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, a); x.lineTo(W, a); x.stroke(); x.strokeStyle = 'rgba(255,190,165,.65)'; x.setLineDash([7, 5]); x.beginPath(); x.moveTo(0, a - .5); x.lineTo(W, a - .5); x.stroke(); x.setLineDash([]);
    }
    return c;
  }
  function gap(x) { var s = pos * W; if (x <= s) return 0; var L = W - s, t = (x - s) / (L + 40); return Math.min(G, L * .46) * Math.pow(Math.sin(t * Math.PI / 2), 1.25); }
  function edge(d, off) { g.beginPath(); for (var x = 0; x <= W + 6; x += 6) { var y = C + d * (gap(x) + off); x ? g.lineTo(x, y) : g.moveTo(x, y); } }
  function draw() {
    raf = 0; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); var s = pos * W, x, y, i, e, st = 3;
    [22, 14, 8].forEach(function (w) { [-1, 1].forEach(function (d) { edge(d, 0); g.strokeStyle = 'rgba(30,8,10,.16)'; g.lineWidth = w * 2; g.stroke(); }); });
    for (x = 0; x < W; x += st) { e = gap(x + st / 2); g.drawImage(tex[0], x * D, 0, st * D, tex[0].height, x, 0, st + .5, C - e); g.drawImage(tex[1], x * D, 0, st * D, tex[1].height, x, C + e, st + .5, H - C - e); }
    [-1, 1].forEach(function (d) { edge(d, 13); g.strokeStyle = '#3B120C'; g.lineWidth = 26; g.stroke(); edge(d, 27); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3; g.stroke(); edge(d, 21); g.strokeStyle = 'rgba(255,190,165,.5)'; g.lineWidth = 1.4; g.setLineDash([6, 5]); g.stroke(); g.setLineDash([]); });
    var p = small ? 13 : 16, tw = p * .50, th = small ? 15 : 19; /* зубцы */
    for (i = 0; i * p / 2 < W + p; i++) { var d = i % 2 ? 1 : -1; x = i * p / 2; e = gap(x); var a = Math.atan2(gap(x + 2) - gap(x - 2), 4) * d; g.save(); g.translate(x, C + d * e); g.rotate(a); y = d > 0 ? -th * .36 : -th * .64;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-tw / 2 + 1, y + 2, tw, th); g.fillStyle = '#C08A2C'; g.fillRect(-tw / 2, y, tw, th); g.fillStyle = '#F3C567'; g.fillRect(-tw / 2, y, tw * .55, th); g.fillStyle = '#FFE9B8'; g.fillRect(-tw / 2, d > 0 ? y : y + th - 3, tw, 3); g.restore(); }
    slider(s);
    pull.style.left = s + 'px'; pull.style.top = C + 'px'; pull.setAttribute('aria-valuenow', Math.round(pos * 100)); pull.setAttribute('aria-valuetext', pos > .95 ? 'застёгнута' : 'расстёгнута');
  }
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function slider(s) {
    var k = small ? .8 : 1.05; g.save(); g.translate(s, C); g.scale(k, k); g.shadowColor = 'rgba(30,0,0,.55)'; g.shadowBlur = 12; g.shadowOffsetY = 5;
    var m = g.createLinearGradient(0, -30, 0, 30); m.addColorStop(0, '#FFE3A0'); m.addColorStop(.35, '#DBA440'); m.addColorStop(1, '#8F5F17');
    g.fillStyle = m; g.beginPath(); g.moveTo(-26, -20); g.quadraticCurveTo(8, -24, 30, -34); g.quadraticCurveTo(38, 0, 30, 34); g.quadraticCurveTo(8, 24, -26, 20); g.quadraticCurveTo(-32, 0, -26, -20); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.strokeStyle = 'rgba(255,244,210,.8)'; g.lineWidth = 1.5; g.stroke(); g.save(); g.rotate(-.06); g.shadowColor = 'rgba(30,0,0,.5)'; g.shadowBlur = 9; g.shadowOffsetY = 5; g.fillStyle = m;
    g.beginPath(); g.moveTo(8, -10); g.lineTo(-74, -15); g.arc(-74, 0, 15, -Math.PI / 2, Math.PI / 2, true); g.lineTo(8, 10); g.arc(8, 0, 10, Math.PI / 2, -Math.PI / 2, true); g.moveTo(-62, -7); g.lineTo(-62, 7); g.lineTo(-76, 7); g.arc(-76, 0, 7, Math.PI / 2, -Math.PI / 2); g.closePath(); g.fill('evenodd'); g.shadowBlur = 0; g.shadowOffsetY = 0; g.stroke(); g.restore();
    g.fillStyle = '#7A4E0C'; rr(-8, -5, 24, 10, 5); g.fill(); g.fillStyle = '#FFE3A0'; rr(-7, -5, 22, 4, 2); g.fill(); g.restore();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(draw); }
  function set(v) { pos = Math.max(.16, Math.min(.985, v)); if (pos < .17 && small) pos = .17; hint.textContent = pos > .95 ? 'Застёгнута. Так и должно быть' : moved ? 'Тяните до конца' : 'Потяните за бегунок'; kick(); }
  function size() { var r = box.getBoundingClientRect(); if (W === r.width && H === r.height) return; W = r.width; H = r.height; small = W <= 860; D = Math.min(devicePixelRatio || 1, 2); C = Math.round(H * .62); G = H * (small ? .165 : .19); cv.width = W * D; cv.height = H * D; if (W < 360 && !moved) pos = .2; tex = [cloth(C, true), cloth(H - C, false)]; kick(); }
  pull.addEventListener('pointerdown', function (e) { pull.setPointerCapture(e.pointerId); drag = e.clientX - pos * W; moved = true; });
  pull.addEventListener('pointermove', function (e) { if (drag !== null) set((e.clientX - drag) / W); });
  ['pointerup', 'pointercancel'].forEach(function (t) { pull.addEventListener(t, function () { drag = null; }); });
  pull.addEventListener('keydown', function (e) { var d = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05, Home: -1, End: 1 }[e.key]; if (d) { e.preventDefault(); moved = true; set(pos + d); } });
  new ResizeObserver(size).observe(box); size();
  if (!calm) { var t0 = performance.now(), to = pos; pos = .8; (function open(t) { var k = Math.min(1, Math.max(0, (t - t0 - 250) / 1000)); if (moved) return; pos = .8 + (to - .8) * (1 - Math.pow(1 - k, 3)); kick(); if (k < 1) requestAnimationFrame(open); })(t0); }
})();
