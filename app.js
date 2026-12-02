/* ============================================================
   Leon Vasari — Filmography
   Vanilla JS: renders the VHS shelf + featured cover from the
   FILMS data, wires selection, filters, drag/wheel browsing,
   keyboard navigation and the detail dialog.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------- original SVG artwork ----------------
     One bold 1970s-poster scene per film. Each returns a full
     <svg> that paints its own background, so the same art is
     reused on the spine (mini) and the cover / detail (full). */

  function svgWrap(inner, bg) {
    return '<svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<rect width="200" height="240" fill="' + bg + '"/>' + inner + "</svg>";
  }

  var ART = {
    valley: function () {
      return svgWrap(
        '<circle cx="142" cy="58" r="27" fill="#EFE6CF"/>' +
        '<polygon points="0,240 62,104 118,240" fill="#33302A"/>' +
        '<polygon points="52,240 128,84 200,240" fill="#EFE6CF"/>' +
        '<polygon points="112,112 128,84 145,112 136,104 128,114 120,104" fill="#1C1C1A"/>' +
        '<polygon points="0,240 40,168 84,240" fill="#1C1C1A"/>',
        "#1C1C1A");
    },
    blueHour: function () {
      return svgWrap(
        '<circle cx="148" cy="52" r="22" fill="#EFE6CF"/>' +
        '<path d="M84 226 L84 158 C84 128 70 118 70 92 C70 68 88 52 106 55 C122 58 130 72 128 88 C127 96 131 100 136 105 L127 110 C129 118 127 124 122 128 L124 140 C118 148 110 152 106 160 L108 226 Z" fill="#10182E"/>' +
        '<g stroke="#9DB4E8" stroke-width="3" stroke-linecap="round" opacity="0.8">' +
        '<path d="M14 190 h44 M70 204 h52 M140 192 h46 M22 218 h60 M128 220 h52" fill="none"/></g>',
        "#2246A8");
    },
    riverSalt: function () {
      return svgWrap(
        '<circle cx="100" cy="86" r="42" fill="#C0392B"/>' +
        '<g fill="none" stroke="#1A1A18" stroke-width="4" stroke-linecap="round">' +
        '<path d="M8 156 q16 -10 32 0 t32 0 t32 0 t32 0 t32 0 t24 0"/>' +
        '<path d="M8 182 q16 -10 32 0 t32 0 t32 0 t32 0 t32 0 t24 0"/></g>' +
        '<path d="M8 208 q16 -10 32 0 t32 0 t32 0 t32 0 t32 0 t24 0" fill="none" stroke="#C0392B" stroke-width="4" stroke-linecap="round"/>',
        "#EFE6CF");
    },
    lastSummer: function () {
      return svgWrap(
        '<path d="M100 226 C64 196 58 158 74 122 C82 104 92 92 94 66 C95 56 90 44 100 26 C104 46 122 62 130 88 C140 120 134 158 118 184 C110 197 106 210 100 226 Z" fill="#C93A2B"/>' +
        '<path d="M100 214 C82 192 80 166 90 142 C95 130 100 122 101 106 C106 118 116 128 118 148 C120 172 112 196 100 214 Z" fill="#E07B39"/>' +
        '<path d="M100 196 C92 182 92 164 99 150 C104 162 108 168 107 180 C106 188 104 192 100 196 Z" fill="#EFE6CF"/>',
        "#1C1C1A");
    },
    greenRoad: function () {
      return svgWrap(
        '<polygon points="0,240 0,120 84,58 200,150 200,240" fill="#0F5C46"/>' +
        '<polygon points="0,240 0,168 110,96 200,196 200,240" fill="#14594A"/>' +
        '<path d="M64 240 C86 200 128 186 118 148 C110 118 76 108 84 74" fill="none" stroke="#EFE6CF" stroke-width="13" stroke-linecap="round"/>' +
        '<circle cx="168" cy="42" r="17" fill="#EFE6CF"/>',
        "#0B3D2E");
    },
    noonAshes: function () {
      return svgWrap(
        '<circle cx="100" cy="66" r="34" fill="#2246A8"/>' +
        '<g fill="#1A1A18">' +
        '<polygon points="52,168 66,140 118,134 142,146 138,160 120,158 116,186 104,186 102,164 76,166 70,188 58,188 60,168"/>' +
        '<polygon points="118,134 140,116 150,120 132,140"/>' +
        '<polygon points="52,168 40,178 38,164 50,156"/>' +
        '<rect x="86" y="106" width="11" height="30" transform="rotate(14 91 121)"/>' +
        '<polygon points="80,110 104,104 106,112 82,118"/>' +
        '<circle cx="97" cy="99" r="7"/></g>' +
        '<rect y="206" width="200" height="4" fill="#2246A8"/>',
        "#EFE6CF");
    },
    observer: function () {
      return svgWrap(
        '<path d="M112 226 L112 168 C112 146 100 138 98 118 L84 122 C80 123 77 119 79 115 L86 104 C81 100 79 94 81 88 L74 80 C71 76 74 71 78 71 L86 71 C84 46 100 26 124 26 C150 26 166 48 166 76 L166 226 Z" fill="#1A1A18"/>' +
        '<polygon points="86,168 112,168 104,196 92,196" fill="#EFE6CF"/>' +
        '<circle cx="128" cy="86" r="5" fill="#EFE6CF"/>',
        "#EFE6CF");
    },
    fallenBirds: function () {
      return svgWrap(
        '<g stroke="#1A1A18" stroke-width="5" stroke-linecap="round" fill="none">' +
        '<path d="M100 240 L100 108"/>' +
        '<path d="M100 150 C80 138 66 124 60 104"/>' +
        '<path d="M100 132 C120 118 132 104 138 84"/>' +
        '<path d="M100 108 C88 92 84 78 86 62"/>' +
        '<path d="M100 108 C114 94 124 84 134 78"/></g>' +
        '<g stroke="#1A1A18" stroke-width="3.4" stroke-linecap="round" fill="none">' +
        '<path d="M38 60 q6 -7 12 0 q6 -7 12 0"/>' +
        '<path d="M140 130 q6 -7 12 0 q6 -7 12 0"/>' +
        '<path d="M58 148 q6 -7 12 0 q6 -7 12 0"/>' +
        '<path d="M120 40 q6 -7 12 0 q6 -7 12 0"/></g>',
        "#EFE6CF");
    },
    lightStorm: function () {
      return svgWrap(
        '<polygon points="128,96 196,66 196,116" fill="#F4E9C8" opacity="0.85"/>' +
        '<g stroke="#8FA3B8" stroke-width="2.4" stroke-linecap="round" opacity="0.8">' +
        '<path d="M22 30 l-8 16 M52 22 l-8 16 M84 34 l-8 16 M30 74 l-8 16 M64 82 l-8 16"/></g>' +
        '<polygon points="86,226 96,96 116,96 126,226" fill="#F2EFE8"/>' +
        '<polygon points="91,168 121,168 119,146 93,146" fill="#C0392B"/>' +
        '<polygon points="94,122 118,122 117,104 95,104" fill="#C0392B"/>' +
        '<rect x="94" y="78" width="24" height="18" fill="#1A1A18"/>' +
        '<rect x="90" y="72" width="32" height="6" fill="#1A1A18"/>' +
        '<polygon points="52,240 84,214 132,214 168,240" fill="#1A1A18"/>' +
        '<g fill="none" stroke="#2246A8" stroke-width="3.4" stroke-linecap="round">' +
        '<path d="M8 226 q14 -8 28 0 t28 0 M140 230 q14 -8 28 0 t24 0"/></g>',
        "#DDD6C4");
    },
    longTide: function () {
      return svgWrap(
        '<path d="M138 26 a30 30 0 1 0 12 56 a24 24 0 1 1 -12 -56 Z" fill="#EFE6CF"/>' +
        '<g fill="none" stroke="#9DB4E8" stroke-width="3.4" stroke-linecap="round">' +
        '<path d="M10 138 q18 -9 36 0 t36 0 t36 0 t36 0 t36 0"/>' +
        '<path d="M10 168 q18 -9 36 0 t36 0 t36 0 t36 0 t36 0" opacity="0.75"/>' +
        '<path d="M10 198 q18 -9 36 0 t36 0 t36 0 t36 0 t36 0" opacity="0.5"/></g>',
        "#1D3A6E");
    },
    quietWar: function () {
      return svgWrap(
        '<path d="M100 8 C56 8 40 44 40 84 L40 150 C40 168 52 176 60 164 L60 96 C60 62 76 44 100 44 C124 44 140 62 140 96 L140 164 C148 176 160 168 160 150 L160 84 C160 44 144 8 100 8 Z" fill="#141412"/>' +
        '<ellipse cx="100" cy="118" rx="41" ry="56" fill="#C9BBA6"/>' +
        '<path d="M100 62 C72 62 60 84 59 104 C72 84 84 78 100 78 C116 78 128 84 141 104 C140 84 128 62 100 62 Z" fill="#141412"/>' +
        '<g stroke="#1A1A18" stroke-width="3.6" stroke-linecap="round" fill="none">' +
        '<path d="M72 118 q9 6 18 0"/><path d="M110 118 q9 6 18 0"/></g>' +
        '<path d="M100 122 L96 140 q4 3 8 0" fill="none" stroke="#1A1A18" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M86 158 q14 7 28 0" fill="none" stroke="#7A2A24" stroke-width="4" stroke-linecap="round"/>',
        "#2A2A28");
    },
    redDoor: function () {
      return svgWrap(
        '<rect x="58" y="30" width="84" height="180" fill="#3A1214"/>' +
        '<rect x="66" y="38" width="68" height="164" fill="#B3312A"/>' +
        '<rect x="76" y="50" width="48" height="58" fill="none" stroke="#5E1B1B" stroke-width="4"/>' +
        '<rect x="76" y="122" width="48" height="58" fill="none" stroke="#5E1B1B" stroke-width="4"/>' +
        '<circle cx="126" cy="122" r="4.5" fill="#EFE6CF"/>' +
        '<g fill="#100D0D"><circle cx="164" cy="96" r="10"/>' +
        '<path d="M164 106 C154 106 150 116 150 130 L150 210 L158 210 L160 156 L164 210 L172 210 L174 130 C174 116 172 106 164 106 Z"/></g>',
        "#5E1B1B");
    }
  };

  /* ---------------- film data ---------------- */

  var FILMS = [
    { year: 1958, title: "The Silent Valley", genre: "Drama", jp: "静かな谷", romaji: "Shizukana Tani", runtime: 118, stream: false, bg: "#232320", light: false, art: "valley",
      synopsis: "A widowed surveyor returns to the mountain valley that took his brother, hired to map a road the village does not want. Vasari shoots the peaks like indifferent gods, and the silence between father and son becomes the loudest sound in the film." },
    { year: 1962, title: "The Blue Hour", genre: "Romance", jp: "青い時間", romaji: "Aoi Jikan", runtime: 104, stream: false, bg: "#2246A8", light: false, art: "blueHour",
      synopsis: "A lighthouse keeper's daughter and a cartographer who only visits at dusk meet for one summer in the twenty minutes when the sea turns cobalt. Their affair exists entirely inside that blue hour, and ends the day he finally arrives at noon." },
    { year: 1964, title: "River of Salt", genre: "Drama", jp: "塩の川", romaji: "Shio no Kawa", runtime: 121, stream: true, bg: "#E8DFC8", light: true, art: "riverSalt",
      synopsis: "Three generations of salt farmers fight over a river that is slowly turning their fields white and worthless. When the youngest sells his share to a coastal company, the family must decide what a river is worth once it stops feeding anyone." },
    { year: 1966, title: "The Last Summer", genre: "Drama", jp: "最後の夏", romaji: "Saigo no Natsu", runtime: 99, stream: false, bg: "#26221E", light: false, art: "lastSummer",
      synopsis: "On the last August before the factory closes, four friends promise to burn their school uniforms on the hill above town. A small film about heat, petrol, and the exact moment childhood becomes evidence." },
    { year: 1969, title: "The Green Road", genre: "Adventure", jp: "緑の道", romaji: "Midori no Michi", runtime: 112, stream: false, bg: "#14594A", light: false, art: "greenRoad",
      synopsis: "A postal rider takes a decommissioned mountain route to deliver one final letter: a pardon that arrives thirty years late. Vasari's only true adventure film, shot on real switchback roads with the camera bolted to the motorcycle." },
    { year: 1971, title: "Noon in Ashes", genre: "Western", jp: "灰の正午", romaji: "Hai no Shōgo", runtime: 108, stream: true, bg: "#E3D9BE", light: true, art: "noonAshes",
      synopsis: "A retired gunfighter turned schoolteacher must hold a dust-choked town's only well against the railroad's men until the noon train brings a judge. The duel, when it comes, lasts eleven seconds and settles nothing." },
    { year: 1973, title: "The Observer", genre: "Thriller", jp: "観察者", romaji: "Kansatsusha", runtime: 96, stream: false, bg: "#DCD2B8", light: true, art: "observer",
      synopsis: "A census taker in a port city becomes convinced that the man in apartment 4B does not exist on any register, yet watches him through a curtain every night. A cold, elegant thriller about the violence of being counted, and of not being." },
    { year: 1975, title: "The Fallen Birds", genre: "Drama", jp: "落ちた鳥", romaji: "Ochita Tori", runtime: 115, stream: false, bg: "#EFE7D3", light: true, art: "fallenBirds",
      synopsis: "An orchard family watches its swallows fail to return for the third spring, while the youngest daughter keeps a notebook of every bird that falls. Vasari's quietest film, and the one he refused to explain for the rest of his life." },
    { year: 1978, title: "Light in the Storm", genre: "Drama", jp: "嵐の灯", romaji: "Arashi no Hi", runtime: 107, stream: false, bg: "#D8CFB4", light: true, art: "lightStorm",
      synopsis: "During the worst storm of the century, a lighthouse keeper climbs the tower with a broken leg to keep the lamp turning by hand. Below him, the village argues about whether the light is a promise or a debt." },
    { year: 1981, title: "The Long Tide", genre: "Romance", jp: "長い潮", romaji: "Nagai Shio", runtime: 123, stream: true, bg: "#1D3A6E", light: false, art: "longTide",
      synopsis: "Two tidal-flat fishermen, married to other people for thirty years, have shared the same stretch of shore every dawn without ever speaking. When the flats are sold for a marina, they finally have one conversation, at low tide, in the mud." },
    { year: 1985, title: "A Quiet War", genre: "War Drama", jp: "静かな戦争", romaji: "Shizukana Sensō", runtime: 131, stream: false, bg: "#33322E", light: false, art: "quietWar",
      synopsis: "A military nurse keeps a ward of soldiers who are forbidden to speak about the battle that injured them, and begins writing their stories on the backs of supply lists. The war is never shown; only its paperwork, and its silences." },
    { year: 1989, title: "Red Door", genre: "Mystery", jp: "赤い扉", romaji: "Akai Tobira", runtime: 101, stream: false, bg: "#7A1F1F", light: false, art: "redDoor",
      synopsis: "A locksmith is hired to open a red door in a house where every other door stands open, and is told only that he must not look inside. Vasari's final film ends, famously, one frame before the door swings wide." }
  ];

  function decadeOf(film) { return Math.floor(film.year / 10) * 10; }

  /* ---------------- elements ---------------- */

  var track = document.getElementById("shelfTrack");
  var scroller = document.getElementById("shelfScroller");
  var viewport = document.getElementById("shelfViewport");
  var featuredEl = document.getElementById("featured");
  var coverEl = document.getElementById("cover");
  var coverInner = document.getElementById("coverInner");
  var coverTitle = document.getElementById("coverTitle");
  var coverArt = document.getElementById("coverArt");
  var openBtn = document.getElementById("openBtn");
  var captionEl = document.getElementById("caption");
  var captionTitle = document.getElementById("captionTitle");
  var captionRomaji = document.getElementById("captionRomaji");
  var captionJp = document.getElementById("captionJp");
  var captionYear = document.getElementById("captionYear");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var dialog = document.getElementById("detailDialog");
  var detailClose = document.getElementById("detailClose");
  var detailArt = document.getElementById("detailArt");
  var detailTitle = document.getElementById("detailTitle");
  var detailMeta = document.getElementById("detailMeta");
  var detailRomaji = document.getElementById("detailRomaji");
  var detailJp = document.getElementById("detailJp");
  var detailSynopsis = document.getElementById("detailSynopsis");
  var detailStream = document.getElementById("detailStream");

  var featuredIndex = 5; /* Noon in Ashes (1971), as in the reference's first paint */
  var spineEls = [];

  /* ---------------- render: spines ---------------- */

  FILMS.forEach(function (film, i) {
    var v = ((i * 37) % 13) - 6; /* deterministic height/offset variation */
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "spine" + (film.light ? " on-light" : "");
    btn.style.backgroundColor = film.bg;
    btn.style.height = "calc(var(--spine-h) + " + v + "px)";
    btn.style.transform = "translateY(" + (v % 5) + "px)";
    btn.setAttribute("aria-label", "Feature " + film.title + " (" + film.year + ")");
    btn.innerHTML =
      '<span class="spine-art">' + ART[film.art]() + "</span>" +
      '<span class="spine-title"><span>' + film.title + "</span></span>" +
      '<span class="spine-foot"><span class="spine-maker">Vasari</span>' +
      '<span class="spine-vhs">VHS</span></span>' +
      '<span class="spine-edge" aria-hidden="true"></span>';
    btn.addEventListener("click", function () {
      if (suppressClick) return;
      var wasFeatured = i === featuredIndex;
      selectFilm(i, { scroll: true });
      if (wasFeatured) openDetail();
    });
    track.appendChild(btn);
    spineEls.push(btn);
  });

  /* ---------------- render: featured + caption ---------------- */

  function tiltFor(i) { return i % 2 === 0 ? -3 : 2.6; }

  function paintFeatured(i) {
    var film = FILMS[i];
    coverEl.style.backgroundColor = film.bg;
    coverEl.classList.toggle("on-light", film.light);
    coverEl.style.transform =
      "perspective(1100px) rotateY(-9deg) rotate(" + tiltFor(i) + "deg)";
    coverTitle.textContent = film.title;
    coverArt.innerHTML = ART[film.art]();
    featuredEl.setAttribute("aria-label", "Featured tape: " + film.title + " (" + film.year + ")");
    openBtn.setAttribute("aria-label", "Open details for " + film.title);
  }

  function paintCaption(i) {
    var film = FILMS[i];
    captionTitle.textContent = film.title;
    captionRomaji.textContent = film.romaji;
    captionJp.textContent = film.jp;
    captionYear.textContent = film.year;
  }

  function swapWithTransition(paintFn) {
    if (reduceMotion.matches) { paintFn(); return; }
    coverInner.classList.add("leaving");
    captionEl.classList.add("leaving");
    window.setTimeout(function () {
      paintFn();
      coverInner.classList.remove("leaving");
      captionEl.classList.remove("leaving");
      coverInner.classList.remove("enter");
      captionEl.classList.remove("enter");
      void coverInner.offsetWidth; /* restart the enter animation */
      coverInner.classList.add("enter");
      captionEl.classList.add("enter");
    }, 170);
  }

  function updateFilters() {
    var active = String(decadeOf(FILMS[featuredIndex]));
    filterBtns.forEach(function (b) {
      var isActive = b.getAttribute("data-decade") === active;
      b.classList.toggle("is-active", isActive);
      if (isActive) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }

  function centerSpine(i, smooth) {
    var el = spineEls[i];
    if (!el) return;
    var target = el.offsetLeft - (scroller.clientWidth / 2 - el.offsetWidth / 2);
    scroller.scrollTo({
      left: Math.max(0, target),
      behavior: smooth && !reduceMotion.matches ? "smooth" : "auto"
    });
  }

  function selectFilm(i, opts) {
    opts = opts || {};
    var wrapped = ((i % FILMS.length) + FILMS.length) % FILMS.length;
    var changed = wrapped !== featuredIndex;
    featuredIndex = wrapped;
    spineEls.forEach(function (el, j) {
      el.classList.toggle("is-featured", j === featuredIndex);
    });
    if (changed) {
      swapWithTransition(function () {
        paintFeatured(featuredIndex);
        paintCaption(featuredIndex);
      });
    } else {
      paintFeatured(featuredIndex);
      paintCaption(featuredIndex);
    }
    updateFilters();
    if (opts.scroll) centerSpine(featuredIndex, true);
  }

  /* ---------------- filters ---------------- */

  filterBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var d = b.getAttribute("data-decade");
      if (d === "all") { selectFilm(0, { scroll: true }); return; }
      var target = parseInt(d, 10);
      for (var i = 0; i < FILMS.length; i++) {
        if (decadeOf(FILMS[i]) === target) { selectFilm(i, { scroll: true }); return; }
      }
    });
  });

  /* ---------------- prev / next ---------------- */

  prevBtn.addEventListener("click", function () { selectFilm(featuredIndex - 1, { scroll: true }); });
  nextBtn.addEventListener("click", function () { selectFilm(featuredIndex + 1, { scroll: true }); });

  /* ---------------- drag + wheel browsing ---------------- */

  var drag = { active: false, startX: 0, startLeft: 0, moved: false };
  var suppressClick = false;

  scroller.addEventListener("pointerdown", function (e) {
    drag.active = true;
    drag.moved = false;
    drag.startX = e.clientX;
    drag.startLeft = scroller.scrollLeft;
  });
  window.addEventListener("pointermove", function (e) {
    if (!drag.active) return;
    var dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) {
      drag.moved = true;
      scroller.classList.add("is-dragging");
      scroller.scrollLeft = drag.startLeft - dx;
    }
  });
  window.addEventListener("pointerup", function () {
    if (drag.active && drag.moved) {
      suppressClick = true;
      window.setTimeout(function () { suppressClick = false; }, 90);
    }
    drag.active = false;
    scroller.classList.remove("is-dragging");
  });

  viewport.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    var max = scroller.scrollWidth - scroller.clientWidth;
    if (max <= 0) return;
    var next = scroller.scrollLeft + e.deltaY;
    if (next > 0 && next < max) {
      e.preventDefault();
      scroller.scrollLeft = next;
    }
  }, { passive: false });

  /* ---------------- detail dialog ---------------- */

  var lastFocus = null;

  function openDetail() {
    var film = FILMS[featuredIndex];
    detailArt.innerHTML = ART[film.art]();
    detailArt.style.backgroundColor = film.bg;
    detailTitle.textContent = film.title;
    detailMeta.textContent = film.year + " · " + film.genre + " · " + film.runtime + " min";
    detailRomaji.textContent = film.romaji;
    detailJp.textContent = film.jp;
    detailSynopsis.textContent = film.synopsis;
    if (film.stream) {
      detailStream.innerHTML =
        '<button type="button" class="watch-btn" id="watchBtn">Watch — Archive Channel</button>' +
        '<p class="watch-note" id="watchNote" hidden>This is a fictional archive — playback is disabled.</p>';
      document.getElementById("watchBtn").addEventListener("click", function () {
        document.getElementById("watchNote").hidden = false;
      });
    } else {
      detailStream.innerHTML =
        '<p class="no-stream">No stream exists for this title. Archive screening only.</p>';
    }
    lastFocus = openBtn;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    detailClose.focus();
  }

  function closeDetail() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  openBtn.addEventListener("click", openDetail);
  detailClose.addEventListener("click", closeDetail);
  dialog.addEventListener("close", function () {
    if (lastFocus) lastFocus.focus();
  });
  dialog.addEventListener("click", function (e) {
    var r = dialog.getBoundingClientRect();
    var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) closeDetail();
  });

  /* ---------------- keyboard ---------------- */

  document.addEventListener("keydown", function (e) {
    var dialogOpen = dialog.open;
    if (e.key === "Escape" && dialogOpen) { closeDetail(); return; }
    if (dialogOpen) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectFilm(featuredIndex + 1, { scroll: true });
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectFilm(featuredIndex - 1, { scroll: true });
    } else if (e.key === "Enter") {
      var t = e.target;
      var onControl = t && (t.tagName === "BUTTON" || t.tagName === "A");
      if (!onControl) { e.preventDefault(); openDetail(); }
    }
  });

  /* ---------------- init ---------------- */

  paintFeatured(featuredIndex);
  paintCaption(featuredIndex);
  spineEls.forEach(function (el, j) {
    el.classList.toggle("is-featured", j === featuredIndex);
  });
  updateFilters();
  window.requestAnimationFrame(function () { centerSpine(featuredIndex, false); });
  window.addEventListener("resize", function () { centerSpine(featuredIndex, false); });
})();
