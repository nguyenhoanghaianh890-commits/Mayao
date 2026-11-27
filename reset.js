(function () {
  var V = "2026.11.27.1";
  try {
    var src = document.currentScript && document.currentScript.src;
    if (src) {
      var v = new URL(src).searchParams.get("v");
      if (v) V = v;
    }
  } catch (e) {}
  window.__TL_SV = V;

  try {
    if (localStorage.getItem("tl_sv") === V) return;

    try {
      document.cookie.split(";").forEach(function (c) {
        var n = (c.split("=")[0] || "").trim();
        if (!n) return;
        var e = "=; Max-Age=0; path=/; SameSite=Lax";
        document.cookie = n + e;
        document.cookie = n + e + "; Secure";
        document.cookie = n + e + "; Secure; Partitioned";
      });
    } catch (e) {}

    try {
      var __d = localStorage.getItem("vsphone_device_id");
      localStorage.clear();
      if (__d) localStorage.setItem("vsphone_device_id", __d);
      sessionStorage.clear();
    } catch (e) {}

    var jobs = [];

    try {
      if (window.caches && caches.keys) {
        jobs.push(
          caches.keys().then(function (ks) {
            return Promise.all(ks.map(function (k) { return caches.delete(k); }));
          })
        );
      }
    } catch (e) {}

    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(
          navigator.serviceWorker.getRegistrations().then(function (rs) {
            return Promise.all(rs.map(function (r) { return r.unregister(); }));
          })
        );
      }
    } catch (e) {}

    try { localStorage.setItem("tl_sv", V); } catch (e) {}

    var alreadyReloaded = false;
    try {
      if (sessionStorage.getItem("tl_sv_r") === "1") alreadyReloaded = true;
      sessionStorage.setItem("tl_sv_r", "1");
    } catch (e) {}

    Promise.all(jobs).catch(function () {}).then(function () {
      if (alreadyReloaded) return;
      window.location.reload();
    });
  } catch (e) {}
})();