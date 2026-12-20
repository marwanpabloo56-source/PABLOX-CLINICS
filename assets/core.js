/* PABLOX clinics demo core */
(function () {
  "use strict";

  /* ---------- nav ---------- */
  var nav = document.querySelector(".nav");
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("on", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  var burger = document.querySelector(".burger");
  var links = document.querySelector(".nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      links.classList.toggle("open");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  /* ---------- reveal ---------- */
  var revealEls = [].slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* ---------- counters ---------- */
  var counters = [].slice.call(document.querySelectorAll("[data-count]"));
  var runCounter = function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 1400;
    var t0 = null;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      el.textContent = val.toLocaleString("en-US") + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            runCounter(en.target);
            cio.unobserve(en.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) {
      cio.observe(el);
    });
  }

  /* ---------- hero parallax ---------- */
  var shot = document.querySelector(".hero-media .shot img");
  if (shot && window.matchMedia("(min-width: 900px)").matches) {
    window.addEventListener(
      "scroll",
      function () {
        var y = Math.min(window.scrollY, 600);
        shot.style.transform = "scale(1.06) translateY(" + y * 0.05 + "px)";
      },
      { passive: true }
    );
  }

  /* ---------- assistant ---------- */
  function bootBot() {
  var cfg = window.BOT;
  if (!cfg) return;

  var bot = document.getElementById("bot");
  var openBtn = document.getElementById("botBtn");
  var closeBtn = document.getElementById("botX");
  var body = document.getElementById("botBody");
  var form = document.getElementById("botForm");
  var input = document.getElementById("botInput");
  var chipsBox = document.getElementById("botChips");
  if (!bot || !body) return;

  var sub = bot.querySelector(".bot-top small");
  if (sub) sub.textContent = "ديمو PABLOX — مش العيادة";

  var started = false;
  var state = { mode: "idle", name: "", phone: "", service: "" };

  function norm(s) {
    return (s || "")
      .replace(/[\u064B-\u0652\u0670]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function el(tag, cls, html) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  }

  function scrollDown() {
    body.scrollTop = body.scrollHeight;
  }

  function addBot(html) {
    var m = el("div", "msg bot-m", html);
    body.appendChild(m);
    scrollDown();
    return m;
  }

  function addMe(text) {
    body.appendChild(el("div", "msg me", text));
    scrollDown();
  }

  function typing(cb, delay) {
    var t = el("div", "typing", "<i></i><i></i><i></i>");
    body.appendChild(t);
    scrollDown();
    setTimeout(function () {
      t.remove();
      cb();
    }, delay || 750);
  }

  var MED_WORDS = ["الم", "وجع", "بيوجعني", "وجعني", "مغص", "صداع", "سخونيه", "سخونة",
    "حراره", "حرارة", "تورم", "ورم", "نزيف", "صديد", "التهاب", "حساسيه", "حساسية",
    "طفح", "بثور", "حكه", "حكة", "تشخيص", "اعراض", "أعراض", "دوخه", "دوخة", "تنميل",
    "رعشه", "رعشة", "اسهال", "إسهال", "قيء", "كسر", "جرح", "خراج", "طوارئ", "بيسيل",
    "بيحرقني", "تعبان", "مش قادر", "حبوب", "كلف", "تصبغات", "ضرسي", "سناني"];

  function hasWord(n, w) {
    return (" " + n + " ").indexOf(" " + norm(w) + " ") > -1;
  }

  function isMedical(n) {
    for (var i = 0; i < MED_WORDS.length; i++) {
      if (hasWord(n, MED_WORDS[i])) return true;
    }
    return false;
  }

  var PRICE_RE = /(بكام|سعر|اسعار|كام|تكلفه|price)/;

  function answerFor(text) {
    var n = norm(text);
    var best = null;
    var bestScore = 0;
    (cfg.kb || []).forEach(function (item) {
      var score = 0;
      item.k.forEach(function (k) {
        if (n.indexOf(norm(k)) > -1) score += norm(k).length;
      });
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });
    return bestScore > 0 ? best : null;
  }

  var DEMO_LINE = "ده <b>ديمو</b> — الحجز الحقيقي بيتفعل بعد الاتفاق.<br>للتواصل مع PABLOX: <b>0114 491 2455</b>";

  function startBooking() {
    typing(function () {
      addBot(DEMO_LINE);
    }, 600);
  }

  function handle(text) {
    var n = norm(text);

    if (state.mode === "idle" && isMedical(n) && !PRICE_RE.test(n)) {
      typing(function () {
        addBot(
          "ده <b>ديمو</b> — المساعد مش بيجاوب على أي أسئلة عن أعراض أو تشخيص.<br>" +
            "للأسئلة الطبية كلّم العيادة نفسها.<br>" +
            "ده ديمو — للتواصل مع PABLOX: <b>0114 491 2455</b>"
        );
      }, 600);
      return;
    }

    if (/(احجز|حجز|ميعاد|موعد|ابوك|book)/.test(n)) {
      startBooking();
      return;
    }

    var hit = answerFor(text);
    if (hit) {
      typing(function () {
        addBot(hit.a);
      }, 700);
      return;
    }

    typing(function () {
      addBot(
        "مش متأكد إني فهمت قصدك. أقدر أساعدك في: <b>الأسعار</b>، <b>المواعيد</b>، <b>العنوان</b>.<br>" +
          "ده ديمو — للتواصل مع PABLOX: <b>0114 491 2455</b>"
      );
    }, 700);
  }

  function send(text) {
    if (!text.trim()) return;
    addMe(text);
    input.value = "";
    handle(text);
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      send(input.value);
    });
  }

  if (chipsBox) {
    (cfg.chips || []).forEach(function (c) {
      var b = el("button", "chip", c.label);
      b.type = "button";
      b.addEventListener("click", function () {
        if (c.action === "book") {
          addMe(c.label);
          startBooking();
        } else {
          send(c.label);
        }
      });
      chipsBox.appendChild(b);
    });
  }

  function open() {
    bot.classList.add("open");
    if (openBtn) openBtn.style.display = "none";
    if (!started) {
      started = true;
      typing(function () {
        addBot(cfg.greeting);
      }, 500);
    }
    setTimeout(function () {
      if (input) input.focus();
    }, 350);
  }

  function close() {
    bot.classList.remove("open");
    if (openBtn) openBtn.style.display = "flex";
  }

  if (openBtn) openBtn.addEventListener("click", open);
  if (closeBtn) closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });
  window.PABLOX_BOT_OPEN = open;
  }
  if (window.BOT) bootBot();
  else window.addEventListener("load", bootBot);
})();
