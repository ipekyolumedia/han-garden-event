/* Sandalye planı: aynı sandalyeler düzenler arasında yer değiştirir. Ölçeksiz şema. */
(function () {
  const AZ = matchMedia("(prefers-reduced-motion: reduce)");
  const P = Math.PI;

  // Her düzen, metreye yakın birimlerle sandalye (S) ve masa (M) listesi üretir.
  function hesapla(n, tur, oran) {
    const S = [], M = []; let sahne = null;
    const izgara = (k, px, py) => Math.max(1, Math.min(k, Math.round(Math.sqrt(k * oran * py / px)) || 1));
    if (tur === "yemekli" || tur === "kokteyl") {
      const ye = tur === "yemekli", per = ye ? 10 : 6, px = ye ? 3.7 : 2.7, py = ye ? 3.5 : 2.5;
      const k = Math.ceil(n / per), c = izgara(k, px, py), r = Math.ceil(k / c);
      let kalan = n;
      for (let i = 0; i < k; i++) {
        const sat = Math.floor(i / c), buSat = Math.min(c, k - sat * c);
        const x = (i % c - (buSat - 1) / 2) * px, y = sat * py;
        const kac = Math.ceil(kalan / (k - i)); kalan -= kac;
        M.push({ x, y, r: ye ? .92 : .36 });
        for (let j = 0; j < kac; j++) {
          const a = j / kac * 2 * P - P / 2 + (ye ? 0 : i * .7), R = ye ? 1.32 : .82;
          S.push({ x: x + Math.cos(a) * R, y: y + Math.sin(a) * R, a: a + P / 2 });
        }
      }
      if (ye) sahne = { y: -3.1, w: Math.min(6, Math.max(3, c * 1.6)) };
    } else if (tur === "tiyatro") {
      const px = .62, py = 1.05, kor = 1.5;
      let c = Math.max(2, Math.round(Math.sqrt(n * oran * py / px)));
      if (c % 2) c++; if (n < 8) c = n;
      for (let i = 0; i < n; i++) {
        const sat = Math.floor(i / c), bu = Math.min(c, n - sat * c), j = i % c;
        let x = (j - (bu - 1) / 2) * px; if (c >= 8) x += x < 0 ? -kor / 2 : kor / 2;
        S.push({ x, y: sat * py, a: 0 });
      }
      sahne = { y: -2.1, w: Math.min(7, Math.max(3, c * px * .5)) };
    } else if (tur === "sinif") {
      const px = 2.5, py = 1.75, k = Math.ceil(n / 3), c = izgara(k, px, py);
      let kalan = n;
      for (let i = 0; i < k; i++) {
        const sat = Math.floor(i / c), bu = Math.min(c, k - sat * c), x = (i % c - (bu - 1) / 2) * px, y = sat * py;
        M.push({ x, y, w: 1.95, h: .5 });
        const kac = Math.min(3, kalan); kalan -= kac;
        for (let j = 0; j < kac; j++) S.push({ x: x + (j - (kac - 1) / 2) * .64, y: y + .62, a: 0 });
      }
      sahne = { y: -2, w: Math.min(6, Math.max(3, c * 1.2)) };
    } else { // U düzeni
      const p = .72, alt = Math.max(2, Math.round(n * .3)), yan = Math.ceil((n - alt) / 2), sag = n - alt - yan;
      const W = Math.max(2.4, alt * p), H = Math.max(1.4, yan * p);
      for (let i = 0; i < yan; i++) S.push({ x: -W / 2 - .95, y: (i + .5) * p, a: P / 2 });
      for (let i = 0; i < alt; i++) S.push({ x: (i - (alt - 1) / 2) * p, y: H + .95, a: 0 });
      for (let i = 0; i < sag; i++) S.push({ x: W / 2 + .95, y: (i + .5) * p, a: -P / 2 });
      M.push({ x: -W / 2 - .3, y: H / 2, w: .6, h: H }, { x: W / 2 + .3, y: H / 2, w: .6, h: H }, { x: 0, y: H + .3, w: W + 1.2, h: .6 });
      sahne = { y: -1.5, w: Math.min(4, W * .7) };
    }
    return { S, M, sahne };
  }

  // Düzeni verilen dikdörtgene sığdırır (piksel).
  function yerlestir(d, k, enCok) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
    const g = (x, y, m) => { a = Math.min(a, x - m); b = Math.min(b, y - m); c = Math.max(c, x + m); e = Math.max(e, y + m); };
    d.S.forEach(s => g(s.x, s.y, .34)); if (d.sahne) { g(-d.sahne.w / 2, d.sahne.y - .4, 0); g(d.sahne.w / 2, d.sahne.y + .4, 0); }
    const o = Math.min(k.w / (c - a), k.h / (e - b), enCok || 34);
    const X = x => k.x + k.w / 2 + (x - (a + c) / 2) * o, Y = y => k.y + k.h / 2 + (y - (b + e) / 2) * o;
    return {
      o, S: d.S.map(s => ({ x: X(s.x), y: Y(s.y), a: s.a, o })),
      M: d.M.map(m => ({ x: X(m.x), y: Y(m.y), r: m.r && m.r * o, w: m.w && m.w * o, h: m.h && m.h * o })),
      sahne: d.sahne && { x: X(0), y: Y(d.sahne.y), w: d.sahne.w * o, h: .8 * o }
    };
  }

  class Plan {
    constructor(tuval, sec) {
      this.t = tuval; this.c = tuval.getContext("2d"); this.sec = sec; this.s = []; this.m = []; this.eskiM = []; this.basla = 0; this.kare = 0;
      new ResizeObserver(() => { const r = tuval.getBoundingClientRect(); if (Math.abs(r.width - this.W) > 1 || Math.abs(r.height - this.H) > 1) { this.boyut(); this.kur(true); } }).observe(tuval);
      this.boyut();
    }
    boyut() {
      const r = this.t.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      this.W = r.width; this.H = r.height; this.t.width = Math.round(r.width * d); this.t.height = Math.round(r.height * d); this.d = d;
    }
    kur(aninda) {
      if (!this.W) return;
      const h = this.sec.hedef(this.W, this.H), simdi = performance.now();
      const eski = this.s, orta = { x: this.W / 2, y: this.H / 2 };
      const cok = Math.max(eski.length, h.S.length), yeni = [];
      for (let i = 0; i < cok; i++) {
        const e = eski[i], n = h.S[i];
        const b = e ? { x: e.x, y: e.y, a: e.a, o: e.o, g: e.g } : { x: n.x, y: n.y - 14, a: n.a, o: n.o, g: 0 };
        const v = n ? { x: n.x, y: n.y, a: n.a, o: n.o, g: 1 } : { ...b, g: 0 };
        if (!n && !b.g) continue;
        yeni.push({ ...b, b, v, bek: (i % 23) * 13 + Math.min(260, i * .6) });
      }
      this.s = yeni; this.eskiM = this.m; this.m = h.M; this.eskiSahne = this.sahne; this.sahne = h.sahne; this.basla = simdi;
      cancelAnimationFrame(this.kare);
      if (aninda || AZ.matches || document.hidden) { this.ciz(1e9); return; }
      const adim = z => { if (this.ciz(z - this.basla)) this.kare = requestAnimationFrame(adim); };
      this.kare = requestAnimationFrame(adim);
      clearTimeout(this.son); this.son = setTimeout(() => this.ciz(1e9), 1900); // arka plan sekmesinde de tamamlanır
    }
    ciz(gecen) {
      const c = this.c, renk = this.sec.renk, SURE = 950; let surer = false;
      c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.W, this.H);
      if (this.sec.zemin) this.sec.zemin(c, this.W, this.H);
      const mg = Math.max(0, Math.min(1, (gecen - 520) / 500));
      const masalar = (L, g) => { if (g <= 0) return; c.globalAlpha = g; for (const m of L) { const r = renk(m.x); c.fillStyle = r.masa; c.strokeStyle = r.cizgi; c.lineWidth = 1; c.beginPath(); m.r ? c.arc(m.x, m.y, m.r, 0, 2 * P) : c.rect(m.x - m.w / 2, m.y - m.h / 2, m.w, m.h); c.fill(); c.stroke(); } c.globalAlpha = 1; };
      const sahne = (s, g) => { if (!s || g <= 0) return; (Array.isArray(s) ? s : [s]).forEach(q => { if (!q) return; const r = renk(q.x); c.globalAlpha = g; c.strokeStyle = r.cizgi; c.fillStyle = r.masa; c.lineWidth = 1; c.beginPath(); c.rect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h); c.fill(); c.stroke(); if (this.sec.yazi && q.w > 52) { c.fillStyle = r.sandalye; c.font = "500 12px Onest, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("sahne", q.x, q.y + .5); } c.globalAlpha = 1; }); };
      masalar(this.eskiM, 1 - gecen / 260); sahne(this.eskiSahne, 1 - gecen / 260);
      masalar(this.m, mg); sahne(this.sahne, mg);
      for (const s of this.s) {
        let t = Math.max(0, Math.min(1, (gecen - s.bek) / SURE)); if (t < 1) surer = true;
        t = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        s.x = s.b.x + (s.v.x - s.b.x) * t; s.y = s.b.y + (s.v.y - s.b.y) * t; s.o = s.b.o + (s.v.o - s.b.o) * t; s.g = s.b.g + (s.v.g - s.b.g) * t;
        let da = (s.v.a - s.b.a) % (2 * P); if (da > P) da -= 2 * P; if (da < -P) da += 2 * P; s.a = s.b.a + da * t;
        if (s.g <= .01) continue;
        const r = renk(s.x), k = s.o * .44; c.globalAlpha = s.g;
        if (this.sec.ayakta && this.sec.ayakta()) { c.fillStyle = r.sandalye; c.beginPath(); c.arc(s.x, s.y, k * .5, 0, 2 * P); c.fill(); continue; }
        c.save(); c.translate(s.x, s.y); c.rotate(s.a);
        c.fillStyle = r.minder; c.fillRect(-k / 2, -k / 2, k, k * .86);
        c.fillStyle = r.sandalye; c.fillRect(-k * .6, k * .34, k * 1.2, Math.max(1, k * .26)); // arkalık
        if (k > 5) { c.fillRect(-k * .6, -k * .4, Math.max(1, k * .12), k * .8); c.fillRect(k * .6 - Math.max(1, k * .12), -k * .4, Math.max(1, k * .12), k * .8); }
        c.restore();
      }
      c.globalAlpha = 1;
      if (!surer) { this.s = this.s.filter(s => s.g > .01); }
      return surer || gecen < 1050;
    }
  }
  window.Duzen = { hesapla, yerlestir, Plan };
})();
