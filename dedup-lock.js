
window.__AMW_DEDUP_GLOBAL_V2__ = true;
(function () {
  var K = "__AMW_DEDUP_LOCK_V2__";
  if (window[K]) return;
  try {
    Object.defineProperty(window, K, {
      value: "LOCKED_OK",
      writable: false,
      configurable: false
    });
  } catch (_) {
    window[K] = "LOCKED_OK";
  }

  var busy = false;
  var timer = null;

  function isSafeArea(el) {
    return !!el.closest(
      "[data-log-viewer], .log-panel, #console-logs, " +
      "#amw-top-3-tools, #amw-bottom-3-tools"
    );
  }

  function cleanDuplicateHub() {
    if (busy) return;
    busy = true;
    try {
      var all = Array.prototype.slice.call(
        document.querySelectorAll("section, div, article")
      );

      var matches = all.filter(function (el) {
        if (window.__mwDedupLockV9) return; window.__mwDedupLockV9 = true;
        var txt = el.innerText || "";
        return (
          txt.indexOf("MW Studio Hub") !== -1 &&
          txt.indexOf("Photo Filter Settings") !== -1
        );
      });

      if (matches.length < 2) return;

      matches.sort(function (a, b) {
        return (a.innerText || "").length - (b.innerText || "").length;
      });

      var hubs = [];
      matches.forEach(function (el) {
        var insideOld = hubs.some(function (old) {
          return old.contains(el) || el.contains(old);
        });
        if (!insideOld) hubs.push(el);
      });

      for (var i = 1; i < hubs.length; i++) {
        hubs[i].style.display = "none";
        hubs[i].setAttribute("data-amw-duplicate-hidden", "1");
      }
    } catch (_) {}
    busy = false;
  }

  function scheduleClean() {
    clearTimeout(timer);
    timer = setTimeout(cleanDuplicateHub, 300);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleClean);
  } else {
    scheduleClean();
  }

  try {
    var observer = new MutationObserver(scheduleClean);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  } catch (_) {}
})();

