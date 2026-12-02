/* Набросок главной Expo HORECA Minsk — «Меню». Данные — data.js. Без библиотек.
   Адрес: ?mode=visitor | ?mode=exhibitor — для кого страница; ?still — без движения (для снимков). */
(function () {
  "use strict";
  var D = window.HORECA;
  var $ = function (id) { return document.getElementById(id); };
  var qs = new URLSearchParams(location.search);
  var STILL = qs.has("still");
  if (STILL) document.documentElement.classList.add("still");

  var MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function parseDate(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b === 1) return one;
    if (b >= 2 && b <= 4) return few;
    return many;
  }
  var NBSP = String.fromCharCode(160);   // неразрывный пробел: знак процента не уходит на новую строку
  function pct(v) { return v.toFixed(1).replace(".", ",") + NBSP + "%"; }

  /* Даты и счёт дней */
  var start = parseDate(D.start), end = parseDate(D.end);
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var daysLeft = Math.round((start - today) / 86400000);
  var daysLong = Math.round((end - start) / 86400000) + 1;
  var datesShort = start.getDate() + "–" + end.getDate() + " " + MONTHS[start.getMonth()];
  var datesFull = datesShort + " " + start.getFullYear();
  var place = D.venue.name + ", " + D.venue.address + ", " + D.venue.city;

  $("headDates").textContent = datesFull;
  $("headVenue").textContent = D.venue.name + ", " + D.venue.city;
  $("heroEdition").textContent = D.edition;
  $("heroTagline").textContent = D.tagline;
  $("heroDates").textContent = datesShort;
  $("heroYear").textContent = start.getFullYear();
  $("heroPlace").textContent = place;
  var sticker = $("heroSticker");
  if (daysLeft > 0) {
    sticker.textContent = "через " + daysLeft;
    sticker.appendChild(el("small", "", plural(daysLeft, "день", "дня", "дней")));
  } else if (today <= end) {
    sticker.textContent = "идёт сейчас";
  }

  /* Числа, которые считаются из данных */
  var bosses = D.position[0][1] + D.position[1][1];
  var evTotal = D.programme.reduce(function (s, d) { return s + d.events.length; }, 0);
  var venueCount = Object.keys(D.venues).length;

  $("pitchExhibitor").textContent = "В 2026 году на выставку пришли " + D.stats[0].n + " специалистов. " +
    pct(bosses) + " из них — директора, собственники и их заместители.";
  $("pitchVisitor").textContent = "Вход по регистрации бесплатный. По тому же билету — лекции и мастер-классы все " +
    daysLong + " " + plural(daysLong, "день", "дня", "дней") + ".";

  /* Ссылки */
  var CTA = { exhibitor: ["Стать участником", D.links.participate], visitor: ["Получить билет", D.links.ticket] };
  $("doorApply").href = $("joinApply").href = D.links.participate;
  $("doorPdf").href = $("joinPdf").href = D.links.presentation;
  $("doorTicket").href = $("entryTicket").href = D.links.ticket;
  $("entryRules").href = D.links.rules;
  $("programmePdf").href = D.links.programme;
  $("pastResults").href = D.links.results;
  $("routeMap").href = D.venue.map;

  /* Для кого страница */
  var flow = $("flow");
  function defaultMode() {
    var m = qs.get("mode");
    if (m === "visitor" || m === "exhibitor") return m;
    return daysLeft > 45 ? "exhibitor" : "visitor";   // за полтора месяца страница поворачивается к посетителю
  }
  function applyMode(mode) {
    document.body.dataset.mode = mode;
    document.querySelectorAll("[data-mode-set]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.modeSet === mode)); });
    document.querySelectorAll("[data-door]").forEach(function (d) { d.classList.toggle("is-on", d.dataset.door === mode); });
    document.querySelectorAll("[data-cta]").forEach(function (a) { a.textContent = CTA[mode][0]; a.href = CTA[mode][1]; });
  }
  function setMode(mode, fromDeep) {
    if (document.body.dataset.mode === mode) return;
    if (STILL) { applyMode(mode); return; }
    flow.classList.add("is-swap");
    setTimeout(function () {
      applyMode(mode);
      if (fromDeep && window.scrollY > flow.offsetTop) window.scrollTo({ top: flow.offsetTop - 70 });
      flow.classList.remove("is-swap");
      armBars();
    }, 200);
    try { history.replaceState(null, "", "?mode=" + mode + (STILL ? "&still" : "") + location.hash); } catch (e) { /* file:// в части браузеров */ }
  }
  document.querySelectorAll("[data-mode-set]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); setMode(b.dataset.modeSet, !b.closest(".doors")); });
  });
  document.querySelectorAll("[data-door]").forEach(function (d) {
    d.addEventListener("click", function (e) { if (!d.classList.contains("is-on") && !e.target.closest("a")) setMode(d.dataset.door, false); });
  });
  applyMode(defaultMode());

  /* Якорь из другой половины страницы: сначала повернуть страницу, потом перейти */
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var target = document.querySelector(a.getAttribute("href"));
    var need = target && target.dataset.for;
    if (need && need !== document.body.dataset.mode) applyMode(need);
    closeMenu();
  });

  /* Меню телефона */
  var burger = document.querySelector(".head__burger"), menu = $("menu");
  function closeMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Открыть меню"); } }
  burger.addEventListener("click", function () {
    var open = menu.hidden;
    if (open) menu.style.top = Math.round(document.querySelector(".head").getBoundingClientRect().bottom) + "px";   // шапка может стоять ниже строки «набросок»
    menu.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* Строка меню: название, отточие, значение */
  function line(name, val, w) {
    var li = el("li");
    li.appendChild(el("span", "line__name", name));
    li.appendChild(el("span", "line__dots"));
    li.appendChild(el("span", "line__val", val));
    if (w != null) li.style.setProperty("--w", w + "%");
    return li;
  }

  /* Участнику: итоги и посетители */
  D.stats.forEach(function (s) {
    var b = el("div", "stat");
    b.appendChild(el("p", "stat__n", s.n));
    b.appendChild(el("p", "stat__t", s.t));
    if (s.s) b.appendChild(el("p", "stat__s", s.s));
    $("stats").appendChild(b);
  });
  var lead = $("audienceLead");
  lead.appendChild(el("mark", "", pct(bosses)));
  lead.appendChild(document.createTextNode(" посетителей — директора, собственники и их заместители. " +
    pct(D.industry[0][1]) + " работают в общественном питании."));
  var SHOW = 6;
  function fillBars(list, rows) {
    var max = rows[0][1];
    rows.forEach(function (r, i) {
      var li = line(r[0], pct(r[1]), Math.round(r[1] / max * 1000) / 10);
      if (i >= SHOW) li.classList.add("is-extra");
      list.appendChild(li);
    });
  }
  fillBars($("barsIndustry"), D.industry);
  fillBars($("barsPosition"), D.position);
  var barsMore = $("barsMore"), barsBox = barsMore.parentNode;
  barsMore.addEventListener("click", function () {
    var open = barsBox.classList.toggle("is-all");
    barsMore.setAttribute("aria-expanded", String(open));
    barsMore.textContent = open ? "Свернуть" : "Показать все строки";
  });
  $("statsSource").textContent = D.statsSource;
  D.reach.forEach(function (r) {
    var b = el("div");
    b.appendChild(el("p", "reach__n", r.n));
    b.appendChild(el("p", "reach__t", r.t));
    $("reachRow").appendChild(b);
  });

  /* Полоски растут, когда блок появляется на экране */
  var barLists = [$("barsIndustry"), $("barsPosition")];
  function armBars() {
    if (STILL || !("IntersectionObserver" in window)) return;
    barLists.forEach(function (l) {
      if (l.offsetParent === null || l.dataset.done) return;
      l.classList.add("is-wait");
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { l.classList.remove("is-wait"); l.dataset.done = "1"; io.disconnect(); }
      }, { threshold: 0.25 });
      io.observe(l);
    });
  }
  armBars();

  /* Посетителю: чек */
  var receipt = $("receipt");
  var top = el("div", "receipt__top");
  top.appendChild(el("p", "receipt__name", D.name));
  top.appendChild(el("p", "receipt__when", datesFull + " · " + D.venue.name));
  receipt.appendChild(top);
  var rl = el("ol");
  D.entry.forEach(function (r) { rl.appendChild(line(r[0], r[1])); });
  receipt.appendChild(rl);
  receipt.appendChild(el("div", "receipt__code"));
  receipt.appendChild(el("p", "receipt__foot", "In HoReCa we trust"));

  /* Спикеры: карточка-снимок для ленты и маленький портрет для строки расписания */
  var P = D.people;
  function who(e) { return e[4] || []; }
  function portrait(id) {
    var img = el("img");
    img.src = "img/speakers/" + id + ".jpg";
    img.alt = "";
    img.width = 360; img.height = 360;
    img.loading = "lazy";
    return img;
  }
  function faceCard(id, note, pick) {
    var c = el(pick ? "button" : "div", "face");
    if (pick) { c.type = "button"; c.dataset.person = id; c.setAttribute("aria-pressed", "false"); }
    c.appendChild(el("i", "tape"));
    var ph = el("span", "face__ph");
    ph.appendChild(portrait(id));
    c.appendChild(ph);
    c.appendChild(el("b", "face__name", P[id][0]));
    c.appendChild(el("span", "face__role", P[id][1] || "участник панели"));   // у участников панелей подписи на сайте нет
    c.appendChild(el("span", "face__note", note));
    return c;
  }
  function bindSlide(box, prev, next) {
    function go(dir) { box.scrollBy({ left: dir * Math.min(box.clientWidth * 0.8, 940), behavior: STILL ? "auto" : "smooth" }); }
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
  }

  /* Участнику: кто выступал. В ленте те, у кого в программе больше одного выступления */
  var talks = {}, seen = [];
  D.programme.forEach(function (d) { d.events.forEach(function (e) { who(e).forEach(function (id) {
    if (!talks[id]) { talks[id] = 0; seen.push(id); }
    talks[id]++;
  }); }); });
  var regulars = seen.filter(function (id) { return talks[id] > 1; }).sort(function (a, b) { return talks[b] - talks[a]; });
  $("speakersLead").textContent = D.stats[3].n + " " + D.stats[3].t + " и " + evTotal + " " + plural(evTotal, "событие", "события", "событий") +
    " за " + D.programme.length + " " + plural(D.programme.length, "день", "дня", "дней") + ". Ниже те, кто выступал больше одного раза.";
  regulars.forEach(function (id) {
    $("facesTop").appendChild(faceCard(id, talks[id] + " " + plural(talks[id], "выступление", "выступления", "выступлений"), false));
  });
  bindSlide($("facesTop"), $("speakersPrev"), $("speakersNext"));

  /* Посетителю: программа */
  var dayBox = $("days"), chipBox = $("chips"), sched = $("sched"), schedMore = $("schedMore");
  var cast = $("cast"), faces = $("faces");
  var curDay = 0, curVenue = "", curPerson = "", FIRST = 8;
  $("programmeLabel").textContent = "Так было в " + D.programmeYear;
  $("programmeNote").textContent = "Программа " + start.getFullYear() + " появится ближе к выставке. Пока — расписание прошлого года: " +
    evTotal + " " + plural(evTotal, "событие", "события", "событий") + " за " + D.programme.length + " " + plural(D.programme.length, "день", "дня", "дней") + " на " + venueCount + " площадках.";
  D.programme.forEach(function (d, i) {
    var b = el("button", "day");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.appendChild(el("b", "", d.label));
    b.appendChild(el("span", "", d.dow + " · " + d.events.length));
    b.addEventListener("click", function () { curDay = i; curVenue = ""; curPerson = ""; drawProgramme(false); drawCast(); });
    dayBox.appendChild(b);
  });
  function dayRows() { return D.programme[curDay].events.filter(function (e) { return !curVenue || e[3] === curVenue; }); }
  function drawProgramme(keepOpen) {
    var day = D.programme[curDay];
    Array.prototype.forEach.call(dayBox.children, function (b, i) { b.setAttribute("aria-selected", String(i === curDay)); });
    chipBox.textContent = "";
    var counts = {};
    day.events.forEach(function (e) { if (e[3]) counts[e[3]] = (counts[e[3]] || 0) + 1; });
    [["", "Все площадки", day.events.length]].concat(Object.keys(D.venues).filter(function (k) { return counts[k]; })
      .map(function (k) { return [k, D.venues[k], counts[k]]; })).forEach(function (c) {
      var b = el("button", "chip", c[1]);
      b.type = "button";
      b.appendChild(el("i", "", String(c[2])));
      b.setAttribute("aria-pressed", String(c[0] === curVenue));
      b.addEventListener("click", function () { curVenue = c[0]; curPerson = ""; drawProgramme(false); drawCast(); });
      chipBox.appendChild(b);
    });
    if (curPerson) {   // отбор по спикеру виден рядом с площадками и снимается тем же нажатием
      var pc = el("button", "chip chip--who", P[curPerson][0]);
      pc.type = "button";
      pc.setAttribute("aria-pressed", "true");
      pc.setAttribute("aria-label", "Снять отбор: " + P[curPerson][0]);
      pc.appendChild(el("i", "", "×"));
      pc.addEventListener("click", function () { pickPerson("", false); });
      chipBox.appendChild(pc);
    }
    var rows = dayRows().filter(function (e) { return !curPerson || who(e).indexOf(curPerson) >= 0; });
    sched.textContent = "";
    if (!keepOpen) sched.classList.remove("is-all");
    rows.forEach(function (e, i) {
      var li = el("li");
      if (!curPerson && i >= FIRST) li.classList.add("is-extra");
      li.appendChild(el("span", "ev__time", e[0]));
      var main = el("span", "ev__main");
      main.appendChild(el("span", "ev__kind", e[1]));
      main.appendChild(el("span", "ev__title", e[2]));
      main.appendChild(el("span", "ev__dots"));
      li.appendChild(main);
      li.appendChild(el("span", "ev__venue", e[3] ? D.venues[e[3]] : "Вся выставка"));
      var ids = who(e);
      if (ids.length) {   // кто выступает: один — с подписью, несколько — именами
        var w = el("span", ids.length > 3 ? "ev__who ev__who--many" : "ev__who");
        var pile = el("span", "ev__faces");
        ids.forEach(function (id) { pile.appendChild(portrait(id)); });
        w.appendChild(pile);
        var names = el("span", "ev__names");
        names.appendChild(el("b", "", ids.map(function (id) { return P[id][0]; }).join(", ")));
        var role = ids.length === 1 ? P[ids[0]][1] : "";
        if (role) names.appendChild(document.createTextNode((role.indexOf("и ") === 0 ? " " : " — ") + role));
        w.appendChild(names);
        li.appendChild(w);
      }
      sched.appendChild(li);
    });
    var rest = curPerson ? 0 : rows.length - FIRST;
    schedMore.hidden = rest <= 0;
    var open = sched.classList.contains("is-all");
    schedMore.setAttribute("aria-expanded", String(open));
    schedMore.textContent = open ? "Свернуть" : "Показать весь день: ещё " + rest;
  }
  schedMore.addEventListener("click", function () { sched.classList.toggle("is-all"); drawProgramme(true); });

  /* Посетителю: спикеры выбранного дня и площадки. Нажатие на портрет оставляет в расписании его выступления */
  function drawCast() {
    var order = [], times = {};
    dayRows().forEach(function (e) { who(e).forEach(function (id) {
      if (!times[id]) { times[id] = []; order.push(id); }
      times[id].push(e[0].split("–")[0]);
    }); });
    $("castTitle").textContent = "Спикеры " + D.programme[curDay].label + (curVenue ? " · " + D.venues[curVenue] : "");
    $("castCount").textContent = order.length || "";
    faces.textContent = "";
    order.forEach(function (id) { faces.appendChild(faceCard(id, times[id].join(" · "), true)); });
    faces.scrollLeft = 0;
    cast.hidden = !order.length;
  }
  function pickPerson(id, fromRibbon) {
    var before = faces.getBoundingClientRect().top;
    curPerson = id && curPerson !== id ? id : "";
    drawProgramme(false);
    Array.prototype.forEach.call(faces.children, function (c) { c.setAttribute("aria-pressed", String(c.dataset.person === curPerson)); });
    if (!fromRibbon) return;
    /* Расписание над лентой стало короче или длиннее: лента остаётся под пальцем */
    window.scrollBy({ top: faces.getBoundingClientRect().top - before, behavior: "instant" });
    var edge = document.querySelector(".head").getBoundingClientRect().bottom + 12;
    if (curPerson && chipBox.getBoundingClientRect().top < edge) {
      window.scrollBy({ top: chipBox.getBoundingClientRect().top - edge, behavior: STILL ? "instant" : "smooth" });
    }
  }
  faces.addEventListener("click", function (e) {
    var c = e.target.closest("[data-person]");
    if (c) pickPerson(c.dataset.person, true);
  });
  bindSlide(faces, $("castPrev"), $("castNext"));
  drawProgramme(false);
  drawCast();

  /* Разделы: карта меню и бегущая строка */
  $("cardDates").textContent = datesFull;
  D.sections.forEach(function (s, i) { $("sectionsList").appendChild(line(s, String(i + 1).padStart(2, "0"))); });
  $("cardFoot").textContent = D.sections.length + " разделов · " + D.venue.name + ", " + D.venue.city;
  var ticker = $("ticker");
  for (var k = 0; k < 2; k++) D.sections.forEach(function (s) { ticker.appendChild(el("span", "", s)); });
  document.querySelectorAll("[data-cap]").forEach(function (c) { c.textContent = D.photos[c.dataset.cap]; });

  /* Как это было */
  var strip = $("strip");
  D.strip.forEach(function (key) {
    var f = el("figure", "shot");
    var img = el("img");
    img.src = "img/photo/" + key + ".jpg";
    img.alt = D.photos[key];
    img.loading = "lazy";
    f.appendChild(img);
    var cap = el("figcaption", "", D.photos[key]);
    cap.appendChild(el("span", "", D.photoYear));
    f.appendChild(cap);
    strip.appendChild(f);
  });
  bindSlide(strip, $("pastPrev"), $("pastNext"));

  /* Участнику: заявка */
  $("joinLead").textContent = datesFull + ", " + D.venue.name + "." +
    (daysLeft > 0 ? " До открытия " + daysLeft + " " + plural(daysLeft, "день", "дня", "дней") + "." : "");
  /* К кому обратиться: строки «вопрос … человек» из team.js. Без этого файла — общий телефон и почта организатора */
  var TEAM = window.HORECA_TEAM || [];
  var jc = $("joinContact");
  if (TEAM.length) {
    $("joinSideTitle").textContent = "К кому обратиться";
    TEAM.forEach(function (m) {
      var li = el("li");
      var img = el("img", "team__ph");
      img.src = "img/team/" + m.id + ".jpg";
      img.alt = "";
      img.width = 360; img.height = 360;
      img.loading = "lazy";
      li.appendChild(img);
      var box = el("div", "team__txt");
      var top = el("p", "team__top");
      top.appendChild(el("span", "team__role", m.role));
      top.appendChild(el("span", "team__dots"));
      top.appendChild(el("b", "team__name", m.name));
      box.appendChild(top);
      var way = el("p", "team__way");
      m.phones.forEach(function (p) { var a = el("a", "", p); a.href = "tel:" + p.replace(/[^+\d]/g, ""); way.appendChild(a); });
      var mail = el("a", "", m.email); mail.href = "mailto:" + m.email; way.appendChild(mail);
      box.appendChild(way);
      li.appendChild(box);
      $("team").appendChild(li);
    });
    jc.hidden = true;
  } else {
    $("joinSideTitle").textContent = "Дирекция выставки";
    $("team").hidden = true;
    var ph = el("a", "", D.organizer.phone); ph.href = D.organizer.phoneHref; jc.appendChild(ph);
    var em = el("a", "", D.organizer.email); em.href = "mailto:" + D.organizer.email; jc.appendChild(em);
    jc.appendChild(el("span", "", D.organizer.full));
  }

  /* Как добраться */
  var addr = $("routeAddr");
  addr.textContent = D.venue.name;
  addr.appendChild(el("span", "", D.venue.address + ", " + D.venue.city + " · " + datesFull + ", " + D.hours));
  $("routeStop").textContent = D.route.stop;
  D.route.lines.forEach(function (r) { $("routeLines").appendChild(line(r[0], r[1])); });

  /* Партнёры */
  var plist = $("plist");
  D.partners.forEach(function (g) {
    plist.appendChild(el("dt", "", g[0]));
    var dd = el("dd");
    g[1].forEach(function (n) { dd.appendChild(el("span", "", n)); dd.appendChild(document.createTextNode(" ")); });
    plist.appendChild(dd);
  });

  /* Подвал */
  var fo = $("footOrg");
  var a1 = el("a", "", D.organizer.full); a1.href = D.organizer.site; a1.target = "_blank"; a1.rel = "noopener";
  fo.appendChild(a1); fo.appendChild(el("br"));
  var a2 = el("a", "", D.organizer.phone); a2.href = D.organizer.phoneHref; fo.appendChild(a2); fo.appendChild(el("br"));
  var a3 = el("a", "", D.organizer.email); a3.href = "mailto:" + D.organizer.email; fo.appendChild(a3);
  var fs = $("footShow");
  [["Сайт выставки", D.site], ["Список участников", D.links.participants], ["Презентация 2027, PDF", D.links.presentation], ["Итоги 2026, PDF", D.links.results]]
    .forEach(function (l, i) {
      if (i) fs.appendChild(el("br"));
      var a = el("a", "", l[0]); a.href = l[1]; a.target = "_blank"; a.rel = "noopener"; fs.appendChild(a);
    });
})();
