/* 용평인터스키팀 26/27 시즌강습 안내 — interactions */
(function () {
  "use strict";

  /* ---------- nav : glass over hero, solid after ---------- */
  var nav = document.getElementById("nav");
  var heroEl = document.getElementById("hero");
  function onScroll() {
    var solid = heroEl ? heroEl.getBoundingClientRect().bottom < 88 : window.scrollY > 80;
    nav.classList.toggle("is-solid", solid);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- hero : 끊김 없이 움직이는 배경 ---------- */
  (function heroSlideshow() {
    var box = document.getElementById("heroSlides");
    if (!box) return;

    var PHOTO_MS = 3500;
    var FADE_MS = 900;
    var MEDIA = [
      { s: "p01", pos: "center 55%" },
      { s: "p02", pos: "center 40%" },
      { s: "clip01", v: 1, dur: 7.6, pos: "center 45%" },
      { s: "p03", pos: "center 35%" },
      { s: "p04", pos: "center 45%" },
      { s: "p05", pos: "center 30%" },
      { s: "p06", pos: "center 28%" },
      { s: "p07", pos: "center 45%" },
      { s: "p08", pos: "center 30%" },
      { s: "p09", pos: "center 45%" },
      { s: "p10", pos: "center 45%" },
      { s: "p11", pos: "center 32%" },
      { s: "p12", pos: "center 50%" },
      { s: "p13", pos: "center 45%" },
      { s: "p14", pos: "center 32%" },
      { s: "clip02", v: 1, dur: 9.1, pos: "center 42%" },
      { s: "p15", pos: "center 30%" },
      { s: "p16", pos: "center 30%" },
      { s: "p17", pos: "center 28%" },
      { s: "p18", pos: "center 28%" }
    ];
    var N = MEDIA.length;
    var BASE = "assets/media/hero/";
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var layers = [];
    var current = -1;
    var zTop = 0;
    var timer = null;
    var paused = false;

    MEDIA.forEach(function (item, i) {
      var el = document.createElement("div");
      el.className = "hero-slide";
      var node;
      if (item.v) {
        node = document.createElement("video");
        node.muted = true;
        node.defaultMuted = true;
        node.playsInline = true;
        node.setAttribute("muted", "");
        node.setAttribute("playsinline", "");
        node.setAttribute("preload", "none");
        node.poster = BASE + item.s + ".jpg";
      } else {
        node = document.createElement("img");
        node.alt = "";
        node.decoding = "async";
      }
      node.style.objectPosition = item.pos || "center 35%";
      el.appendChild(node);
      box.appendChild(el);
      layers.push(el);
      void i;
    });

    function load(i) {
      var el = layers[i];
      if (!el || el.dataset.loaded) return;
      var item = MEDIA[i];
      var node = el.firstChild;
      var src = BASE + item.s;
      if (item.v) {
        node.src = src + ".mp4";
      } else {
        node.srcset = src + "-m.jpg 900w, " + src + ".jpg 1920w";
        node.sizes = "100vw";
        node.src = src + ".jpg";
      }
      el.dataset.loaded = "1";
    }

    function ken(img, i) {
      if (reduce || !img.animate) return;
      if (img._kb) img._kb.cancel();
      var frames = i % 2
        ? [{ transform: "scale(1.15) translate3d(1.1%, 0.9%, 0)" }, { transform: "scale(1.03) translate3d(0, 0, 0)" }]
        : [{ transform: "scale(1.03) translate3d(0, 0, 0)" }, { transform: "scale(1.15) translate3d(-1.1%, -0.9%, 0)" }];
      img._kb = img.animate(frames, { duration: PHOTO_MS + FADE_MS, easing: "linear", fill: "forwards" });
    }

    function advance(from) {
      if (current !== from || paused) return;
      show((from + 1) % N);
    }

    function show(i) {
      if (i === current) return;
      var prev = current;
      var item = MEDIA[i];
      current = i;
      clearTimeout(timer);

      load(i);
      load((i + 1) % N);
      load((i + 2) % N);

      var el = layers[i];
      var node = el.firstChild;
      el.style.zIndex = String(++zTop);
      el.classList.add("is-active");

      if (item.v) {
        try { node.currentTime = 0; } catch (e) {}
        var guard = i;
        node.onended = function () { advance(guard); };
        node.onerror = function () { advance(guard); };
        var p = node.play();
        if (p && p.catch) p.catch(function () { advance(guard); });
        timer = setTimeout(function () { advance(guard); }, (item.dur || 12) * 1000 + FADE_MS + 200);
      } else {
        ken(node, i);
        timer = setTimeout(function () { advance(i); }, PHOTO_MS);
      }

      if (prev > -1) {
        var pel = layers[prev];
        var pnode = pel.firstChild;
        if (pnode.tagName === "VIDEO") {
          pnode.onended = null;
          pnode.onerror = null;
        }
        setTimeout(function () {
          pel.classList.remove("is-active");
          if (pnode.tagName === "VIDEO") pnode.pause();
        }, FADE_MS + 100);
      }
    }

    function pause() {
      paused = true;
      clearTimeout(timer);
      var node = layers[current] && layers[current].firstChild;
      if (node && node.tagName === "VIDEO") node.pause();
    }

    function resume() {
      if (!paused) return;
      paused = false;
      var node = layers[current] && layers[current].firstChild;
      if (node && node.tagName === "VIDEO") {
        var p = node.play();
        if (p && p.catch) p.catch(function () {});
      } else if (current > -1) {
        clearTimeout(timer);
        timer = setTimeout(function () { advance(current); }, 1400);
      }
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) pause(); else resume();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) resume(); else pause();
        });
      }, { threshold: 0.06 }).observe(heroEl || box);
    }

    show(0);
  })();

  /* ---------- mobile menu ---------- */
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("mobileMenu");
  function closeMenu() {
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "메뉴 닫기" === toggle.getAttribute("aria-label") ? "메뉴 열기" : "메뉴 열기");
  }
  toggle.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });
  menu.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { closeMenu(); });
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 834) closeMenu();
  });

  /* ---------- tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = {};

  tabs.forEach(function (tab) {
    panels[tab.dataset.tab] = document.getElementById("panel-" + tab.dataset.tab);
    tab.addEventListener("click", function () { selectTab(tab.dataset.tab, false); });
    tab.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(tab);
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) {
        e.preventDefault();
        next.focus();
        selectTab(next.dataset.tab, false);
      }
    });
  });

  function selectTab(name, scrollTo) {
    if (!panels[name]) return;
    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (on) {
        var tabsBox = t.parentElement;
        var left = t.offsetLeft - tabsBox.clientWidth / 2 + t.clientWidth / 2;
        tabsBox.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
      }
    });
    Object.keys(panels).forEach(function (k) {
      var p = panels[k];
      if (k === name) {
        p.hidden = false;
        p.classList.remove("is-entering");
        void p.offsetWidth;
        p.classList.add("is-entering");
      } else {
        p.hidden = true;
        p.classList.remove("is-entering");
      }
    });
    if (history.replaceState) history.replaceState(null, "", "#programs-" + name);
    if (scrollTo) {
      var target = document.getElementById("programs");
      var y = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  /* deep link : #programs-junior or elements with data-tab-link */
  var initial = (location.hash || "").replace("#programs-", "");
  if (initial && panels[initial]) selectTab(initial, false);
  tabs.forEach(function (t) { if (t.getAttribute("aria-selected") !== "true") t.tabIndex = -1; });

  document.querySelectorAll("[data-tab-link]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      selectTab(el.dataset.tabLink, true);
    });
  });

  /* ---------- toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2600);
  }

  /* ---------- copy ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        resolve();
      } catch (err) { reject(err); }
    });
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText(btn.dataset.copy).then(function () {
        showToast("번호를 복사했습니다. " + btn.dataset.copy);
      }).catch(function () {
        showToast("복사가 되지 않았습니다. 번호를 길게 눌러 복사해 주세요.");
      });
    });
  });

  /* ---------- inquiry form ---------- */
  var form = document.getElementById("inquiryForm");
  var status = document.getElementById("formStatus");
  var PHONE = "01054786554";

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function buildMessage() {
    var name = val("f-name");
    var phone = val("f-phone");
    var program = val("f-program");
    var age = val("f-age");
    var level = val("f-level");
    var memo = val("f-memo");

    var lines = [];
    lines.push("[용평인터스키팀 시즌강습 문의]");
    lines.push("· 이름: " + (name || "-"));
    lines.push("· 연락처: " + (phone || "-"));
    lines.push("· 관심 프로그램: " + (program || "-"));
    if (age) lines.push("· 연령: " + age);
    if (level) lines.push("· 실력: " + level);
    if (memo) lines.push("· 문의 내용: " + memo);
    lines.push("");
    lines.push("홈페이지 문의 양식으로 작성했습니다.");
    return lines.join("\n");
  }

  function validate() {
    var name = val("f-name");
    var phone = val("f-phone");
    if (!name) { setStatus("이름을 입력해 주세요.", true); document.getElementById("f-name").focus(); return false; }
    if (!phone) { setStatus("연락처를 입력해 주세요.", true); document.getElementById("f-phone").focus(); return false; }
    return true;
  }

  function setStatus(msg, isErr) {
    status.textContent = msg;
    status.classList.toggle("err", !!isErr);
  }

  var btnCopy = document.getElementById("btnCopyMsg");
  var btnSms = document.getElementById("btnSms");

  if (btnCopy) {
    btnCopy.addEventListener("click", function () {
      if (!validate()) return;
      var msg = buildMessage();
      copyText(msg).then(function () {
        setStatus("문의 문구를 복사했습니다. 문자앱에 붙여넣어 보내 주세요.", false);
        showToast("문의 문구를 복사했습니다.");
      }).catch(function () {
        setStatus("복사가 되지 않았습니다. 아래 '문자앱 열기'를 이용해 주세요.", true);
      });
    });
  }

  if (btnSms) {
    btnSms.addEventListener("click", function () {
      if (!validate()) return;
      var body = encodeURIComponent(buildMessage());
      setStatus("문자앱을 엽니다. 내용을 확인하고 전송해 주세요.", false);
      window.location.href = "sms:" + PHONE + "?body=" + body;
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
})();
