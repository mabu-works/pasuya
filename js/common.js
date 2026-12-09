"use strict";

// ============================================================
// 🧩 ぱすや 共通土台（common.js）
// テーマ切り替え・フッター年表示・Service Worker 登録を担う。
// パスワード生成そのものには一切関与しない。
// ============================================================

(function () {
  var THEME_KEY = "pasuya-theme";
  var MOON_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.6 14.2A8.5 8.5 0 0 1 9.8 3.4a.6.6 0 0 0-.8-.8 10.5 10.5 0 1 0 12.4 12.4.6.6 0 0 0-.8-.8z"/></svg>';
  var SUN_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  // ------------------------------------------
  // 🎨 テーマ切り替え（表示のみ。生成・保存には一切関与しない）
  // ------------------------------------------
  function initTheme() {
    var root = document.documentElement;
    if (!root || !root.getAttribute || !root.setAttribute) return;
    function apply(theme) {
      root.setAttribute("data-theme", theme);
      var btn = document.getElementById("themeToggle");
      if (btn) btn.innerHTML = theme === "light" ? SUN_SVG : MOON_SVG;
    }
    var current = root.getAttribute("data-theme");
    if (current !== "light" && current !== "dark") {
      try {
        current = localStorage.getItem(THEME_KEY);
      } catch (e) {
        current = null;
      }
    }
    apply(current === "light" ? "light" : "dark");
    var btn = document.getElementById("themeToggle");
    if (btn && btn.addEventListener) {
      btn.addEventListener("click", function () {
        var next =
          root.getAttribute("data-theme") === "light" ? "dark" : "light";
        apply(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {
          /* ⚠️ 保存できなくても切り替え自体は有効 */
        }
      });
    }
  }

  // ------------------------------------------
  // 📅 フッターの年表示
  // ------------------------------------------
  function initYear() {
    var el = document.getElementById("currentYear");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  // ------------------------------------------
  // 📦 Service Worker 登録（PWA）
  // ------------------------------------------
  function initServiceWorker() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {});
      });
    }
  }

  initTheme();
  initYear();
  initServiceWorker();
})();
