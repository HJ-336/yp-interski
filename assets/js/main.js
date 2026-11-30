/* 용평인터스키팀 26/27 시즌강습 안내 — interactions */
(function () {
  "use strict";

  /* ---------- nav : scroll state ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (window.scrollY > 8) nav.style.backgroundColor = "rgba(255,255,255,0.97)";
    else nav.style.backgroundColor = "rgba(255,255,255,0.72)";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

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
