// vsphone/device.js — định danh thiết bị web + tự gắn vào mọi request api.turbolite.xyz
(function () {
  if (window.__VS_DEVICE_READY__) return;
  window.__VS_DEVICE_READY__ = true;

  var STORAGE_KEY = "vsphone_device_id";
  var ID_RE = /^[a-f0-9]{32}$/i;
  var API_HOST_RE = /(^|\.)api\.turbolite\.xyz$/i;

  function randomId() {
    try {
      var bytes = new Uint8Array(16);
      (window.crypto || window.msCrypto).getRandomValues(bytes);
      var out = "";
      for (var i = 0; i < bytes.length; i++) out += ("0" + bytes[i].toString(16)).slice(-2);
      return out;
    } catch (e) {
      var s = "";
      for (var j = 0; j < 32; j++) s += Math.floor(Math.random() * 16).toString(16);
      return s;
    }
  }

  function getDeviceId() {
    var id = null;
    try { id = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (!id || !ID_RE.test(id)) {
      id = randomId();
      try { localStorage.setItem(STORAGE_KEY, id); } catch (e) {}
    }
    return id;
  }

  function parseUa(ua) {
    var model = null;
    var os = null;
    var android = ua.match(/Android\s+([\d.]+)/i);
    if (android) {
      os = "Android " + android[1];
      var paren = (ua.match(/\(([^)]*)\)/) || [])[1] || "";
      var parts = paren.split(";");
      var skip = /^(?:linux|u|wv|k|mobile|tablet|en[-_]?us|[a-z]{2}[-_][a-z]{2})$/i;
      for (var i = 0; i < parts.length; i++) {
        var token = parts[i].replace(/\s+Build\/.*$/i, "").trim();
        if (!token || /^Android\b/i.test(token) || skip.test(token)) continue;
        model = token;
        break;
      }
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      var ios = ua.match(/OS\s+([\d_]+)/i);
      os = "iOS" + (ios ? " " + ios[1].replace(/_/g, ".") : "");
      model = /iPad/i.test(ua) ? "iPad" : /iPod/i.test(ua) ? "iPod" : "iPhone";
    } else if (/Windows/i.test(ua)) {
      var win = ua.match(/Windows NT\s+([\d.]+)/i);
      os = "Windows" + (win ? " NT " + win[1] : "");
      model = "Windows PC";
    } else if (/Mac OS X/i.test(ua)) {
      var mac = ua.match(/Mac OS X\s+([\d_.]+)/i);
      os = "macOS" + (mac ? " " + mac[1].replace(/_/g, ".") : "");
      model = "Mac";
    } else if (/CrOS/i.test(ua)) {
      os = "ChromeOS";
      model = "Chromebook";
    } else if (/Linux/i.test(ua)) {
      os = "Linux";
      model = "Linux PC";
    }

    var browser = /Edg\//i.test(ua) ? "Edge"
      : /OPR\//i.test(ua) ? "Opera"
      : /Firefox\//i.test(ua) ? "Firefox"
      : /Chrome\//i.test(ua) ? "Chrome"
      : /Safari\//i.test(ua) ? "Safari"
      : "Browser";

    return {
      id: getDeviceId(),
      model: model || (browser + " (Web)"),
      os: os || "Web",
      browser: browser,
    };
  }

  var info = parseUa(navigator.userAgent || "");
  window.VS_DEVICE = info;

  function withDevice(input) {
    try {
      var url = new URL(input, location.href);
      if (!API_HOST_RE.test(url.hostname)) return input;
      if (!url.searchParams.get("device_id")) {
        url.searchParams.set("device_id", info.id);
        url.searchParams.set("device_model", info.model);
        url.searchParams.set("device_os", info.os);
        url.searchParams.set("app_token", "web");
      }
      return url.toString();
    } catch (e) {
      return input;
    }
  }
  window.vsWithDevice = withDevice;

  var origFetch = window.fetch;
  if (typeof origFetch === "function" && !origFetch.__vsWrapped) {
    var wrapped = function (input, init) {
      try {
        if (typeof input === "string") {
          input = withDevice(input);
        } else if (typeof URL !== "undefined" && input instanceof URL) {
          input = withDevice(input.toString());
        } else if (typeof Request !== "undefined" && input instanceof Request) {
          var next = withDevice(input.url);
          if (next !== input.url) input = new Request(next, input);
        }
      } catch (e) {}
      return origFetch.call(this, input, init);
    };
    wrapped.__vsWrapped = true;
    window.fetch = wrapped;
  }
})();
