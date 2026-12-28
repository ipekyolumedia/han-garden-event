(function () {
  const $ = (s, k) => (k || document).querySelector(s), $$ = (s, k) => [...(k || document).querySelectorAll(s)];
  const mod = document.body.dataset.mod, { hesapla, yerlestir, Plan } = window.Duzen, HAN = window.HAN;
  const DAVET = { sandalye: "#ffffff", minder: "rgba(143,214,206,.75)", masa: "rgba(255,255,255,.12)", cizgi: "rgba(255,255,255,.5)" };
  const KURUM = { sandalye: "#0a4a2b", minder: "rgba(10,74,43,.22)", masa: "#ffffff", cizgi: "rgba(10,74,43,.45)" };
  const TON = mod === "kurumsal" ? KURUM : DAVET;
  const fontHazir = document.fonts ? document.fonts.ready : Promise.resolve();

  // Süs çizimlerinde yarım kalan son sırayı atar
  const tam = (n, t, o) => { const d = hesapla(n, t, o); if (t === "tiyatro") { const e = Math.max(...d.S.map(q => q.y)), ilk = d.S.filter(q => q.y === 0).length, son = d.S.filter(q => q.y === e); if (son.length < ilk) d.S = d.S.filter(q => q.y !== e); } return d; };

  /* Açılış: iki kapı */
  const esik = $("#esik-plan");
  if (esik) {
    const kapilar = $(".kapilar"); let yon = "";
    const sinir = () => { const w = esik.getBoundingClientRect().width; return innerWidth < 800 ? w / 2 : w * (yon === "davet" ? .62 : yon === "kurumsal" ? .38 : .5); };
    let bol = sinir();
    const kutu = (x, w, h) => ({ x: x + w * .08, y: h * .1, w: w * .84, h: h * .8 });
    const plan = new Plan(esik, {
      renk: x => x < bol ? DAVET : KURUM,
      zemin: (c, w, h) => { c.fillStyle = "#0b3f47"; c.fillRect(0, 0, bol, h); c.fillStyle = "#f1f5f2"; c.fillRect(bol, 0, w - bol, h); },
      hedef: (w, h) => {
        const N = innerWidth < 800 ? 60 : 120, nd = yon === "davet" ? N : yon === "kurumsal" ? 0 : N / 2, b = sinir(), bos = { S: [], M: [], sahne: null };
        const kur = (n, t, k) => n ? yerlestir(tam(n, t, k.w / k.h), k, 34) : bos;
        const a = kur(nd, "yemekli", kutu(0, b, h)), z = kur(N - nd, "tiyatro", kutu(b, w - b, h));
        return { S: [...a.S, ...z.S], M: [...a.M, ...z.M], sahne: [a.sahne, z.sahne] };
      }
    });
    let kayma;
    const git = y => {
      if (y === yon || innerWidth < 800) return; yon = y; kapilar.dataset.yon = y; plan.kur();
      const b0 = bol, b1 = sinir(), t0 = performance.now(); cancelAnimationFrame(kayma);
      const f = z => { const t = Math.min(1, (z - t0) / 700), e = 1 - Math.pow(1 - t, 3); bol = b0 + (b1 - b0) * e; if (t < 1) kayma = requestAnimationFrame(f); };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { bol = b1; plan.kur(true); } else { kayma = requestAnimationFrame(f); setTimeout(() => { if (yon === y) bol = b1; }, 900); }
    };
    $$(".kapi").forEach(k => { const y = k.dataset.kapi; k.addEventListener("pointerenter", e => e.pointerType === "mouse" && git(y)); k.addEventListener("focus", () => git(y)); });
    kapilar.addEventListener("pointerleave", () => git(""));
    addEventListener("resize", () => { bol = sinir(); });
    plan.kur();
    return;
  }

  /* Kahraman planı: karşı dünyanın düzeninden kendi düzenine geçer */
  const kah = $("#kahraman-plan");
  if (kah) {
    let tur = mod === "kurumsal" ? "yemekli" : "tiyatro";
    const p = new Plan(kah, { renk: () => TON, hedef: (w, h) => { const k = { x: 4, y: 4, w: w - 8, h: h - 8 }; return yerlestir(tam(w < 420 ? (mod === "kurumsal" ? 56 : 60) : mod === "kurumsal" ? 128 : 120, tur, k.w / k.h), k, 40); } });
    p.kur(true); setTimeout(() => { tur = mod === "kurumsal" ? "tiyatro" : "yemekli"; p.kur(); }, 650);
  }

  /* Davet türleri */
  $$(".tur-dugme").forEach(b => b.addEventListener("click", () => {
    $$(".tur-dugme").forEach(x => x.setAttribute("aria-selected", x === b)); $$(".tur-pano").forEach(p => p.hidden = p.id !== b.getAttribute("aria-controls"));
  }));
  const sekme = $(".turler-liste");
  if (sekme) sekme.addEventListener("keydown", e => { const L = $$(".tur-dugme"), i = L.indexOf(document.activeElement), y = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (y && i >= 0) { e.preventDefault(); const n = L[(i + y + L.length) % L.length]; n.focus(); n.click(); } });

  /* Alan planlayıcı */
  const DUZEN = { yemekli: "Yemekli", kokteyl: "Kokteyl", tiyatro: "Tiyatro", sinif: "Sınıf", u: "U düzeni" };
  const durum = { alan: "bahce", duzen: mod === "kurumsal" ? "tiyatro" : "yemekli", kisi: mod === "kurumsal" ? 60 : 120 }, EN_COK = 600;
  const tuval = $("#plan"); let plan;
  function cerceve(c, w, h) {
    const m = 14; c.save(); c.strokeStyle = TON.cizgi; c.fillStyle = TON.masa; c.lineWidth = 1;
    if (durum.alan === "salon") { c.lineWidth = 5; c.strokeRect(m, m, w - 2 * m, h - 2 * m); c.clearRect(w / 2 - 34, h - m - 4, 68, 9); c.lineWidth = 1; c.beginPath(); c.arc(w / 2 - 34, h - m, 34, -P2, 0); c.moveTo(w / 2 + 34, h - m - 34); c.arc(w / 2 + 34, h - m, 34, -P2, Math.PI, true); c.stroke(); }
    else if (durum.alan === "tente") { c.globalAlpha = .38; for (let x = m; x <= w - m + 1; x += (w - 2 * m) / 14) { c.beginPath(); c.moveTo(x, m); c.lineTo(x, h - m); c.stroke(); } c.globalAlpha = 1; c.strokeRect(m, m, w - 2 * m, h - 2 * m); c.fillStyle = TON.sandalye; [[m, m], [w - m, m], [m, h - m], [w - m, h - m]].forEach(q => c.fillRect(q[0] - 5, q[1] - 5, 10, 10)); }
    else { c.setLineDash([2, 6]); c.lineCap = "round"; c.lineWidth = 2; c.beginPath(); c.roundRect ? c.roundRect(m, m, w - 2 * m, h - 2 * m, 60) : c.rect(m, m, w - 2 * m, h - 2 * m); c.stroke(); c.setLineDash([]); c.lineWidth = 1;
      [[.03, .1, 26], [.075, .03, 18], [.965, .08, 30], [.02, .93, 30], [.08, .97, 17], [.97, .92, 24], [.92, .975, 16]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x * w, y * h, r, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(x * w, y * h, 2, 0, 7); c.stroke(); }); }
    c.restore();
  }
  const P2 = Math.PI / 2;
  function planYaz() {
    const n = Math.min(EN_COK, durum.kisi), masa = { yemekli: Math.ceil(n / 10), kokteyl: Math.ceil(n / 6), sinif: Math.ceil(n / 3) }[durum.duzen], A = HAN.alanlar[durum.alan], kap = A.kapasite[durum.duzen];
    $("#plan-ozet").textContent = `${durum.kisi} kişi, ${{ yemekli: "yemekli düzen", kokteyl: "kokteyl düzeni", tiyatro: "tiyatro düzeni", sinif: "sınıf düzeni", u: "U düzeni" }[durum.duzen]}${masa ? `, ${masa} ${durum.duzen === "kokteyl" ? "bistro masa" : "masa"}` : ""}`;
    let not = { yemekli: "Şema 10 kişilik yuvarlak masayla çizilir.", kokteyl: "Ayakta davet: her bistro masada 6 kişi gösterilir.", tiyatro: "Sıralar sahneye bakar, ortada geçiş vardır.", sinif: "Her masada 3 kişi, hepsi sahneye dönük.", u: "Herkes birbirini görür, ortası boş kalır." }[durum.duzen];
    if (durum.duzen === "u" && durum.kisi > 60) not += " Bu sayıda U çok uzar; tiyatro veya sınıf düzenine de bakın.";
    if (durum.kisi > EN_COK) not += ` Şema en çok ${EN_COK} kişi çizer, talebinize gerçek sayı yazılır.`;
    $("#plan-not").textContent = not;
    const t = $("#plan-teyit");
    if (kap) t.textContent = durum.kisi > kap ? `Mekânın bu düzen için bildirdiği kapasite ${kap} kişi. Girdiğiniz sayı bunun üzerinde; ekiple görüşün.` : `Mekânın bu düzen için bildirdiği kapasite ${kap} kişi. Yerleşim planı mekânca teyit edilir.`;
    else t.textContent = "Yerleşim planı mekânca teyit edilir.";
    $("#alan-ad").textContent = A.ad + (A.m2 ? `, ${A.m2} m²` : ""); $("#alan-kisa").textContent = A.kisa;
    tuval.setAttribute("aria-label", `${A.ad} için ölçeksiz yerleşim şeması: ${$("#plan-ozet").textContent}`);
  }
  function planKur(aninda) { planYaz(); plan && plan.kur(aninda); }
  function planSec(o) { Object.assign(durum, o); const f = $("#planlayici"); f.elements.alan.value = durum.alan; f.elements.duzen.value = durum.duzen; $("#kisi").value = durum.kisi; $("#kisi-kaydir").value = Math.min(EN_COK, durum.kisi); planKur(); }
  if (tuval) {
    plan = new Plan(tuval, { yazi: true, renk: () => TON, zemin: cerceve, ayakta: () => durum.duzen === "kokteyl",
      hedef: (w, h) => { const k = { x: w * .1, y: h * .11, w: w * .8, h: h * .78 }; return yerlestir(hesapla(Math.min(EN_COK, durum.kisi), durum.duzen, k.w / k.h), k, 34); } });
    const f = $("#planlayici"), sayi = $("#kisi"), kay = $("#kisi-kaydir");
    f.addEventListener("submit", e => e.preventDefault());
    f.addEventListener("change", e => { if (e.target.name === "alan" || e.target.name === "duzen") { durum[e.target.name] = e.target.value; planKur(); } });
    kay.addEventListener("input", () => { durum.kisi = +kay.value; sayi.value = kay.value; planKur(); });
    sayi.addEventListener("input", () => { const n = Math.floor(+sayi.value); if (n >= 1) { durum.kisi = Math.min(9999, n); kay.value = Math.min(EN_COK, n); planKur(); } });
    sayi.addEventListener("blur", () => { sayi.value = durum.kisi; });
    planSec({}); fontHazir.then(() => plan.kur(true));
    $("#plani-ekle").addEventListener("click", () => {
      const t = $("#teklif"); t.elements.alan.value = HAN.alanlar[durum.alan].ad; t.elements.kisi.value = durum.kisi; t.elements.duzen.value = DUZEN[durum.duzen]; planEkli = true; ekliYaz();
      $("#teklif-bolum").scrollIntoView();
    });
    // Kapasite tablosu: yalnızca veri.js dolduğunda görünür
    const satir = Object.values(HAN.alanlar).filter(a => a.m2 || Object.values(a.kapasite).some(Boolean));
    if (satir.length) { const T = $("#kapasite-tablo"); T.hidden = false; $("tbody", T).innerHTML = satir.map(a => `<tr><th scope="row">${a.ad}</th>${Object.keys(DUZEN).map(k => `<td>${a.kapasite[k] || "–"}</td>`).join("")}</tr>`).join(""); }
  }
  let planEkli = false;
  function ekliYaz() { const e = $("#plan-ekli"); if (e) { e.hidden = !planEkli; } }
  $$("[data-duzen]").forEach(b => b.addEventListener("click", () => { planSec({ duzen: b.dataset.duzen, kisi: +b.dataset.kisi, alan: b.dataset.alan }); $("#alanlar").scrollIntoView(); }));

  /* Teklif formu */
  const form = $("#teklif");
  if (form) {
    const E = form.elements, bugun = new Date(), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    $$("input[type=date]", form).forEach(i => i.min = iso(bugun));
    const trTarih = v => { const [y, a, g] = v.split("-").map(Number); return new Date(y, a - 1, g).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" }); };
    $$("[data-tur]").forEach(b => b.addEventListener("click", () => { E.tur.value = b.dataset.tur; }));
    const hata = (i, m) => { const k = i.closest(".alan"), h = $(".hata", k); i.setAttribute("aria-invalid", !!m); if (h) h.textContent = m || ""; return !m; };
    const denetle = i => {
      const v = i.value.trim();
      if (i.required && !v) return hata(i, i.dataset.bos || "Bu alanı doldurun.");
      if (i.type === "date" && v && v < iso(bugun)) return hata(i, "Geçmiş bir tarih seçtiniz. İleri bir tarih seçin.");
      if (i.type === "tel" && v) { const r = v.replace(/\D/g, ""); if (r.length < 10 || r.length > 13) return hata(i, "Numarayı alan koduyla yazın. Örnek: 05xx xxx xx xx"); }
      if (i.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return hata(i, "E-posta adresini kontrol edin. Örnek: ad@firma.com");
      if (i.type === "number" && v && !(+v >= 1 && Number.isInteger(+v))) return hata(i, "Kişi sayısını tam sayı olarak yazın.");
      if (i.name === "bitis" && v && E.saat.value && v <= E.saat.value) return hata(i, "Bitiş saati başlangıçtan sonra olmalı.");
      return hata(i, "");
    };
    const girdiler = $$("input:not([type=checkbox]),select,textarea", form);
    girdiler.forEach(i => { i.addEventListener("blur", () => i.value && denetle(i)); i.addEventListener("input", () => { i.getAttribute("aria-invalid") === "true" && denetle(i); if (["alan", "kisi", "duzen"].includes(i.name)) { planEkli = false; ekliYaz(); } }); });
    const satirlar = () => {
      const L = [], ek = (a, v) => v && L.push([a, v]), d = n => E[n] ? E[n].value.trim() : "";
      if (mod === "kurumsal") {
        ek("Etkinlik türü", d("tur")); ek("Tarih", trTarih(d("tarih"))); ek("Saat", d("saat") && d("saat") + (d("bitis") ? ` – ${d("bitis")}` : "")); ek("Kişi sayısı", d("kisi")); ek("Alan", d("alan")); ek("Oturma düzeni", d("duzen"));
        ek("Teknik ihtiyaç", $$("input[name=teknik]:checked", form).map(x => x.value).concat(d("teknikNot") || []).join(", ")); ek("İkram", d("ikram")); ek("Firma", d("firma")); ek("Yetkili", d("ad")); ek("Telefon", d("telefon")); ek("E-posta", d("eposta")); ek("Not", d("not"));
      } else {
        ek("Davet türü", d("tur")); ek("Tarih", trTarih(d("tarih"))); ek("Alternatif tarih", d("tarih2") && trTarih(d("tarih2"))); ek("Davetli sayısı", d("kisi")); ek("Alan", d("alan")); ek("Oturma düzeni", d("duzen")); ek("İkram tercihi", d("ikram")); ek("Ad soyad", d("ad")); ek("Telefon", d("telefon")); ek("Not", d("not"));
      }
      return L;
    };
    const mesaj = () => `Merhaba Han Garden, ${mod === "kurumsal" ? "kurumsal etkinliğimiz" : "davetimiz"} için teklif almak istiyoruz.\n\n${satirlar().map(([a, v]) => `${a}: ${v}`).join("\n")}\n\nTarih, alan ve kapasitenin siz onayladıktan sonra kesinleşeceğini biliyorum.`;
    const ozet = $("#ozet"), onay = $("#kvkk");
    form.addEventListener("submit", e => {
      e.preventDefault(); const kotu = girdiler.filter(i => !denetle(i)); if (kotu.length) { kotu[0].focus(); return; }
      const dl = $("#ozet-liste"); dl.textContent = ""; satirlar().forEach(([a, v]) => { const d = document.createElement("div"), x = document.createElement("dt"), y = document.createElement("dd"); x.textContent = a; y.textContent = v; d.append(x, y); dl.append(d); });
      form.hidden = true; ozet.hidden = false; onay.checked = false; onayla(); $("#teklif-bolum").scrollIntoView(); $("#ozet-baslik").focus({ preventScroll: true });
    });
    $("#duzenle").addEventListener("click", () => { ozet.hidden = true; form.hidden = false; $("#teklif-bolum").scrollIntoView(); E.tur.focus({ preventScroll: true }); });
    const wa = $("#wa"), sms = $("#sms"), kop = $("#kopyala"), durumYaz = $("#gonder-durum");
    function onayla() {
      const m = encodeURIComponent(mesaj()); durumYaz.textContent = "";
      [[wa, `https://wa.me/${HAN.telefon}?text=${m}`], [sms, `sms:+${HAN.telefon}?&body=${m}`]].forEach(([a, h]) => { if (onay.checked) { a.href = h; a.removeAttribute("aria-disabled"); } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); } });
      kop.setAttribute("aria-disabled", !onay.checked);
    }
    onay.addEventListener("change", onayla);
    const uyar = e => { if (!onay.checked) { e.preventDefault(); e.stopImmediatePropagation(); durumYaz.textContent = "Göndermek için önce aydınlatma metnini onaylayın."; onay.focus(); } };
    [wa, sms, kop].forEach(b => { b.addEventListener("click", uyar); b.addEventListener("keydown", e => e.key === "Enter" && uyar(e)); });
    kop.addEventListener("click", async () => { try { await navigator.clipboard.writeText(mesaj()); durumYaz.textContent = "Talep metni kopyalandı."; } catch { durumYaz.textContent = "Kopyalanamadı. WhatsApp veya SMS düğmesini kullanın."; } });
    const yaz = $("#yazdir");
    if (yaz) yaz.addEventListener("click", () => {
      const t = $("#y-satirlar"); t.textContent = ""; satirlar().forEach(([a, v]) => { const r = document.createElement("tr"), x = document.createElement("th"), y = document.createElement("td"); x.scope = "row"; x.textContent = a; y.textContent = v; r.append(x, y); t.append(r); });
      $("#y-tarih").textContent = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
      const sekil = $("#y-sekil"); sekil.hidden = !planEkli; if (planEkli) { plan.ciz(1e9); $("img", sekil).src = tuval.toDataURL("image/png"); $("figcaption", sekil).textContent = `${HAN.alanlar[durum.alan].ad}: ${$("#plan-ozet").textContent}. Ölçeksiz şema; yerleşim planı mekânca teyit edilir.`; }
      const b = document.title; document.title = `Han Garden talep özeti - ${E.firma.value.trim()}`; const geri = () => { document.title = b; removeEventListener("afterprint", geri); }; addEventListener("afterprint", geri);
      const im = $("img", sekil); (planEkli && im.decode ? im.decode().catch(() => 0) : Promise.resolve()).then(() => print());
    });
  }

  /* Harita yalnızca istenince yüklenir */
  const h = $("#harita-ac");
  if (h) h.addEventListener("click", () => { const f = document.createElement("iframe"); f.title = "Han Garden Event haritası"; f.src = "https://www.google.com/maps?q=Han+Garden+Event+39.8133543,32.7129808&z=15&hl=tr&output=embed"; f.referrerPolicy = "no-referrer-when-downgrade"; h.parentElement.replaceChildren(f); });

  /* Mobil sabit düğme, form görünürken çekilir */
  const sabit = $(".sabit"), tb = $("#teklif-bolum");
  if (sabit && tb) new IntersectionObserver(([g]) => sabit.classList.toggle("gizli", g.isIntersecting)).observe(tb);
})();
