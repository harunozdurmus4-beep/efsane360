/* =========================================================
   EFSANE 360 — sanal tur görüntüleyici
   Turun sahneleri ve görüntüleri turlar/<klasör>/ içindedir
   (data.js + tiles/), Marzipano Tool çıktısı olduğu gibi kullanılır.
   Hangi dairenin hangi turu kullandığı content/ dosyalarından okunur.
   ========================================================= */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const blokId = params.get("b"), tipId = params.get("t");
  const yukleniyor = $("#yukleniyor");

  const json = (yol) => fetch(yol, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(yol); return r.json(); });
  // Tur verisindeki başlıklar HTML içerebilir; yalnızca düz metni alınır (betik çalıştırılmaz).
  const metin = (html) => new DOMParser().parseFromString(String(html || ""), "text/html").body.textContent.trim();
  // "SALON 360.1" → "SALON 1", "HOL.1 360" → "HOL 1"
  const odaAdi = (ad) => metin(ad).replace(/\s*\b360\b\.?\s*/g, " ").replace(/([A-ZÇĞİÖŞÜ])\.(\d)/g, "$1 $2").replace(/\s+/g, " ").trim();

  function hata(mesaj, geri) {
    yukleniyor.innerHTML = '<span class="t-logo">EFSANE</span><p class="t-hata">' + mesaj + '<br><a href="' + geri + '">Geri dön</a></p>';
  }

  function scriptYukle(src) {
    return new Promise((ok, red) => {
      const s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = () => red(new Error(src));
      document.head.appendChild(s);
    });
  }

  async function basla() {
    let blok, tip, tur;
    try {
      const [b, turlar] = await Promise.all([json("content/bloklar/" + encodeURIComponent(blokId) + ".json"), json("content/tours.json")]);
      blok = b;
      tip = (b.tipler || []).find((x) => x.id === tipId);
      tur = tip && (turlar.turlar || []).find((x) => x.anahtar === tip.tur);
    } catch (e) { return hata("Tur bilgisi bulunamadı.", "index.html"); }

    const daireAdres = "daire.html?b=" + encodeURIComponent(blokId) + "&t=" + encodeURIComponent(tipId);
    if (!tip) return hata("Bu daire bulunamadı.", "blok.html?b=" + encodeURIComponent(blokId));
    if (!tur || !tur.aktif || !tur.klasor) return hata("Bu dairenin 360° turu henüz hazır değil.", daireAdres);

    const daireYazi = tip.daireler.split(/[-,\s]+/).filter(Boolean).join(" · ");
    document.title = blok.ad + " Daire " + tip.daireler + " · 360° Sanal Tur · EFSANE";
    $("#geri").href = daireAdres;
    $("#geri-yazi").textContent = "Daire " + daireYazi;
    $("#geri").setAttribute("aria-label", "Daire sayfasına dön: " + blok.ad + " daire " + tip.daireler);
    $("#t-daire").textContent = blok.ad + " · " + tip.tip + " · Daire " + daireYazi;
    $("#plan-img").src = tip.daire_plani;
    $("#plan-img").alt = blok.ad + " daire " + tip.daireler + " planı";
    $("#plan-detay").href = daireAdres;

    const klasor = tur.klasor.replace(/\/+$/, "");
    try { await scriptYukle(klasor + "/data.js"); } catch (e) { return hata("Tur dosyaları yüklenemedi.", daireAdres); }
    const veri = window.APP_DATA;
    if (!veri || !veri.scenes || !veri.scenes.length || !window.Marzipano) return hata("Tur dosyaları okunamadı.", daireAdres);

    kur(veri, klasor, tip.plan_odalari);
  }

  function kur(veri, klasor, planOdalari) {
    const M = window.Marzipano;
    let viewer;
    try {
      viewer = new M.Viewer($("#pano"), { stage: { progressive: true }, controls: { mouseViewMode: (veri.settings && veri.settings.mouseViewMode) || "drag" } });
    } catch (e) {
      return hata("Tarayıcınız 360° görüntülemeyi desteklemiyor. Lütfen güncel bir tarayıcı kullanın.", $("#geri").href);
    }

    // Hız için varsayılan olarak 1024 px katmana kadar yüklenir (2048 px'e göre yaklaşık 4 kat az veri).
    // "HD" düğmesi en yüksek kaliteyi açar; seçim tarayıcıda hatırlanır.
    let hd = false;
    try { hd = localStorage.getItem("efsane-hd") === "1"; } catch (e) { /* önemli değil */ }
    const hdBtn = $("#hd-btn");
    hdBtn.setAttribute("aria-pressed", String(hd));
    hdBtn.addEventListener("click", () => {
      try { localStorage.setItem("efsane-hd", hd ? "0" : "1"); } catch (e) { return; }
      location.reload();
    });

    // Odalar tek tek, ilk girildiğinde hazırlanır (hepsi birden hazırlanınca açılışta donuyordu).
    const sahneler = veri.scenes.map((d) => ({ veri: d, sahne: null, gorus: null, ad: odaAdi(d.name) }));
    const bul = (id) => sahneler.find((s) => s.veri.id === id);

    function hazirla(s) {
      if (s.sahne) return;
      const d = s.veri;
      const katmanlar = !hd && d.levels.length > 3 ? d.levels.slice(0, -1) : d.levels;
      const yuz = katmanlar[katmanlar.length - 1].size;
      const kaynak = M.ImageUrlSource.fromString(klasor + "/tiles/" + d.id + "/{z}/{f}/{y}/{x}.jpg", { cubeMapPreviewUrl: klasor + "/tiles/" + d.id + "/preview.jpg" });
      const geometri = new M.CubeGeometry(katmanlar);
      const sinir = M.RectilinearView.limit.traditional(hd ? yuz : yuz * 1.6, 100 * Math.PI / 180, 120 * Math.PI / 180);
      const gorus = new M.RectilinearView(d.initialViewParameters, sinir);
      s.gorus = gorus;
      s.sahne = viewer.createScene({ source: kaynak, geometry: geometri, view: gorus, pinFirstLevel: true });
      noktalariEkle(s);
    }

    // Komşu odaların görüntüleri arka planda, azar azar indirilir; oka basınca oda hemen net açılır.
    const indirilen = new Set();
    let kuyruk = [], suren = 0;
    function siradaki() {
      while (suren < 3 && kuyruk.length) {
        const adres = kuyruk.shift();
        if (indirilen.has(adres)) continue;
        indirilen.add(adres);
        suren++;
        const r = new Image();
        r.crossOrigin = "anonymous";
        r.onload = r.onerror = () => { suren--; siradaki(); };
        r.src = adres;
      }
    }
    function onYukle(s) {
      const ag = navigator.connection || {};
      if (ag.saveData || /2g$/.test(ag.effectiveType || "")) return;
      const komsular = (s.veri.linkHotspots || []).map((h) => h.target).filter(bul);
      const yuzler = ["f", "r", "l", "b", "u", "d"];
      const kucuk = [], net = [];
      komsular.forEach((id) => {
        const kok = klasor + "/tiles/" + id + "/";
        kucuk.push(kok + "preview.jpg");
        yuzler.forEach((y) => kucuk.push(kok + "1/" + y + "/0/0.jpg"));
        yuzler.slice(0, 4).forEach((y) => ["0/0", "0/1", "1/0", "1/1"].forEach((p) => net.push(kok + "2/" + y + "/" + p + ".jpg")));
      });
      kuyruk = kucuk.concat(net);
      siradaki();
    }

    // Marzipano verdiğimiz öğenin "transform" değerini kendisi yazar; ortalama kaybolmasın diye
    // nokta bir sarmalayıcı içine konur.
    function noktaKoy(s, el, h) {
      const sarici = document.createElement("div");
      sarici.appendChild(el);
      s.sahne.hotspotContainer().createHotspot(sarici, { yaw: h.yaw, pitch: h.pitch });
    }

    // geçiş noktaları ve bilgi etiketleri
    function noktalariEkle(s) {
      (s.veri.linkHotspots || []).forEach((h) => {
        const hedef = bul(h.target);
        if (!hedef) return;
        const el = document.createElement("button");
        el.type = "button";
        el.className = "gecis";
        el.setAttribute("aria-label", hedef.ad + " odasına geç");
        el.innerHTML = '<span class="halka"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="transform:rotate(' + (Number(h.rotation) || 0) + 'rad)"><path d="M12 19V5M6 11l6-6 6 6"/></svg></span><span class="ad"></span>';
        el.querySelector(".ad").textContent = hedef.ad;
        el.addEventListener("click", () => gec(hedef));
        ["touchstart", "touchmove", "touchend", "wheel", "mousedown", "pointerdown"].forEach((ev) => el.addEventListener(ev, (e) => e.stopPropagation()));
        noktaKoy(s, el, h);
      });
      (s.veri.infoHotspots || []).forEach((h) => {
        const el = document.createElement("div");
        el.className = "bilgi-nokta";
        const t = metin(h.title), x = metin(h.text);
        el.textContent = t;
        if (x) { const k = document.createElement("small"); k.textContent = x; el.appendChild(k); }
        noktaKoy(s, el, h);
      });
    }

    // oda listesi
    const liste = $("#odalar");
    sahneler.forEach((s) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = s.ad;
      b.dataset.id = s.veri.id;
      b.addEventListener("click", () => gec(s));
      li.appendChild(b);
      liste.appendChild(li);
    });

    // otomatik döndürme
    const donme = M.autorotate({ yawSpeed: 0.03, targetPitch: 0, targetFov: Math.PI / 2 });
    const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let donsun = false; // sürekli dönme yeni parça indirtip takılma yapıyor; "Döndür" ile açılır
    const donBtn = $("#don-btn");
    const donGuncelle = () => {
      donBtn.setAttribute("aria-pressed", String(donsun));
      if (donsun) { viewer.startMovement(donme); viewer.setIdleMovement(3000, donme); }
      else { viewer.stopMovement(); viewer.setIdleMovement(Infinity); }
    };
    donBtn.addEventListener("click", () => { donsun = !donsun; donGuncelle(); });

    const planKutu = $("#plan-kutu");
    PlanOdalari.ekle(planKutu, (planOdalari || []).filter((o) => bul(o.sahne)), (id) => "#" + id);
    planKutu.addEventListener("click", (e) => {
      const oda = e.target.closest(".plan-oda");
      if (!oda) return;
      e.preventDefault();
      gec(bul(oda.dataset.sahne));
      if (window.matchMedia("(max-width: 760px)").matches) planAc(false);
    });

    let onYukleZamani;
    function gec(s) {
      viewer.stopMovement();
      hazirla(s);
      s.gorus.setParameters(s.veri.initialViewParameters);
      s.sahne.switchTo({ transitionDuration: azHareket ? 0 : 400 });
      clearTimeout(onYukleZamani);
      kuyruk = []; // önce bulunulan oda yüklensin
      onYukleZamani = setTimeout(() => onYukle(s), 1500);
      planKutu.querySelectorAll(".plan-oda").forEach((o) => o.classList.toggle("simdiki", o.dataset.sahne === s.veri.id));
      $("#t-oda").textContent = s.ad;
      liste.querySelectorAll("button").forEach((b) => {
        const bu = b.dataset.id === s.veri.id;
        b.setAttribute("aria-current", String(bu));
        if (bu) b.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
      try { history.replaceState(null, "", "#" + s.veri.id); } catch (e) { /* önemli değil */ }
      donGuncelle();
    }

    // yakınlaştırma butonları (basılı tutunca devam eder)
    const kontroller = viewer.controls();
    kontroller.registerMethod("yakinBtn", new M.ElementPressControlMethod($("#yakin"), "zoom", -0.7, 3), true);
    kontroller.registerMethod("uzakBtn", new M.ElementPressControlMethod($("#uzak"), "zoom", 0.7, 3), true);

    // tam ekran
    const tamBtn = $("#tam-btn");
    const kok = document.documentElement;
    if (!(kok.requestFullscreen || kok.webkitRequestFullscreen)) tamBtn.hidden = true;
    tamBtn.addEventListener("click", () => {
      const acik = document.fullscreenElement || document.webkitFullscreenElement;
      if (acik) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (kok.requestFullscreen || kok.webkitRequestFullscreen).call(kok);
    });
    document.addEventListener("fullscreenchange", () => tamBtn.setAttribute("aria-pressed", String(!!document.fullscreenElement)));

    // plan kartı
    const planKart = $("#plan-kart"), planBtn = $("#plan-btn");
    const planAc = (ac) => { planKart.hidden = !ac; planBtn.setAttribute("aria-pressed", String(ac)); };
    planBtn.addEventListener("click", () => planAc(planKart.hidden));
    $("#plan-kapat").addEventListener("click", () => { planAc(false); planBtn.focus(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !planKart.hidden) planAc(false); });
    if (window.matchMedia("(min-width: 1100px)").matches) planAc(true);

    // başlangıç: adresteki oda (#oda-kimligi) ya da ilk oda
    const ilk = bul(decodeURIComponent(location.hash.slice(1))) || sahneler[0];
    gec(ilk);
    setTimeout(() => yukleniyor.classList.add("bitti"), 150);
    const ipucu = $("#ipucu");
    const ipucuGizle = () => ipucu.classList.add("gizle");
    setTimeout(ipucuGizle, 6000);
    $("#pano").addEventListener("pointerdown", ipucuGizle, { once: true });
  }

  basla();
})();
