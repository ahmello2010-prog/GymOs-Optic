/* =========================================================================
   app.js — بيرندر البيانات من data.js وبيشغّل التفاعلات الصغيرة
   مش محتاج تعدّل هنا إلا لو عايز تغيّر السلوك نفسه
   ========================================================================= */

(function () {
  "use strict";

  var GYM = window.GYM || {};
  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var icons = {
    dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h3l2.5-6 3.5 12 2.5-6H21"/></svg>',
    glove: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V6.5a2.5 2.5 0 0 1 5 0V9M12 9V6a2 2 0 0 1 4 0v3M16 9V7.5a2 2 0 0 1 4 0V14a7 7 0 0 1-7 7h-1.5a5 5 0 0 1-3.5-1.5L4 15.5a2 2 0 0 1 2.8-2.8L8 14"/></svg>',
    lotus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20c-4 0-7-2.6-7-6 2.2 0 4 .8 5.2 2.1M12 20c4 0 7-2.6 7-6-2.2 0-4 .8-5.2 2.1"/><path d="M12 20c-2.4-2-3.6-4.3-3.6-7A3.6 3.6 0 0 1 12 9.4 3.6 3.6 0 0 1 15.6 13c0 2.7-1.2 5-3.6 7Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  var el = function (tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  };

  /* ---------- بيانات ثابتة في أكتر من مكان ---------- */

  function bindGym() {
    document.querySelectorAll('[data-gym="city"]').forEach(function (n) {
      if (GYM.city) n.textContent = GYM.city;
    });
    document.querySelectorAll('[data-gym="address"]').forEach(function (n) {
      if (GYM.address) n.textContent = GYM.address;
    });

    if (GYM.name) document.title = GYM.name + " — " + (GYM.nameAr || "") + " | صفحة تجريبية";
  }

  /* ---------- أزرار التواصل ---------- */

  function wireContact() {
    var note = document.getElementById("contactNote");
    var pairs = [["waBtn", GYM.whatsapp], ["igBtn", GYM.instagram]];

    pairs.forEach(function (pair) {
      var link = document.getElementById(pair[0]);
      if (!link) return;
      if (pair[1]) {
        link.href = pair[1];
        link.removeAttribute("data-demo-link");
        link.rel = "noopener";
      } else {
        link.href = "#";
        link.setAttribute("data-demo-link", "");
      }
    });

    document.querySelectorAll("[data-demo-link]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        if (note) note.hidden = false;
      });
    });
  }

  /* ---------- الأرقام ---------- */

  function renderStats() {
    var host = document.getElementById("stats");
    if (!host || !GYM.stats) return;
    GYM.stats.forEach(function (s) {
      var box = el("div");
      var dt = el("dt", null, s.value + (s.unit ? "<small>" + s.unit + "</small>" : ""));
      var dd = el("dd", null, s.label);
      box.appendChild(dt);
      box.appendChild(dd);
      host.appendChild(box);
    });
  }

  /* ---------- الحصة القادمة ---------- */

  function renderNext() {
    var n = GYM.nextClass;
    if (!n) return;
    var set = function (id, text) {
      var node = document.getElementById(id);
      if (node && text) node.textContent = text;
    };
    set("nextTime", n.time);
    set("nextName", n.name);
    set("nextCoach", n.coach);
    set("nextSpots", n.spots);
    var bar = document.querySelector(".next-card__bar span");
    if (bar && n.fill) bar.style.width = Math.max(8, Math.min(100, n.fill)) + "%";
  }

  /* ---------- الشريط المتحرك ---------- */

  function renderMarquee() {
    var track = document.getElementById("marqueeTrack");
    if (!track || !GYM.marquee) return;
    var words = GYM.marquee;
    // بنكرر الكلمات مرتين عشان الحركة تبقى مستمرة من غير فراغ
    for (var round = 0; round < 2; round++) {
      words.forEach(function (w) {
        track.appendChild(el("span", "marquee__item", w));
      });
    }
  }

  /* ---------- البرامج ---------- */

  function renderPrograms() {
    var host = document.getElementById("programsGrid");
    if (!host || !GYM.programs) return;
    GYM.programs.forEach(function (p) {
      var card = el("article", "card");
      card.appendChild(el("div", "card__icon", icons[p.icon] || icons.dumbbell));
      card.appendChild(el("h3", "card__title", p.name));
      card.appendChild(el("p", "card__desc", p.desc));
      if (p.tags && p.tags.length) {
        var ul = el("ul", "tags");
        p.tags.forEach(function (t) { ul.appendChild(el("li", null, t)); });
        card.appendChild(ul);
      }
      host.appendChild(card);
    });
  }

  /* ---------- المواعيد ---------- */

  function renderSchedule() {
    var tabs = document.getElementById("dayTabs");
    var list = document.getElementById("scheduleList");
    if (!tabs || !list || !GYM.schedule) return;

    var active = 0;

    function paint(index) {
      list.innerHTML = "";
      var day = GYM.schedule[index];
      day.sessions.forEach(function (s) {
        var row = el("div", "slot");
        row.appendChild(el("span", "slot__time", s.time));

        var name = el("span", "slot__name", s.name);
        name.appendChild(el("span", "slot__coach", s.coach));
        row.appendChild(name);

        row.appendChild(el("span", "slot__level", s.level));

        var spots = el("span", "slot__spots");
        if (s.spots <= 0) {
          spots.textContent = "مكتمل";
          spots.classList.add("is-full");
        } else if (s.spots <= 2) {
          spots.textContent = s.spots + " مكان فاضل";
          spots.classList.add("is-low");
        } else {
          spots.textContent = s.spots + " أماكن فاضلة";
        }
        row.appendChild(spots);

        list.appendChild(row);
      });
    }

    GYM.schedule.forEach(function (d, i) {
      var btn = el("button", "tab", d.day);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
      btn.addEventListener("click", function () {
        active = i;
        tabs.querySelectorAll(".tab").forEach(function (t, ti) {
          t.setAttribute("aria-selected", ti === i ? "true" : "false");
        });
        paint(i);
      });
      tabs.appendChild(btn);
    });

    paint(active);
  }

  /* ---------- الأسعار ---------- */

  function renderPlans() {
    var host = document.getElementById("plansGrid");
    if (!host || !GYM.plans) return;
    GYM.plans.forEach(function (p) {
      var card = el("article", "plan" + (p.featured ? " plan--featured" : ""));
      if (p.badge) card.appendChild(el("span", "plan__badge", p.badge));
      card.appendChild(el("p", "plan__name", p.name));

      var price = el("p", "plan__price");
      price.appendChild(el("b", null, p.price));
      price.appendChild(el("span", null, p.period));
      card.appendChild(price);

      var ul = el("ul", "plan__features");
      p.features.forEach(function (f) {
        var li = el("li", null, icons.check + "<span>" + f + "</span>");
        ul.appendChild(li);
      });
      card.appendChild(ul);

      var cta = el("a", "btn " + (p.featured ? "btn--gold" : "btn--ghost") + " btn--block", "اشترك في الخطة");
      cta.href = "#book";
      card.appendChild(cta);

      host.appendChild(card);
    });
  }

  /* ---------- المدربين ---------- */

  function renderCoaches() {
    var host = document.getElementById("coachesGrid");
    if (!host || !GYM.coaches) return;
    GYM.coaches.forEach(function (c) {
      var card = el("article", "card coach");
      card.appendChild(el("div", "coach__avatar", c.name.replace("كابتن ", "").charAt(0)));
      var body = el("div");
      body.appendChild(el("p", "coach__name", c.name));
      body.appendChild(el("p", "coach__role", c.role));
      body.appendChild(el("p", "coach__meta", c.years));
      body.appendChild(el("p", "coach__note", c.note));
      card.appendChild(body);
      host.appendChild(card);
    });
  }

  /* ---------- الآراء ---------- */

  function renderVoices() {
    var host = document.getElementById("voicesGrid");
    if (!host || !GYM.voices) return;
    GYM.voices.forEach(function (v) {
      var card = el("article", "card voice");
      card.appendChild(el("div", "voice__stars", "★★★★★"));
      card.appendChild(el("p", "voice__text", "«" + v.text + "»"));
      var who = el("div", "voice__who");
      who.appendChild(el("b", null, v.name));
      who.appendChild(el("span", null, "· " + v.meta));
      card.appendChild(who);
      host.appendChild(card);
    });
  }

  /* ---------- مواعيد العمل ---------- */

  function renderHours() {
    var host = document.getElementById("hoursList");
    if (!host || !GYM.hours) return;
    GYM.hours.forEach(function (h) {
      var row = el("div");
      row.appendChild(el("dt", null, h.day));
      row.appendChild(el("dd", null, h.time));
      host.appendChild(row);
    });
  }

  /* ---------- فورم الحجز (تجريبي) ---------- */

  function wireForm() {
    var form = document.getElementById("bookForm");
    var note = document.getElementById("formNote");
    if (!form || !note) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("#fName");
      var phone = form.querySelector("#fPhone");

      if (!name.value.trim() || phone.value.trim().length < 8) {
        note.hidden = false;
        note.textContent = "اكتب اسمك ورقم موبايل صحيح.";
        note.style.borderColor = "rgba(229,138,138,.4)";
        note.style.background = "rgba(229,138,138,.10)";
        note.style.color = "#F3C0C0";
        return;
      }

      note.hidden = false;
      note.style.borderColor = "";
      note.style.background = "";
      note.style.color = "";
      note.textContent = "تمام يا " + name.value.trim() + " — دي نسخة تجريبية، فمفيش حاجة اتبعتت فعلًا. في النسخة الحقيقية الطلب بيروح لنظام الجيم.";
      form.reset();
    });
  }

  /* ---------- المنيو والهيدر ---------- */

  function wireNav() {
    var nav = document.getElementById("nav");
    var burger = document.getElementById("burger");
    var menu = document.getElementById("mobileMenu");

    if (nav) {
      var onScroll = function () {
        nav.classList.toggle("is-stuck", window.scrollY > 8);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    if (!burger || !menu) return;

    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!open));
      menu.hidden = open;
    });

    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        burger.setAttribute("aria-expanded", "false");
        menu.hidden = true;
      });
    });
  }

  /* ---------- الظهور بالتمرير ---------- */

  function wireReveal() {
    var targets = document.querySelectorAll(".reveal, .grid > *");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (t) { t.classList.add("is-in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var node = entry.target;
        var delay = Math.min(i * 70, 280);
        setTimeout(function () { node.classList.add("is-in"); }, delay);
        io.unobserve(node);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- تشغيل ---------- */

  bindGym();
  wireContact();
  renderStats();
  renderNext();
  renderMarquee();
  renderPrograms();
  renderSchedule();
  renderPlans();
  renderCoaches();
  renderVoices();
  renderHours();
  wireForm();
  wireNav();
  wireReveal();
})();
