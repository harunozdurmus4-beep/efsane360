/* =========================================================
   EFSANE 360 — daire planındaki tıklanabilir odalar
   Oda alanları content/bloklar/*.json içindeki "plan_odalari"
   listesinden gelir. "alan": "sol üst sağ alt" (görselin %'si);
   L biçimli odalar için ";" ile birden fazla dikdörtgen yazılır.
   ========================================================= */
window.PlanOdalari = (function () {
  "use strict";

  const dikdortgenler = (alan) => String(alan || "").split(";")
    .map((p) => p.trim().split(/\s+/).map(Number))
    .filter((n) => n.length === 4 && n.every(isFinite) && n[2] > n[0] && n[3] > n[1]);

  // kutu: planı saran, position:relative öğe. adres(sahne): oda bağlantısı.
  function ekle(kutu, odalar, adres) {
    (odalar || []).forEach((o) => {
      if (!o || !o.sahne) return;
      dikdortgenler(o.alan).forEach(([x1, y1, x2, y2], i) => {
        const a = document.createElement("a");
        a.className = "plan-oda";
        a.href = adres(o.sahne);
        a.dataset.sahne = o.sahne;
        a.draggable = false;
        a.style.cssText = "left:" + x1 + "%;top:" + y1 + "%;width:" + (x2 - x1) + "%;height:" + (y2 - y1) + "%";
        if (i === 0) {
          a.setAttribute("aria-label", o.ad + ": 360° turda aç");
          const etiket = document.createElement("span");
          etiket.textContent = o.ad + " · 360°";
          a.appendChild(etiket);
        } else {
          a.tabIndex = -1;
          a.setAttribute("aria-hidden", "true");
        }
        // parçalı odalarda bütün parçalar birlikte vurgulanır
        const vurgu = (acik) => kutu.querySelectorAll(".plan-oda").forEach((p) => {
          if (p.dataset.sahne === o.sahne) p.classList.toggle("vurgu", acik);
        });
        a.addEventListener("pointerenter", () => vurgu(true));
        a.addEventListener("pointerleave", () => vurgu(false));
        a.addEventListener("focus", () => vurgu(true));
        a.addEventListener("blur", () => vurgu(false));
        kutu.appendChild(a);
      });
    });
  }

  return { ekle };
})();
