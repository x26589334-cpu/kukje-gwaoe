/* 국제학교전문과외 — 화면 동작 (메뉴·신청폼·FAQ·탭·검색·뉴스 목록)
   글·문구는 전부 HTML 에 있다. 이 파일은 "누르면 움직이는 것"만 맡는다.
   이 파일을 고치면 HTML 의 site.js?v= 숫자를 올린다. */
(function () {
  "use strict";

  /* ───── 설정: 상담 신청·방문 알림이 가는 곳 ───── */
  var ENDPOINT =
    "https://script.google.com/macros/s/AKfycbwOqTTLkqZ_frFyT6N0QcjYZT3jsG0puhq9wRmrQSPxhFgn0fXET3AoGVj4PiHMNHcg/exec";
  var SITE = "국제학교전문과외";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function cls(el, remove, add) {
    remove.split(" ").forEach(function (c) { if (c) el.classList.remove(c); });
    add.split(" ").forEach(function (c) { if (c) el.classList.add(c); });
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function post(data) {
    return fetch(ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(data),
    });
  }
  function smoothTo(hash) {
    var t;
    try { t = document.querySelector(hash); } catch (e) { t = null; }
    if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    return !!t;
  }

  /* ───── 1. 상단 메뉴 ───── */
  function initNav() {
    var nav = $("nav");
    if (!nav) return;

    function onScroll() {
      if (window.scrollY > 60 || nav.hasAttribute("data-solid")) cls(nav, "bg-transparent", "bg-foreground-950/95 backdrop-blur-md shadow-lg");
      else cls(nav, "bg-foreground-950/95 backdrop-blur-md shadow-lg", "bg-transparent");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var mBtn = $('button[aria-label="메뉴"]', nav);
    var mPanel = $("[data-mobile-panel]", nav);
    function setMobile(open) {
      if (!mPanel) return;
      mPanel.style.display = open ? "" : "none";
      var i = $("i", mBtn);
      if (i) i.className = open ? "ri-close-line text-xl" : "ri-menu-line text-xl";
      if (open) loadLatest();
    }
    if (mBtn) mBtn.addEventListener("click", function () { setMobile(mPanel.style.display === "none"); });

    var nBtn = $("[data-news-toggle]", nav);
    var nPanel = $("[data-news-panel]", nav);
    function setNews(open) {
      if (!nPanel) return;
      nPanel.style.display = open ? "" : "none";
      var i = $("i", nBtn);
      if (i) i.classList.toggle("rotate-180", open);
      if (open) loadLatest();
    }
    if (nBtn) {
      nBtn.addEventListener("click", function () { setNews(nPanel.style.display === "none"); });
      document.addEventListener("mousedown", function (e) {
        if (!nBtn.parentElement.contains(e.target)) setNews(false);
      });
    }

    // 최신 뉴스 4편은 뉴스 목록(/news)에서 읽어 온다 — 글을 추가하면 메뉴도 자동으로 바뀐다
    var latestLoaded = false;
    function loadLatest() {
      if (latestLoaded) return;
      latestLoaded = true;
      fetch("/news")
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, "text/html");
          var items = $$("article[data-href]", doc).slice(0, 4).map(function (a) {
            var img = $("img", a), cat = $("span", a), date = $$("span", a)[1], h = $("h3", a);
            return {
              href: a.getAttribute("data-href"),
              image: img ? img.getAttribute("src") : "",
              category: cat ? cat.textContent : "",
              date: date ? date.textContent : "",
              title: h ? h.textContent : "",
            };
          });
          var d = $("[data-news-latest]", nav);
          if (d) d.innerHTML = items.map(function (n) {
            return '<a href="' + esc(n.href) + '" class="block w-full p-3 text-left hover:bg-background-50/5 transition cursor-pointer">' +
              '<span class="inline-block rounded-full bg-primary-500/20 text-primary-400 text-xs font-bold px-2 py-0.5 mb-1">' + esc(n.category) + "</span>" +
              '<p class="text-sm text-background-100 font-medium line-clamp-2 leading-snug">' + esc(n.title) + "</p>" +
              '<p class="text-xs text-background-400 mt-1">' + esc(n.date) + "</p></a>";
          }).join("");
          var m = $("[data-mobile-latest]", nav);
          if (m) m.innerHTML = items.map(function (n) {
            return '<a href="' + esc(n.href) + '" class="w-full flex gap-3 rounded-lg px-3 py-2 text-left hover:bg-background-50/5 transition cursor-pointer">' +
              '<img src="' + esc(n.image) + '" alt="' + esc(n.title) + '" class="w-10 h-10 rounded-lg object-cover shrink-0">' +
              '<div class="flex-1 min-w-0"><p class="text-xs text-background-100 font-medium line-clamp-2 leading-snug">' + esc(n.title) + "</p>" +
              '<p class="text-xs text-background-400 mt-0.5">' + esc(n.date) + "</p></div></a>";
          }).join("");
        })
        .catch(function () { latestLoaded = false; });
    }

    // 같은 화면 안 이동(#about 등)은 부드럽게
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var h = a.getAttribute("href");
      if (h.length > 1 && smoothTo(h)) {
        e.preventDefault();
        history.replaceState(null, "", h);
        setMobile(false);
        setNews(false);
      }
    });
    if (location.hash) setTimeout(function () { smoothTo(location.hash); }, 50);
  }

  /* ───── 2. 누르면 이동하는 카드 (뉴스 카드·슬라이드) ───── */
  function initCards() {
    document.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      if (e.target.closest("a,button")) return;
      var c = e.target.closest("[data-href]");
      if (c) location.href = c.getAttribute("data-href");
    });
  }

  /* ───── 3. 메인 첫 화면의 과목 선택 창 ───── */
  function initModal() {
    var modal = $("[data-modal]");
    if (!modal) return;
    var subject = "", grade = "";
    var ON = "border-foreground-950 bg-foreground-950 text-primary-500";
    var OFF = "border-background-300 bg-background-50 text-foreground-900 hover:border-foreground-950";

    function step(n) {
      $$("[data-step]", modal).forEach(function (s) {
        s.style.display = s.getAttribute("data-step") === String(n) ? "" : "none";
      });
    }
    function close() { modal.style.display = "none"; }
    function err(msg) {
      var e = $("[data-modal-error]", modal);
      e.textContent = msg;
      e.style.display = msg ? "" : "none";
    }
    function paintGrades() {
      $$("[data-grade]", modal).forEach(function (b) {
        if (b.getAttribute("data-grade") === grade) cls(b, OFF, ON); else cls(b, ON, OFF);
      });
    }

    modal.addEventListener("click", function (e) {
      if (e.target === modal) return close();
      var t = e.target.closest("[data-modal-close],[data-subject],[data-grade],[data-modal-back]");
      if (!t) return;
      if (t.hasAttribute("data-modal-close")) close();
      else if (t.hasAttribute("data-subject")) {
        subject = t.getAttribute("data-subject");
        $("[data-modal-subject]", modal).textContent = subject;
        step(2);
      } else if (t.hasAttribute("data-grade")) {
        grade = t.getAttribute("data-grade");
        paintGrades();
      } else if (t.hasAttribute("data-modal-back")) {
        grade = ""; paintGrades(); err(""); step(1);
      }
    });

    var form = $("form", modal);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!grade) return err("학년을 선택해주세요.");
      var name = form.elements.name.value.trim();
      var phone = form.elements.phone.value.trim();
      var note = form.elements.note.value.trim();
      if (!name || !phone) return err("학생 이름과 연락처를 입력해주세요.");
      err("");
      post({ site: SITE, name: name, phone: phone, grade: grade, subject: subject, message: note || "(없음)" })
        .catch(function () {});
      step(3);
    });
  }

  /* ───── 4. 신청폼 (메인 #apply-form · 상담 #contact-form · 모의수업 #trial-form) ───── */
  function initForms() {
    $$("form[data-readdy-form]").forEach(function (form) {
      var btn = $('button[type="submit"]', form);
      var btnText = btn ? btn.textContent : "";
      var box = null;

      function show(kind, msg) {
        if (!box) {
          box = document.createElement("div");
          box.setAttribute("role", "status");
          form.appendChild(box);
        }
        box.className = "rounded-lg px-4 py-3 text-sm font-medium " +
          (kind === "success" ? "bg-accent-100 text-accent-900" : "bg-secondary-100 text-secondary-900");
        box.textContent = msg;
      }
      function busy(on) {
        if (!btn) return;
        btn.disabled = on;
        btn.textContent = on ? "전송 중..." : btnText;
      }
      function val(n) { return form.elements[n] && form.elements[n].value ? String(form.elements[n].value).trim() : ""; }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var fd = new FormData(form);
        var honeypot = String(fd.get("website_alt") || "").trim();
        var name = val("name"), phone = val("phone"), grade = val("grade"), note = val("note");
        var subjects = fd.getAll("subjects").map(String);

        if (note.length > 500) return show("error", "문의 내용은 500자 이내로 작성해주세요.");
        if (!name || !phone || !grade) return show("error", "이름, 연락처, 학년은 필수 입력입니다.");

        var okMsg = form.getAttribute("data-success") || "신청이 접수되었습니다. 곧 연락드리겠습니다.";
        busy(true);

        if (honeypot) { // 로봇은 조용히 성공 처리
          setTimeout(function () { busy(false); show("success", "신청이 접수되었습니다. 곧 연락드리겠습니다."); form.reset(); }, 600);
          return;
        }

        var message = note || "(없음)";
        if (form.elements.address) message = "[주소: " + (val("address") || "-") + "] " + message;
        if (form.elements.preferred_date)
          message = "[희망일: " + (val("preferred_date") || "-") + " " + (val("preferred_time") || "-") + "] " + message;

        post({ site: SITE, name: name, phone: phone, grade: grade, subject: subjects.join(", "), message: message })
          .then(function () { busy(false); show("success", okMsg); form.reset(); })
          .catch(function () { busy(false); show("error", "일시적인 오류입니다. 잠시 후 다시 시도해주세요."); });
      });
    });
  }

  /* ───── 5. 자주 묻는 질문: 분류 버튼 + 펼치기 ───── */
  function initFaq() {
    var sec = $("#faq");
    if (!sec) return;
    var wraps = $$("div.mt-8", sec);
    var catBtns = wraps[0] ? $$("button", wraps[0]) : [];
    var items = wraps[1] ? Array.prototype.slice.call(wraps[1].children) : [];
    var ON = "bg-primary-500 text-foreground-950";
    var OFF = "bg-background-50 text-foreground-600 border border-background-300/70 hover:border-primary-400";

    function setOpen(item, open) {
      var body = item.children[1], icon = $("button > i", item);
      if (body) cls(body, open ? "max-h-0" : "max-h-96", open ? "max-h-96" : "max-h-0");
      if (icon) cls(icon, open ? "ri-arrow-down-s-line" : "ri-arrow-up-s-line", open ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line");
    }
    function isOpen(item) { return item.children[1] && item.children[1].classList.contains("max-h-96"); }

    items.forEach(function (item) {
      var b = $("button", item);
      if (b) b.addEventListener("click", function () {
        var was = isOpen(item);
        items.forEach(function (o) { setOpen(o, false); });
        setOpen(item, !was);
      });
    });

    catBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.textContent.trim();
        catBtns.forEach(function (b) { if (b === btn) cls(b, OFF, ON); else cls(b, ON, OFF); });
        var first = true;
        items.forEach(function (item) {
          var chip = $("button span span", item);
          var show = cat === "전체" || (chip && chip.textContent.trim() === cat);
          item.style.display = show ? "" : "none";
          setOpen(item, show && first);
          if (show) first = false;
        });
      });
    });
  }

  /* ───── 6. 수업중인 학교: 지역 탭 ───── */
  function initTabs() {
    var ON = "border-primary-500 bg-primary-500 text-foreground-950";
    var OFF = "border-background-300 bg-background-100 text-foreground-800 hover:border-primary-400 hover:bg-primary-50";
    $$("[data-tabs]").forEach(function (box) {
      var btns = $$("[data-tab]", box), panels = $$("[data-panel]", box);
      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var code = btn.getAttribute("data-tab");
          btns.forEach(function (b) { if (b === btn) cls(b, OFF, ON); else cls(b, ON, OFF); });
          panels.forEach(function (p) { p.style.display = p.getAttribute("data-panel") === code ? "" : "none"; });
        });
      });
    });
  }

  /* ───── 7. 합격 사례: 검색 + 대학 누르면 모아보기 ───── */
  function initResults() {
    var sec = $("#success");
    if (!sec) return;
    var input = $('input[type="text"]', sec);
    var cards = $$("article", sec);
    if (!input || !cards.length) return;
    var grid = cards[0].parentElement;
    var inputWrap = input.parentElement, searchBox = inputWrap.parentElement;
    var uniBtns = $$("button", sec.lastElementChild);

    var data = cards.map(function (c) {
      var chips = $$(":scope > div:first-child > span", c);
      var t = function (el) { return el ? el.textContent.trim() : ""; };
      var uni = t(chips[3]);
      var hay = [t(chips[0]), t(chips[2]), uni, t($("p.mt-5", c)), t($("p.italic", c)), t(c.lastElementChild)]
        .join("\n").toLowerCase();
      return { el: c, uni: uni, hay: hay };
    });
    var unis = [];
    data.forEach(function (d) { if (unis.indexOf(d.uni) < 0) unis.push(d.uni); });

    var selected = null;
    var clearBtn, related, chipRow, count, empty;

    function make(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
    function setUni(u) {
      if (selected === u) selected = null;
      else { selected = u; input.value = ""; }
      render();
    }
    function clearAll() { input.value = ""; selected = null; render(); }

    function render() {
      var q = input.value.trim().toLowerCase();
      var n = 0;
      data.forEach(function (d) {
        var ok = (!selected || d.uni === selected) && (!q || d.hay.indexOf(q) >= 0);
        d.el.style.display = ok ? "" : "none";
        if (ok) n++;
      });

      // 검색어 지우기 버튼
      if (input.value && !clearBtn) {
        clearBtn = make('<button type="button" aria-label="검색어 지우기" class="absolute right-3 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-background-200 text-foreground-500 hover:bg-background-300 transition cursor-pointer"><i class="ri-close-line text-sm"></i></button>');
        clearBtn.addEventListener("click", function () { input.value = ""; render(); });
        inputWrap.appendChild(clearBtn);
      }
      if (clearBtn) clearBtn.style.display = input.value ? "" : "none";

      // 관련 대학
      if (related) { related.remove(); related = null; }
      var rel = q ? unis.filter(function (u) { return u.toLowerCase().indexOf(q) >= 0; }) : [];
      if (rel.length) {
        related = make('<div class="mt-3 flex flex-wrap items-center justify-center gap-2"><span class="text-xs text-foreground-500 font-medium whitespace-nowrap">관련 대학:</span></div>');
        rel.forEach(function (u) {
          var b = make('<button type="button" class="inline-flex items-center gap-1 rounded-full border border-primary-300 bg-primary-100 px-2.5 py-1 text-xs font-bold text-primary-700 hover:bg-primary-200 transition cursor-pointer whitespace-nowrap">' + esc(u) + ' <i class="ri-arrow-right-line"></i></button>');
          b.addEventListener("click", function () { setUni(u); });
          related.appendChild(b);
        });
        searchBox.appendChild(related);
      }

      // 고른 대학 표시
      if (chipRow) { chipRow.remove(); chipRow = null; }
      if (selected) {
        chipRow = make('<div class="mt-6 flex items-center justify-center gap-2"><span class="inline-flex items-center gap-1 rounded-full bg-primary-500 px-4 py-2 text-sm font-bold text-foreground-950"><i class="ri-map-pin-2-fill"></i> ' + esc(selected) + '</span><button type="button" class="inline-flex items-center gap-1 rounded-full bg-background-200 px-3 py-2 text-xs font-bold text-foreground-600 hover:bg-background-300 transition cursor-pointer whitespace-nowrap"><i class="ri-close-line"></i> 전체 보기</button></div>');
        $("button", chipRow).addEventListener("click", clearAll);
        grid.parentElement.insertBefore(chipRow, grid);
      }

      // 결과 수
      if (count) { count.remove(); count = null; }
      if (q || selected) {
        count = make('<p class="mt-4 text-center text-sm text-foreground-500">검색 결과: <strong class="text-foreground-950">' + n + "</strong>건</p>");
        grid.parentElement.insertBefore(count, grid);
      }

      // 결과 없음
      if (empty) { empty.remove(); empty = null; }
      if (n === 0) {
        empty = make('<div class="mt-12 text-center py-16"><div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-background-100"><i class="ri-search-line text-3xl text-foreground-400"></i></div><p class="mt-5 text-lg font-medium text-foreground-700">검색 결과가 없습니다</p><p class="mt-2 text-sm text-foreground-500">다른 키워드로 다시 검색해보세요</p><button type="button" class="mt-5 inline-flex items-center gap-2 rounded-full bg-foreground-950 px-6 py-3 text-sm font-bold text-primary-500 hover:bg-foreground-900 transition cursor-pointer whitespace-nowrap"><i class="ri-refresh-line"></i> 전체 보기</button></div>');
        $("button", empty).addEventListener("click", clearAll);
        grid.parentElement.insertBefore(empty, grid.nextSibling);
      }

      // 대학 버튼 색
      var ACTIVE = "border-primary-500 bg-primary-500 text-foreground-950";
      var HAS = "border-background-300 bg-background-50 text-foreground-800 hover:border-primary-400 hover:bg-primary-50";
      var NONE = "border-background-200 bg-background-100 text-foreground-400";
      uniBtns.forEach(function (b) {
        var u = b.textContent.trim(), i = $("i", b);
        var has = unis.indexOf(u) >= 0, act = selected === u;
        cls(b, ACTIVE + " " + HAS + " " + NONE, act ? ACTIVE : has ? HAS : NONE);
        if (i) i.className = act ? "ri-map-pin-2-fill text-foreground-950" : has ? "ri-map-pin-2-line text-primary-500" : "ri-map-pin-2-line text-foreground-400";
      });
    }

    input.addEventListener("input", function () { if (selected) selected = null; render(); });
    uniBtns.forEach(function (b) { b.addEventListener("click", function () { setUni(b.textContent.trim()); }); });
  }

  /* ───── 8. 뉴스 목록: 최신 기사 넘기기 + 분류 ───── */
  function initNews() {
    var track = $("[data-news-track]");
    if (track) {
      var total = track.children.length, cur = 0;
      var dots = $$('button[aria-label^="슬라이드"]');
      var go = function (i) {
        cur = (i + total) % total;
        track.style.transform = "translateX(-" + cur * 100 + "%)";
        dots.forEach(function (d, k) {
          if (k === cur) cls(d, "w-2 bg-white/60 hover:bg-white", "w-6 bg-primary-500");
          else cls(d, "w-6 bg-primary-500", "w-2 bg-white/60 hover:bg-white");
        });
      };
      var prev = $('button[aria-label="이전"]'), next = $('button[aria-label="다음"]');
      if (prev) prev.addEventListener("click", function () { go(cur - 1); });
      if (next) next.addEventListener("click", function () { go(cur + 1); });
      dots.forEach(function (d, k) { d.addEventListener("click", function () { go(k); }); });
    }

    var filter = $("[data-news-filter]");
    if (filter) {
      var btns = $$("button", filter);
      var cards = $$("article[data-href]");
      var ON = "bg-primary-500 text-foreground-950";
      var OFF = "bg-background-100 text-foreground-800 hover:bg-background-200";
      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var cat = btn.textContent.trim();
          btns.forEach(function (b) { if (b === btn) cls(b, OFF, ON); else cls(b, ON, OFF); });
          cards.forEach(function (c) {
            var chip = $("span", c);
            c.style.display = cat === "전체" || (chip && chip.textContent.trim() === cat) ? "" : "none";
          });
        });
      });
    }
  }

  /* ───── 9. 방문 알림 (방문 직후 1번 + 30초 머물면 1번) ───── */
  function initVisit() {
    if (navigator.webdriver) return;
    function source() {
      var utm = new URLSearchParams(location.search).get("utm_source");
      if (utm) return utm;
      if (document.referrer) {
        try { return new URL(document.referrer).hostname; } catch (e) { return document.referrer; }
      }
      return "다이렉트";
    }
    function device() {
      var ua = navigator.userAgent;
      var mobile = /Mobi|Android|iPhone|iPad/i.test(ua);
      var os = /Android/i.test(ua) ? "안드로이드" : /iPhone|iPad|iPod/i.test(ua) ? "iOS" : /Windows/i.test(ua) ? "Windows" : /Mac/i.test(ua) ? "Mac" : "기타";
      return (mobile ? "모바일" : "데스크톱") + "(" + os + ")";
    }
    function send(stage, extra) {
      var p = {
        type: "visit_alert", stage: stage, site: SITE, title: document.title,
        path: location.pathname + location.search, source: source(), device: device(),
        ts: new Date().toISOString(),
      };
      for (var k in extra) p[k] = extra[k];
      post(p).catch(function () {});
    }
    fetch("https://get.geojs.io/v1/ip/geo.json")
      .then(function (r) { return r.json(); })
      .then(function (g) { return (g && (g.city || g.region)) || ""; })
      .catch(function () { return ""; })
      .then(function (loc) {
        send("visit", { location: loc });
        var elapsed = 0, last = Date.now();
        var timer = setInterval(function () {
          if (document.visibilityState === "visible") elapsed += (Date.now() - last) / 1000;
          last = Date.now();
          if (elapsed >= 30) {
            clearInterval(timer);
            send("interest", { location: loc, duration: Math.round(elapsed) });
          }
        }, 2000);
        document.addEventListener("visibilitychange", function () { last = Date.now(); });
      });
  }

  function start() {
    [initNav, initCards, initModal, initForms, initFaq, initTabs, initResults, initNews, initVisit].forEach(function (f) {
      try { f(); } catch (e) { if (window.console) console.error(e); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
