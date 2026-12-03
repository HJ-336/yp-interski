/* 용평인터스키팀 26/27 시즌강습 안내 — interactions */
(function () {
  "use strict";

  /* ---------- nav : glass over hero, solid after ---------- */
  var nav = document.getElementById("nav");
  var heroEl = document.getElementById("hero");
  var activePage = "home";
  function onScroll() {
    var solid = activePage !== "home" || (heroEl ? heroEl.getBoundingClientRect().bottom < 88 : window.scrollY > 80);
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
    /* pos의 Y값은 사진마다 인물 위치에 맞춰 개별 조정한 값이다.
       히어로는 상단 헤더 아래 ~ 하단 지표 위가 실제로 보이는 구간이라,
       인물 얼굴이 히어로 높이의 40~50%에 오도록 사진별로 맞췄다.
       (Y값이 클수록 사진 아래쪽이 화면으로 올라온다) */
    var MEDIA = [
      { s: "p01", pos: "center 64%" },   /* 단체 정면, 인물이 사진 중하단 */
      { s: "p02", pos: "center 58%" },
      { s: "clip01", v: 1, dur: 7.6, pos: "center 50%" },
      { s: "p03", pos: "center 66%" },   /* 아이들·강사가 하단에 크게 */
      { s: "p04", pos: "center 41%" },
      { s: "p05", pos: "center 51%" },   /* 다섯 명 얼굴이 사진 중앙 */
      { s: "p06", pos: "center 14%" },   /* 근접 촬영, 얼굴이 위쪽 */
      { s: "p07", pos: "center 58%" },
      { s: "p08", pos: "center 24%" },
      { s: "p09", pos: "center 51%" },   /* 서 있는 줄이 중앙, 무릎 앉은 줄은 아래 */
      { s: "p10", pos: "center 93%" },   /* 단체가 사진 맨 아래 */
      { s: "p11", pos: "center 38%" },
      { s: "p12", pos: "center 50%" },   /* 파노라마: 세로 크롭 없음 */
      { s: "p13", pos: "center 0%" },
      { s: "p14", pos: "center 47%" },
      { s: "clip02", v: 1, dur: 9.1, pos: "center 54%" }, /* 횃불 야간 */
      { s: "p15", pos: "center 23%" },
      { s: "p16", pos: "center 72%" },   /* 깃발 든 아이들이 사진 하단 */
      { s: "p17", pos: "center 36%" },
      { s: "p18", pos: "center 28%" }
    ];

    /* 매번 같은 순서가 아니라 무작위 순서로 재생 (Fisher-Yates) */
    (function shuffle(list) {
      for (var i = list.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = list[i];
        list[i] = list[j];
        list[j] = t;
      }
    })(MEDIA);

    var N = MEDIA.length;
    var BASE = "assets/media/hero/";
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var layers = [];
    var current = -1;
    var zTop = 0;
    var timer = null;
    var paused = false;

    /* 첫 슬라이드가 정해졌으니 그 사진을 뒤쪽 포스터에도 깔아 깜빡임을 없앤다 */
    var poster = box.parentNode && box.parentNode.querySelector(".hero-poster");
    if (poster) {
      var first = MEDIA[0];
      poster.style.objectPosition = first.pos;
      if (first.v) {
        poster.removeAttribute("srcset");
        poster.src = BASE + first.s + ".jpg";
      } else {
        poster.srcset = BASE + first.s + "-m.jpg 900w, " + BASE + first.s + ".jpg 1920w";
        poster.src = BASE + first.s + ".jpg";
      }
    }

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

    function show(i, instant) {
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
      if (instant) {
        /* 첫 장은 페이드 없이 바로 — 포스터에서 자연스럽게 이어지도록 */
        el.style.transition = "none";
      }
      el.classList.add("is-active");
      if (instant) {
        void el.offsetWidth;
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { el.style.transition = ""; });
        });
      }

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

    show(0, true);
  })();

  /* ---------- mobile menu ---------- */
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("mobileMenu");
  function closeMenu() {
    menu.classList.remove("open");
    document.body.classList.remove("menu-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "메뉴 열기");
  }
  toggle.addEventListener("click", function () {
    var open = !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });

  /* 하위 메뉴 아코디언 — 한 번에 한 그룹만 펼침 */
  var mmParents = Array.prototype.slice.call(menu.querySelectorAll(".mm-parent"));
  mmParents.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.parentElement;
      var willOpen = !item.classList.contains("open");
      mmParents.forEach(function (other) {
        if (other === btn) return;
        other.parentElement.classList.remove("open");
        other.setAttribute("aria-expanded", "false");
      });
      item.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
  });

  menu.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { closeMenu(); });
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 834) closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) closeMenu();
  });
  /* 메뉴 바깥을 누르면 닫기 */
  document.addEventListener("click", function (e) {
    if (!menu.classList.contains("open")) return;
    if (menu.contains(e.target) || toggle.contains(e.target)) return;
    closeMenu();
  });

  /* ---------- page router (hash) ---------- */
  var PAGES = {
    home: "용평인터스키팀 | 2026–27 시즌강습 안내",
    adult: "성인시즌강습 | 용평인터스키팀",
    junior: "주니어시즌강습 | 용평인터스키팀",
    premium: "프리미엄 레슨쿠폰 | 용평인터스키팀",
    race: "시합대비반 · 풀데이반 | 용평인터스키팀",
    "race-special": "시합특강반 | 용평인터스키팀",
    team: "코치진 | 용평인터스키팀",
    contact: "문의하기 · 오시는 길 | 용평인터스키팀"
  };
  var pageEls = {};
  Array.prototype.slice.call(document.querySelectorAll(".page[data-page]")).forEach(function (p) {
    pageEls[p.dataset.page] = p;
  });
  /* 예전 원페이지 주소로 들어온 링크를 새 페이지로 연결 */
  var LEGACY = {
    top: "home", hero: "home", programs: "home", "programs-nav": "home", media: "home",
    "programs-adult": "adult", "programs-junior": "junior",
    "programs-premium": "premium", "programs-race": "race",
    "team-loc": "contact"
  };
  var currentPage = null;

  function pageOf(el) {
    while (el && el.nodeType === 1) {
      if (el.dataset && el.dataset.page) return el.dataset.page;
      el = el.parentElement;
    }
    return null;
  }

  function setActive(name) {
    Array.prototype.slice.call(document.querySelectorAll("[data-route]")).forEach(function (a) {
      if (a.getAttribute("data-route") === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    Array.prototype.slice.call(document.querySelectorAll(".nav-item[data-group]")).forEach(function (item) {
      item.classList.toggle("is-active", !!item.querySelector('[data-route="' + name + '"]'));
    });
  }

  function showPage(name) {
    if (!pageEls[name]) name = "home";
    if (currentPage === name) return;
    Object.keys(pageEls).forEach(function (k) {
      var p = pageEls[k];
      var on = k === name;
      p.hidden = !on;
      p.classList.remove("is-entering");
      if (on) {
        void p.offsetWidth;
        p.classList.add("is-entering");
        Array.prototype.slice.call(p.querySelectorAll(".reveal")).forEach(function (el) { el.classList.add("in"); });
      }
    });
    currentPage = name;
    activePage = name;
    document.title = PAGES[name] || PAGES.home;
    document.body.setAttribute("data-page", name);
    setActive(name);
    if (nav) nav.classList.toggle("is-solid", name !== "home");
    closeDropdowns();
  }

  function scrollToEl(el, smooth) {
    if (!el) return;
    var offset = (nav ? nav.offsetHeight : 56) + 16;
    var y = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth ? "smooth" : "instant" });
  }

  function closeDropdowns() {
    Array.prototype.slice.call(document.querySelectorAll(".nav-item.open")).forEach(function (item) {
      item.classList.remove("open");
      var btn = item.querySelector(".nav-link");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function route(hash, initial) {
    var raw = String(hash || "").replace(/^#/, "");
    var name = "home";
    var target = null;
    if (pageEls[raw]) {
      name = raw;
    } else if (LEGACY[raw]) {
      name = LEGACY[raw];
      if (raw === "team-loc") target = document.getElementById("contact-loc");
    } else if (raw) {
      var el = document.getElementById(raw);
      if (el) {
        name = pageOf(el) || "home";
        target = el;
      }
    }
    var samePage = currentPage === name;
    showPage(name);
    if (target) {
      if (samePage) {
        scrollToEl(target, true);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { scrollToEl(target, false); });
        });
      }
    } else if (!samePage) {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (raw && pageEls[raw]) {
      /* 지금 보고 있는 페이지의 메뉴·로고를 다시 누를 때는 그 페이지 맨 위로 */
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (menu.classList.contains("open")) closeMenu();
    void initial;
  }

  window.addEventListener("hashchange", function () { route(location.hash, false); });

  /* PC 상단 드롭다운 — 클릭·키보드로도 열고 닫기 */
  Array.prototype.slice.call(document.querySelectorAll(".nav-item[data-group]")).forEach(function (item) {
    var btn = item.querySelector(".nav-link");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var open = !item.classList.contains("open");
      closeDropdowns();
      item.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".nav-item")) return;
    closeDropdowns();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDropdowns();
  });

  /* 첫 진입 : 주소의 해시에 맞는 페이지만 표시 */
  route(location.hash, true);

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

  /* ---------- 코치 프로필 사진 크게 보기 ---------- */
  (function coachPhoto() {
    var lb = document.getElementById("coachLightbox");
    if (!lb) return;
    var lbImg = document.getElementById("coachLightboxImg");
    var lbCap = document.getElementById("coachLightboxCaption");
    var lastFocus = null;

    function open(btn) {
      var src = btn.getAttribute("data-photo");
      if (!src) return;
      var thumb = btn.querySelector("img");
      lastFocus = btn;
      lbImg.src = src;
      if (thumb) lbImg.alt = thumb.alt;
      lbCap.textContent = btn.getAttribute("data-photo-caption") || "";
      lb.hidden = false;
      document.body.classList.add("is-locked");
      var closeBtn = lb.querySelector(".lightbox-close");
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      lb.hidden = true;
      document.body.classList.remove("is-locked");
      if (lastFocus) lastFocus.focus();
      lastFocus = null;
    }

    Array.prototype.slice.call(document.querySelectorAll("[data-photo]")).forEach(function (btn) {
      btn.addEventListener("click", function () { open(btn); });
    });

    lb.addEventListener("click", function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute("data-lightbox-close")) close();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lb.hidden) close();
    });
  })();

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
