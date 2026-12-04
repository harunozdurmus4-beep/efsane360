/* =========================================================
   EFSANE 360 — sayfa mantığı
   İçerikler content/ klasöründeki JSON dosyalarından okunur.
   Bu dosyada proje bilgisi (m², daire no, link) YOKTUR.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- yardımcılar ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const params = new URLSearchParams(location.search);
  async function json(yol) {
    const r = await fetch(yol, { cache: "no-cache" }); // içerik güncellenince hemen görünsün
    if (!r.ok) throw new Error(yol + " okunamadı (" + r.status + ")");
    return r.json();
  }

  const IKON = {
    sol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>',
    sag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    tur: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>',
    buyut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    arti: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    eksi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14"/></svg>',
    kapat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    sigdir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="5" width="14" height="14"/></svg>'
  };

  const blokUrl = (id) => "blok.html?b=" + encodeURIComponent(id);
  const daireUrl = (b, t) => "daire.html?b=" + encodeURIComponent(b) + "&t=" + encodeURIComponent(t);
  const turUrl = (b, t) => "tur.html?b=" + encodeURIComponent(b) + "&t=" + encodeURIComponent(t);
  const daireYazi = (d) => String(d || "").split(/[-,\s]+/).filter(Boolean).join(" · ");

  async function verileriYukle() {
    const site = await json("content/site.json");
    const bloklar = await Promise.all(site.blok_sirasi.map((id) => json("content/bloklar/" + id + ".json")));
    const turlar = (await json("content/tours.json")).turlar || [];
    return { site, bloklar, turlar };
  }

  function altBilgi(site) {
    const f = $("#site-alt");
    if (f) f.innerHTML = '<div class="kap"><span>© ' + new Date().getFullYear() + " " + esc(site.firma) + ' · <a href="index.html">' + esc(site.proje_adi) + "</a></span>" +
      '<span class="yasal">' + esc(site.alt_not) + "</span></div>";
  }

  function menuIsaretle(id) {
    document.querySelectorAll(".menu a[data-blok]").forEach((a) => {
      if (a.dataset.blok === id) a.setAttribute("aria-current", "page");
    });
  }

  // Tur site içindeyse (klasor) kendi görüntüleyicimizde, değilse dış adreste açılır.
  function turButonu(tur, buyuk, blokId, tipId) {
    if (tur && tur.aktif && tur.klasor) {
      return '<a class="btn ' + (buyuk ? "" : "btn-koyu") + '" href="' + turUrl(blokId, tipId) + '">' + IKON.tur + " 360° Sanal Tur</a>";
    }
    if (tur && tur.aktif && tur.url) {
      return '<a class="btn ' + (buyuk ? "" : "btn-koyu") + '" href="' + esc(tur.url) + '" target="_blank" rel="noopener">' + IKON.tur + " 360° Sanal Tur" +
        '<span class="gizli"> (yeni sekmede açılır)</span></a>';
    }
    return '<span class="btn" aria-disabled="true">' + IKON.tur + " 360° Tur Yakında</span>";
  }

  function hata(el, e) {
    el.innerHTML = '<div class="hata"><h2>Bilgiler yüklenemedi</h2><p class="giris-metni" style="margin:12px auto">Lütfen sayfayı yenileyin.</p><a class="btn btn-acik" href="index.html">Ana sayfa</a></div>';
    console.error(e);
  }

  /* =========================================================
     ANA SAYFA
     ========================================================= */
  async function anaSayfa() {
    const kok = $("#icerik");
    try {
      const { site, bloklar } = await verileriYukle();
      altBilgi(site);
      $("#yerlesim-baslik").textContent = site.yerlesim_basligi;
      $("#yerlesim-aciklama").textContent = site.yerlesim_aciklama;
      $("#karsilama").textContent = site.karsilama;
      $("#slogan").textContent = site.slogan;

      const harita = $("#harita-ic");
      const img = new Image();
      img.src = site.yerlesim_plani;
      img.alt = site.proje_adi + " yerleşim planı: blokların konumu";
      img.width = 780; img.height = 440;
      harita.appendChild(img);

      const blokBul = (id) => bloklar.find((b) => b.id === id);
      (site.isaretler || []).forEach((i) => {
        const b = blokBul(i.blok);
        if (!b) return;
        const a = document.createElement("a");
        a.className = "isaret";
        a.href = blokUrl(b.id);
        a.dataset.blok = b.id;
        a.style.cssText = "left:" + i.sol + "%;top:" + i.ust + "%;width:" + i.genislik + "%;height:" + i.yukseklik + "%";
        a.setAttribute("aria-label", b.ad + " sayfasına git");
        a.innerHTML = '<span class="etiket" aria-hidden="true">' + esc(b.ad) + " →</span>";
        harita.appendChild(a);
      });

      $("#blok-izgara").innerHTML = bloklar.map((b) => {
        const tipler = (b.tipler || []).map((t) => t.tip);
        const benzersiz = [...new Set(tipler)];
        const ozet = b.durum === "hazirlaniyor" || !tipler.length
          ? "Planlar hazırlanıyor"
          : tipler.length + " daire planı · " + benzersiz.join(", ");
        return '<a class="blok-kart' + (b.durum === "hazirlaniyor" ? " bekliyor" : "") + '" href="' + blokUrl(b.id) + '" data-blok="' + esc(b.id) + '">' +
          '<span class="harf" aria-hidden="true">' + esc(b.harf) + "</span>" +
          "<span><span class=\"ad\">" + esc(b.ad) + '</span><span class="ozet">' + esc(ozet) + "</span></span>" +
          '<span class="ok">Bloğu incele ' + IKON.sag.replace("<svg", '<svg width="18" height="18"') + "</span></a>";
      }).join("");

      // harita ↔ kart karşılıklı vurgu
      const vurgula = (id, acik) => document.querySelectorAll('[data-blok="' + id + '"]').forEach((el) => {
        if (el.closest(".menu")) return;
        el.classList.toggle("aktif", acik);
      });
      document.querySelectorAll(".isaret, .blok-kart").forEach((el) => {
        ["mouseenter", "focus"].forEach((ev) => el.addEventListener(ev, () => vurgula(el.dataset.blok, true)));
        ["mouseleave", "blur"].forEach((ev) => el.addEventListener(ev, () => vurgula(el.dataset.blok, false)));
      });
    } catch (e) { hata(kok, e); }
  }

  /* =========================================================
     BLOK SAYFASI
     ========================================================= */
  async function blokSayfasi() {
    const kok = $("#icerik");
    try {
      const { site, bloklar, turlar } = await verileriYukle();
      altBilgi(site);
      const sira = bloklar.findIndex((b) => b.id === params.get("b"));
      if (sira < 0) { location.replace("index.html#bloklar"); return; }
      const b = bloklar[sira];
      const onceki = bloklar[sira - 1], sonraki = bloklar[sira + 1];
      document.title = b.ad + " · " + site.proje_adi + " 360";
      menuIsaretle(b.id);

      const tipler = b.tipler || [];
      const tipSayisi = [...new Set(tipler.map((t) => t.tip))];
      const kapak = b.kapak ? '<img src="' + esc(b.kapak) + '" alt="' + esc(b.ad) + ' görseli" style="margin-top:28px;border:1px solid var(--cizgi)">' : "";

      let govde;
      if (b.durum === "hazirlaniyor" || !tipler.length) {
        govde = '<div class="bekleme"><h2>' + esc(b.ad) + "</h2><p>" + esc(b.aciklama || "Bu bloğun daire planları hazırlanıyor.") + '</p><p><a class="btn btn-acik" href="index.html#yerlesim" style="margin-top:16px">Diğer bloklara göz atın</a></p></div>';
      } else {
        govde = '<div class="tip-liste">' + tipler.map((t) => {
          const tur = turlar.find((x) => x.anahtar === t.tur);
          return '<article class="tip-kart" aria-labelledby="t-' + esc(t.id) + '">' +
            '<a class="gorsel" href="' + daireUrl(b.id, t.id) + '" tabindex="-1" aria-hidden="true"><span class="rozet">' + esc(t.tip) + "</span>" +
            '<img src="' + esc(t.daire_plani) + '" alt="" loading="lazy"></a>' +
            '<div class="bilgi">' +
            '<div><p class="ust-baslik">Daire ' + esc(daireYazi(t.daireler)) + '</p><h2 id="t-' + esc(t.id) + '">' + esc(t.tip) + " Daire</h2></div>" +
            (t.kat_plani ? '<div class="kat-mini"><img src="' + esc(t.kat_plani) + '" alt="' + esc(b.ad) + " kat planında daire " + esc(t.daireler) + ' konumu" loading="lazy"><span>Kat planında dairenin konumu</span></div>' : "") +
            '<dl class="alanlar">' +
            "<div><dt>Net</dt><dd>" + esc(t.net) + "<small>m²</small></dd></div>" +
            "<div><dt>Brüt</dt><dd>" + esc(t.brut) + "<small>m²</small></dd></div>" +
            "<div><dt>Genel brüt</dt><dd>" + esc(t.genel_brut) + "<small>m²</small></dd></div></dl>" +
            '<div class="butonlar"><a class="btn btn-acik" href="' + daireUrl(b.id, t.id) + '">Daireyi incele' + '<span class="gizli">: daire ' + esc(t.daireler) + " " + esc(t.tip) + "</span>" + IKON.sag + "</a>" + turButonu(tur, false, b.id, t.id) + "</div>" +
            "</div></article>";
        }).join("") + "</div>";
      }

      kok.innerHTML =
        '<div class="kap">' +
        '<nav class="gezinti" aria-label="Sayfa gezintisi">' +
        '<ol class="kirinti"><li><a href="index.html">' + esc(site.proje_adi) + '</a></li><li><a href="index.html#yerlesim">Blok seçimi</a></li><li><span aria-current="page">' + esc(b.ad) + "</span></li></ol>" +
        '<div class="oklar">' +
        (onceki ? '<a class="ok-btn" href="' + blokUrl(onceki.id) + '" aria-label="Önceki blok: ' + esc(onceki.ad) + '">' + IKON.sol + esc(onceki.ad) + "</a>" : "") +
        (sonraki ? '<a class="ok-btn" href="' + blokUrl(sonraki.id) + '" aria-label="Sonraki blok: ' + esc(sonraki.ad) + '">' + esc(sonraki.ad) + IKON.sag + "</a>" : "") +
        "</div></nav>" +
        '<header class="blok-bas"><span class="dev-harf" aria-hidden="true">' + esc(b.harf) + "</span><div>" +
        "<h1>" + esc(b.ad) + '</h1><p class="giris-metni">Daire planları ve 360° sanal tur. İncelemek istediğiniz daireyi seçin.</p>' +
        (tipler.length ? '<div class="sayilar"><div><strong>' + tipler.length + "</strong>Daire planı</div><div><strong>" + esc(tipSayisi.join(" · ")) + "</strong>Daire tipi</div></div>" : "") +
        "</div></header>" + kapak + govde +
        '<div class="alt-gezinti"><a class="ok-btn" href="index.html#yerlesim">' + IKON.sol + "Blok seçimine dön</a>" +
        (sonraki ? '<a class="ok-btn" href="' + blokUrl(sonraki.id) + '">Sonraki: ' + esc(sonraki.ad) + IKON.sag + "</a>" : "") + "</div>" +
        "</div>";
    } catch (e) { hata(kok, e); }
  }

  /* =========================================================
     DAİRE DETAY SAYFASI
     ========================================================= */
  async function daireSayfasi() {
    const kok = $("#icerik");
    try {
      const { site, bloklar, turlar } = await verileriYukle();
      altBilgi(site);
      const b = bloklar.find((x) => x.id === params.get("b"));
      if (!b) { location.replace("index.html#bloklar"); return; }
      const tipler = b.tipler || [];
      const sira = tipler.findIndex((t) => t.id === params.get("t"));
      if (sira < 0) { location.replace(blokUrl(b.id)); return; }
      const t = tipler[sira];
      const onceki = tipler[sira - 1], sonraki = tipler[sira + 1];
      const tur = turlar.find((x) => x.anahtar === t.tur);
      const baslik = b.ad + " · Daire " + daireYazi(t.daireler);
      document.title = baslik + " (" + t.tip + ") · " + site.proje_adi + " 360";
      menuIsaretle(b.id);

      const satirlar = (t.mahaller || []).map((m, i) =>
        '<tr><td class="no"><span>' + (i + 1) + "</span></td><th scope=\"row\">" + esc(m.ad) + '</th><td class="m2">' + esc(m.m2) + " m²</td></tr>").join("");

      kok.innerHTML =
        '<div class="kap">' +
        '<nav class="gezinti" aria-label="Sayfa gezintisi">' +
        '<ol class="kirinti"><li><a href="index.html">' + esc(site.proje_adi) + '</a></li><li><a href="index.html#yerlesim">Blok seçimi</a></li><li><a href="' + blokUrl(b.id) + '">' + esc(b.ad) + '</a></li><li><span aria-current="page">Daire ' + esc(t.daireler) + "</span></li></ol>" +
        '<a class="ok-btn" href="' + blokUrl(b.id) + '">' + IKON.sol + esc(b.ad) + "’a dön</a></nav>" +
        '<header class="daire-bas"><div><p class="ust-baslik">' + esc(b.ad) + "</p><h1>Daire " + esc(daireYazi(t.daireler)) + '</h1><div class="alt"><span class="rozet">' + esc(t.tip) + "</span><span>Net " + esc(t.net) + " m² · Brüt " + esc(t.brut) + " m² · Genel brüt " + esc(t.genel_brut) + " m²</span></div></div>" +
        turButonu(tur, false, b.id, t.id) + "</header>" +
        '<div class="daire-izgara">' +
        '<section class="plan-cerceve" aria-label="Daire planı"><div class="plan-ust"><span>Daire planı</span><button class="ikon-btn" type="button" id="buyut">' + IKON.buyut + "<span>Tam ekran</span></button></div>" +
        '<div class="plan-govde" id="plan-govde" role="button" tabindex="0" aria-label="Daire planını tam ekranda büyüt"><img src="' + esc(t.daire_plani) + '" alt="' + esc(baslik) + " " + esc(t.tip) + ' daire planı. Numaralar mahal listesiyle eşleşir."></div></section>' +
        '<aside class="yan">' +
        '<section class="panel"><h2>Mahal listesi</h2><table class="mahal"><caption class="gizli">' + esc(baslik) + " mahal alanları</caption>" +
        '<thead class="gizli"><tr><td>No</td><th scope="col">Mahal</th><th scope="col">Alan</th></tr></thead><tbody>' + satirlar + "</tbody>" +
        '<tfoot><tr><th scope="row" colspan="2">Net alan</th><td>' + esc(t.net) + ' m²</td></tr><tr><th scope="row" colspan="2">Brüt alan</th><td>' + esc(t.brut) + ' m²</td></tr><tr><th scope="row" colspan="2">Genel brüt alan</th><td>' + esc(t.genel_brut) + " m²</td></tr></tfoot></table></section>" +
        '<section class="panel tur-panel"><h2>360° Sanal tur</h2><p>' + (tur && tur.aktif ? (tur.klasor ? "Odalar arasında dolaşarak daireyi gezin. Turdan tek dokunuşla bu sayfaya dönebilirsiniz." : "Daireyi sanal olarak gezin. Tur yeni sekmede açılır.") : "Bu dairenin sanal turu hazırlanıyor.") + "</p>" + turButonu(tur, true, b.id, t.id) + "</section>" +
        (t.kat_plani ? '<section class="panel kat-panel"><h2>Kat planındaki konumu</h2><img id="kat-img" src="' + esc(t.kat_plani) + '" alt="' + esc(b.ad) + " kat planı; daire " + esc(t.daireler) + ' konumu" tabindex="0"><p>' + esc(b.ad) + " · Daire " + esc(daireYazi(t.daireler)) + "</p></section>" : "") +
        "</aside></div>" +
        '<div class="alt-gezinti">' +
        (onceki ? '<a class="ok-btn" href="' + daireUrl(b.id, onceki.id) + '">' + IKON.sol + "Daire " + esc(onceki.daireler) + " (" + esc(onceki.tip) + ")</a>" : '<a class="ok-btn" href="' + blokUrl(b.id) + '">' + IKON.sol + esc(b.ad) + "</a>") +
        (sonraki ? '<a class="ok-btn" href="' + daireUrl(b.id, sonraki.id) + '">Daire ' + esc(sonraki.daireler) + " (" + esc(sonraki.tip) + ")" + IKON.sag + "</a>" : '<a class="ok-btn" href="index.html#yerlesim">Blok seçimi' + IKON.sag + "</a>") +
        "</div></div>";

      const ac = () => Goruntuleyici.ac(t.daire_plani, baslik + " · " + t.tip);
      $("#buyut").addEventListener("click", ac);
      const pg = $("#plan-govde");
      pg.addEventListener("click", ac);
      pg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ac(); } });
      const ki = $("#kat-img");
      if (ki) {
        const kac = () => Goruntuleyici.ac(t.kat_plani, b.ad + " · Kat planı");
        ki.addEventListener("click", kac);
        ki.addEventListener("keydown", (e) => { if (e.key === "Enter") kac(); });
      }
    } catch (e) { hata(kok, e); }
  }

  /* =========================================================
     TAM EKRAN GÖRÜNTÜLEYİCİ (yakınlaştır / kaydır / iki parmak)
     ========================================================= */
  const Goruntuleyici = (function () {
    let kok, sahne, img, bas, onceOdak;
    let s = 1, x = 0, y = 0, enAz = 0.2;
    const parmak = new Map();
    let pinch = null, surukle = null;

    function kur() {
      kok = document.createElement("div");
      kok.className = "goruntuleyici";
      kok.setAttribute("role", "dialog");
      kok.setAttribute("aria-modal", "true");
      kok.setAttribute("aria-label", "Plan görüntüleyici");
      kok.innerHTML = '<div class="sahne"><img alt=""></div><div class="baslik"></div>' +
        '<div class="araclar"><button class="ikon-btn" data-k="arti" aria-label="Yakınlaştır">' + IKON.arti + '</button><button class="ikon-btn" data-k="eksi" aria-label="Uzaklaştır">' + IKON.eksi + '</button><button class="ikon-btn" data-k="sigdir" aria-label="Ekrana sığdır">' + IKON.sigdir + '</button><button class="ikon-btn" data-k="kapat" aria-label="Kapat (Esc)">' + IKON.kapat + "</button></div>" +
        '<div class="ipucu">Yakınlaştırmak için kaydırın veya iki parmakla açın · Esc ile kapatın</div>';
      document.body.appendChild(kok);
      sahne = $(".sahne", kok); img = $("img", kok); bas = $(".baslik", kok);
      kok.addEventListener("click", (e) => {
        const k = e.target.closest("[data-k]");
        if (!k) return;
        const r = sahne.getBoundingClientRect();
        if (k.dataset.k === "arti") zoom(1.4, r.width / 2, r.height / 2);
        if (k.dataset.k === "eksi") zoom(1 / 1.4, r.width / 2, r.height / 2);
        if (k.dataset.k === "sigdir") sigdir();
        if (k.dataset.k === "kapat") kapat();
      });
      sahne.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY); }, { passive: false });
      sahne.addEventListener("dblclick", (e) => zoom(2, e.offsetX, e.offsetY));
      sahne.addEventListener("pointerdown", (e) => {
        sahne.setPointerCapture(e.pointerId);
        parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (parmak.size === 1) { surukle = { x: e.clientX - x, y: e.clientY - y }; sahne.classList.add("surukle"); }
        if (parmak.size === 2) { const [a, b] = [...parmak.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; surukle = null; }
      });
      sahne.addEventListener("pointermove", (e) => {
        if (!parmak.has(e.pointerId)) return;
        parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (parmak.size === 2 && pinch) {
          const [a, b] = [...parmak.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          const r = sahne.getBoundingClientRect();
          zoom(d / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
          pinch.d = d;
        } else if (surukle) { x = e.clientX - surukle.x; y = e.clientY - surukle.y; uygula(); }
      });
      const birak = (e) => { parmak.delete(e.pointerId); if (parmak.size < 2) pinch = null; if (!parmak.size) { surukle = null; sahne.classList.remove("surukle"); } };
      sahne.addEventListener("pointerup", birak);
      sahne.addEventListener("pointercancel", birak);
      kok.addEventListener("keydown", (e) => {
        const r = sahne.getBoundingClientRect();
        if (e.key === "Escape") kapat();
        else if (e.key === "+" || e.key === "=") zoom(1.3, r.width / 2, r.height / 2);
        else if (e.key === "-") zoom(1 / 1.3, r.width / 2, r.height / 2);
        else if (e.key.startsWith("Arrow")) {
          const adim = 60;
          if (e.key === "ArrowLeft") x += adim; if (e.key === "ArrowRight") x -= adim;
          if (e.key === "ArrowUp") y += adim; if (e.key === "ArrowDown") y -= adim;
          uygula(); e.preventDefault();
        } else if (e.key === "Tab") { // odağı görüntüleyicide tut
          const btn = [...kok.querySelectorAll("button")];
          const i = btn.indexOf(document.activeElement);
          e.preventDefault();
          btn[(i + (e.shiftKey ? -1 : 1) + btn.length) % btn.length].focus();
        }
      });
      window.addEventListener("resize", () => { if (kok.classList.contains("acik")) sigdir(); });
    }
    function uygula() { img.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")"; }
    function zoom(k, cx, cy) {
      const yeni = Math.min(Math.max(s * k, enAz), 8);
      k = yeni / s; x = cx - (cx - x) * k; y = cy - (cy - y) * k; s = yeni; uygula();
    }
    function sigdir() {
      const r = sahne.getBoundingClientRect();
      const w = img.naturalWidth || 1, h = img.naturalHeight || 1;
      s = Math.min((r.width - 40) / w, (r.height - 140) / h);
      enAz = s * 0.5;
      x = (r.width - w * s) / 2; y = (r.height - h * s) / 2 + 20; uygula();
    }
    function ac(src, baslik) {
      if (!kok) kur();
      onceOdak = document.activeElement;
      bas.textContent = baslik;
      img.alt = baslik;
      kok.classList.add("acik");
      document.body.style.overflow = "hidden";
      img.onload = sigdir;
      img.src = src;
      if (img.complete) sigdir();
      $('[data-k="kapat"]', kok).focus();
    }
    function kapat() {
      kok.classList.remove("acik");
      document.body.style.overflow = "";
      if (onceOdak) onceOdak.focus();
    }
    return { ac };
  })();

  /* ---------- başlat ---------- */
  const sayfa = document.body.dataset.sayfa;
  if (sayfa === "ana") anaSayfa();
  if (sayfa === "blok") blokSayfasi();
  if (sayfa === "daire") daireSayfasi();
})();
