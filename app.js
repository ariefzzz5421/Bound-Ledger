/* ============================================================
   Leon Vasari — Filmography
   A continuous requestAnimationFrame physics loop drives a row
   of 36 tapes (12 films × 3 loops). Each tape is a 3D box whose
   spine face morphs into its cover face as it nears the centre.
   ============================================================ */
(function () {
  "use strict";

  var motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = motionMq.matches;
  if (typeof motionMq.addEventListener === "function") {
    motionMq.addEventListener("change", function (e) { reduced = e.matches; });
  }

  /* ---------------- original SVG artwork ----------------
     One bold 1970s-poster scene per film. Each returns a full
     <svg> that paints its own background, reused on the spine
     (mini), the cover face and the detail poster. */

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
      /* Bold horse-and-rider side silhouette: barrel body, raised
         neck and head, four straight legs in stride, swept tail,
         rider with hat and reins, sun disc top-right, ground line. */
      return svgWrap(
        '<circle cx="160" cy="42" r="19" fill="#2246A8"/>' +
        '<g fill="#1A1A18">' +
        '<polygon points="58,110 42,128 48,170 60,148 63,122"/>' +              /* tail */
        '<polygon points="62,138 71,138 69,202 60,202"/>' +                     /* rear leg, back */
        '<polygon points="76,140 85,140 95,202 86,202"/>' +                     /* rear leg, forward stride */
        '<polygon points="118,140 127,140 121,202 112,202"/>' +                 /* front leg, back stride */
        '<polygon points="131,138 140,138 144,202 135,202"/>' +                 /* front leg, front */
        '<path d="M56 114 Q100 102 142 112 L147 138 Q102 152 60 142 Z"/>' +    /* barrel */
        '<polygon points="133,116 155,82 171,89 151,124"/>' +                   /* neck */
        '<polygon points="155,84 159,72 165,83"/>' +                            /* ear */
        '<polygon points="152,80 178,82 186,93 170,101 154,95"/>' +            /* head + muzzle */
        '</g>' +
        '<polygon points="90,100 121,98 125,114 94,116" fill="#2246A8"/>' +     /* saddle blanket */
        '<g fill="#1A1A18">' +
        '<polygon points="97,98 108,96 125,120 119,148 110,148 104,123 95,111"/>' + /* rider leg */
        '<polygon points="92,62 109,60 113,102 94,104"/>' +                     /* rider torso */
        '<polygon points="106,70 130,90 125,97 101,79"/>' +                     /* rider arm */
        '<circle cx="100" cy="50" r="8.5"/>' +                                  /* rider head */
        '<polygon points="93,40 95,29 107,28 109,39"/>' +                       /* hat crown */
        '<polygon points="84,42 114,38 115,43 85,47"/>' +                       /* hat brim */
        '</g>' +
        '<path d="M127 93 L160 90" stroke="#1A1A18" stroke-width="2.5" fill="none"/>' + /* reins */
        '<rect x="14" y="202" width="172" height="4" fill="#1A1A18"/>' +        /* ground line */
        '<rect x="30" y="214" width="52" height="3" fill="#2246A8"/>',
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

  /* ---------------- film data (unchanged from v1) ---------------- */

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

  var N = FILMS.length;      /* 12 */
  var LOOPS = 3;             /* 36 virtual tapes */
  var TOTAL = N * LOOPS;

  /* ---------------- elements ---------------- */

  var shelf = document.getElementById("shelf");
  var stage = document.getElementById("stage");
  var playBtn = document.getElementById("playBtn");
  var cursorEl = document.getElementById("cursor");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var indicator = document.querySelector(".decades .indicator");
  var masks = {
    title: document.getElementById("capTitleMask"),
    sub: document.getElementById("capSubMask"),
    year: document.getElementById("capYearMask")
  };
  var detail = document.getElementById("detail");
  var closeBtn = document.getElementById("detailClose");
  var detailKicker = document.getElementById("detailKicker");
  var detailTitle = document.getElementById("detailTitle");
  var detailMeta = document.getElementById("detailMeta");
  var detailSynopsis = document.getElementById("detailSynopsis");
  var watchBtn = document.getElementById("watchBtn");
  var watchStatus = document.getElementById("watchStatus");
  var detailPoster = document.getElementById("detailPoster");

  /* ---------------- state ---------------- */

  var W = window.innerWidth, H = 0, ws = 0, d = 0, gap = 0;
  var s = 5, T = 5;               /* scroll position / target (Noon in Ashes) */
  var active = -1;
  var isOpen = false, closing = false;
  var dragging = false;
  var hover = -1;
  var mx = window.innerWidth / 2, my = window.innerHeight / 2;
  var cx = mx, cy = my;
  var tiltX = 0, tiltY = 0;
  var suppressClick = false;
  var dragState = null;
  var wheelTimer = null;
  var last = performance.now();
  var tapes = [];

  /* ---------------- helpers ---------------- */

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smooth(x) { return x * x * (3 - 2 * x); }
  function relative(v, pos) { return mod(v - pos + TOTAL / 2, TOTAL) - TOTAL / 2; }

  function placement(r) {
    var B = Math.abs(r) < 1
      ? (r + Math.sin(Math.PI * r) / Math.PI) / 2
      : Math.sign(r) * 0.5;
    return r * (ws + gap) + (d - ws + 1.6 * gap) * B;
  }

  /* ---------------- face content builders ---------------- */

  function spineInner(film) {
    return '<span class="spine-inner">' +
      '<span class="spine-art">' + ART[film.art]() + "</span>" +
      '<span class="spine-title"><span>' + film.title + "</span></span>" +
      '<span class="spine-foot"><span class="spine-maker">VASARI</span>' +
      '<span class="spine-vhs">VHS</span></span>' +
      '<span class="spine-edge" aria-hidden="true"></span>' +
      "</span>";
  }

  function coverInner(film) {
    return '<span class="cover-inner">' +
      '<span class="cover-kicker lbl">A LEON VASARI FILM</span>' +
      '<span class="cover-title">' + film.title + "</span>" +
      '<span class="cover-art">' + ART[film.art]() + "</span>" +
      '<span class="cover-foot"><span class="cover-vhs">VHS</span></span>' +
      "</span>";
  }

  /* ---------------- build tapes ---------------- */

  for (var v = 0; v < TOTAL; v++) {
    (function (v) {
      var film = FILMS[v % N];
      var el = document.createElement("button");
      el.type = "button";
      el.className = "tape";
      el.setAttribute("aria-label", film.title + " (" + film.year + ")");

      var sp = document.createElement("span");
      sp.className = "face sp" + (film.light ? " on-light" : "");
      sp.style.backgroundColor = film.bg;
      sp.innerHTML = spineInner(film);

      var cv = document.createElement("span");
      cv.className = "face cv" + (film.light ? " on-light" : "");
      cv.style.backgroundColor = film.bg;
      cv.innerHTML = coverInner(film);

      el.appendChild(sp);
      el.appendChild(cv);
      stage.appendChild(el);

      var tp = { v: v, el: el, sp: sp, cv: cv, lift: 0, r: 0 };
      tapes.push(tp);

      el.addEventListener("click", function () {
        if (suppressClick) { suppressClick = false; return; }
        if (isOpen) return;
        var r = tp.r;
        if (Math.abs(r) < 0.5) openDetail();
        else T = Math.round(T + r);
      });
      el.addEventListener("pointerenter", function () { hover = v; });
      el.addEventListener("pointerleave", function () { if (hover === v) hover = -1; });
    })(v);
  }

  /* ---------------- measure ---------------- */

  var probe = document.createElement("div");
  probe.style.cssText = "position:absolute;left:0;top:0;width:0;height:var(--H);visibility:hidden;pointer-events:none;";
  probe.setAttribute("aria-hidden", "true");
  document.body.appendChild(probe);

  function measure() {
    W = window.innerWidth;
    H = probe.getBoundingClientRect().height;
    ws = H * 142 / 840;
    d = H * 474 / 900;
    gap = H * 0.03;
    stage.style.setProperty("--ws", ws + "px");
    stage.style.setProperty("--d", d + "px");
    document.documentElement.style.setProperty("--ws", ws + "px");
    document.documentElement.style.setProperty("--d", d + "px");
    updateIndicator();
  }

  /* ---------------- caption ---------------- */

  function captionLine(mask, value, dir, initial) {
    if (initial || reduced) {
      mask.innerHTML = "";
      var only = document.createElement("span");
      only.textContent = value;
      mask.appendChild(only);
      return;
    }
    var prev = mask.lastElementChild;
    var prevTransform = "none";
    if (prev) {
      var cs = window.getComputedStyle(prev).transform;
      if (cs && cs !== "none") prevTransform = cs;
    }
    if (mask.getAnimations) {
      mask.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    }
    Array.prototype.slice.call(mask.children).forEach(function (child) {
      if (child !== prev) child.remove();
    });
    var incoming = document.createElement("span");
    incoming.textContent = value;
    mask.appendChild(incoming);
    var ease = "cubic-bezier(.2,.8,.2,1)";
    var animIn = incoming.animate(
      [{ transform: "translateY(" + dir * 105 + "%)" }, { transform: "translateY(0%)" }],
      { duration: 650, easing: ease, fill: "both" }
    );
    animIn.onfinish = function () {
      animIn.cancel();
      if (mask.lastElementChild === incoming) incoming.style.transform = "translateY(0)";
    };
    if (prev) {
      var animOut = prev.animate(
        [{ transform: prevTransform }, { transform: "translateY(" + (-dir * 105) + "%)" }],
        { duration: 650, easing: ease, fill: "both" }
      );
      animOut.onfinish = function () { prev.remove(); };
    }
  }

  function updateIndicator() {
    var cur = null;
    tabs.forEach(function (t) { if (t.getAttribute("aria-current") === "true") cur = t; });
    if (!cur) { indicator.style.width = "0px"; return; }
    indicator.style.width = cur.offsetWidth + "px";
    indicator.style.transform = "translateX(" + cur.offsetLeft + "px)";
  }

  function setActive(i, dir, initial) {
    active = mod(i, N);
    var f = FILMS[active];
    captionLine(masks.title, f.title, dir, initial);
    captionLine(masks.sub, f.romaji + " / " + f.jp, dir, initial);
    captionLine(masks.year, String(f.year), dir, initial);
    var dec = String(Math.floor(f.year / 10) * 10);
    tabs.forEach(function (t) {
      if (t.getAttribute("data-decade") === dec) t.setAttribute("aria-current", "true");
      else t.removeAttribute("aria-current");
    });
    updateIndicator();
  }

  /* ---------------- navigation ---------------- */

  function move(n) {
    if (isOpen) return;
    T = Math.round(T) + n;
  }

  prevBtn.addEventListener("click", function () { move(-1); });
  nextBtn.addEventListener("click", function () { move(1); });
  playBtn.addEventListener("click", function () { openDetail(); });

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      if (isOpen) return;
      var decade = tab.getAttribute("data-decade");
      var idx = 0;
      if (decade !== "all") {
        var target = parseInt(decade, 10);
        for (var i = 0; i < N; i++) {
          if (Math.floor(FILMS[i].year / 10) * 10 === target) { idx = i; break; }
        }
      }
      var current = mod(Math.round(T), N);
      var delta = mod(idx - current + 6, N) - 6;
      T = Math.round(T) + delta;
    });
  });

  /* ---------------- wheel + drag on the shelf ---------------- */

  shelf.addEventListener("wheel", function (e) {
    if (isOpen) return;
    e.preventDefault();
    var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    T += delta / (ws + gap) * 0.5;
    window.clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(function () { T = Math.round(T); }, 160);
  }, { passive: false });

  shelf.addEventListener("pointerdown", function (e) {
    if (isOpen) return;
    dragState = { x: e.clientX, target: T };
    dragging = false;
    try { shelf.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
  });
  shelf.addEventListener("pointermove", function (e) {
    if (!dragState) return;
    var dx = e.clientX - dragState.x;
    if (Math.abs(dx) > 5) dragging = true;
    if (dragging) T = dragState.target - dx / (ws + gap);
  });
  function endDrag() {
    if (!dragState) return;
    if (dragging) {
      T = Math.round(T);
      suppressClick = true;
      window.setTimeout(function () { suppressClick = false; }, 120);
    }
    dragging = false;
    dragState = null;
  }
  shelf.addEventListener("pointerup", endDrag);
  shelf.addEventListener("pointercancel", endDrag);

  window.addEventListener("pointermove", function (e) {
    mx = e.clientX;
    my = e.clientY;
  });

  /* ---------------- keyboard ---------------- */

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen) { closeDetail(); return; }
    if (isOpen) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
    else if (e.key === "Enter" &&
             (document.activeElement === document.body || document.activeElement === shelf)) {
      e.preventDefault();
      openDetail();
    }
  });

  /* ---------------- detail ---------------- */

  function centeredTape() {
    var best = null, bestR = Infinity;
    tapes.forEach(function (tp) {
      var r = Math.abs(relative(tp.v, s));
      if (r < bestR) { bestR = r; best = tp; }
    });
    return best;
  }

  function coverInset() {
    var rect = centeredTape().cv.getBoundingClientRect();
    return {
      rect: rect,
      css: "inset(" + Math.round(rect.top) + "px " +
        Math.round(window.innerWidth - rect.right) + "px " +
        Math.round(window.innerHeight - rect.bottom) + "px " +
        Math.round(rect.left) + "px round 3px)"
    };
  }

  function setShellInert(on) {
    Array.prototype.slice.call(document.body.children).forEach(function (el) {
      if (el === detail || el === cursorEl || el === probe) return;
      if (el.classList && el.classList.contains("grain")) return;
      if (el.tagName === "SCRIPT") return;
      el.inert = on;
    });
  }

  function openDetail() {
    if (isOpen) return;
    isOpen = true;
    T = Math.round(s);
    s = T;
    var f = FILMS[mod(Math.round(s), N)];
    detailKicker.textContent = f.romaji + " / " + f.jp;
    detailTitle.textContent = f.title;
    detailMeta.textContent = f.year + " / " + f.genre + " / " + f.runtime + " MIN";
    detailSynopsis.textContent = f.synopsis;
    watchStatus.textContent = "";

    detailPoster.innerHTML = "";
    var poster = document.createElement("div");
    poster.className = "poster" + (f.light ? " on-light" : "");
    poster.style.backgroundColor = f.bg;
    poster.innerHTML = coverInner(f);
    detailPoster.appendChild(poster);

    var info = coverInset();
    detail.style.visibility = "visible";
    detail.setAttribute("aria-hidden", "false");
    setShellInert(true);
    detail.style.transformOrigin =
      (info.rect.left + info.rect.width / 2) + "px " +
      (info.rect.top + info.rect.height / 2) + "px";
    detail.scrollTop = 0;

    var anim = detail.animate(
      [{ clipPath: info.css, transform: "rotate(-4.5deg)" },
       { clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "rotate(0deg)" }],
      { duration: reduced ? 1 : 1050, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" }
    );
    anim.onfinish = function () {
      detail.style.transform = "none";
      anim.cancel();
    };

    var inners = detail.querySelectorAll(".detail-copy .reveal > *");
    Array.prototype.forEach.call(inners, function (el, i) {
      var a = el.animate(
        [{ transform: "translateY(110%)" }, { transform: "translateY(0%)" }],
        { duration: reduced ? 1 : 900, delay: reduced ? 0 : 620 + i * 75,
          easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }
      );
      a.onfinish = function () {
        a.cancel();
        el.style.transform = "translateY(0)";
      };
    });

    var bloom = poster.animate(
      [{ clipPath: "circle(0% at 50% 50%)", opacity: "0" },
       { clipPath: "circle(75% at 50% 50%)", opacity: "1" }],
      { duration: reduced ? 1 : 1250, delay: reduced ? 0 : 500,
        easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }
    );
    bloom.onfinish = function () {
      bloom.cancel();
      poster.style.clipPath = "none";
      poster.style.opacity = "1";
    };

    closeBtn.focus();
  }

  function closeDetail() {
    if (!isOpen || closing) return;
    closing = true;
    var info = coverInset();
    var anim = detail.animate(
      [{ clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "rotate(0deg)" },
       { clipPath: info.css, transform: "rotate(-4.5deg)" }],
      { duration: reduced ? 1 : 850, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" }
    );
    anim.onfinish = function () {
      anim.cancel();
      detail.style.visibility = "hidden";
      detail.setAttribute("aria-hidden", "true");
      if (detail.getAnimations) {
        detail.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
      }
      detail.style.transform = "";
      setShellInert(false);
      isOpen = false;
      closing = false;
      playBtn.focus();
    };
  }

  closeBtn.addEventListener("click", closeDetail);
  watchBtn.addEventListener("click", function () {
    watchStatus.textContent = "This fictional film is not available to stream.";
  });

  /* ---------------- share links ---------------- */

  var shareUrl = encodeURIComponent(window.location.href);
  document.getElementById("shareFb").href =
    "https://www.facebook.com/sharer/sharer.php?u=" + shareUrl;
  document.getElementById("shareTw").href =
    "https://twitter.com/intent/tweet?url=" + shareUrl;

  /* ---------------- frame loop ---------------- */

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!(dt > 0)) dt = 0.016;

    /* damped scroll toward target */
    var k = reduced ? 1000 : dragging ? 18 : 5.2;
    s += (T - s) * (1 - Math.exp(-k * dt));
    if (Math.abs(s) > 48) {
      var shift = 0;
      while (Math.abs(s) > 48) { var step = Math.sign(s) * N; s -= step; shift += step; }
      T -= shift;
    }

    var nextActive = mod(Math.round(s), N);
    if (nextActive !== active) setActive(nextActive, Math.sign(T - s) || 1);

    /* mouse tilt */
    var cyShelf = window.innerHeight / 2;
    var inCover = !isOpen &&
      Math.abs(mx - W / 2) < 0.55 * d &&
      Math.abs(my - cyShelf) < 0.55 * H &&
      Math.abs(T - s) < 0.3;
    var tiltTargetY = inCover ? (mx - W / 2) / (0.55 * d) * 9 : (mx - W / 2) / W * 5;
    var tiltTargetX = inCover ? -(my - cyShelf) / (H / 2) * 6 : 0;
    var tf = 1 - Math.exp(-7 * dt);
    tiltY += (tiltTargetY - tiltY) * tf;
    tiltX += (tiltTargetX - tiltX) * tf;

    /* tapes */
    for (var i = 0; i < tapes.length; i++) {
      var tp = tapes[i];
      var r = relative(tp.v, s);
      tp.r = r;
      var liftTarget = (!isOpen && hover === tp.v && Math.abs(r) > 0.5) ? 1 : 0;
      tp.lift += (liftTarget - tp.lift) * (reduced ? 1 : 1 - Math.exp(-12 * dt));
      var x = placement(r);
      if (Math.abs(x) > W / 2 + 1.5 * d) {
        tp.el.style.visibility = "hidden";
        continue;
      }
      tp.el.style.visibility = "visible";
      var o = smooth(clamp(1 - Math.abs(r), 0, 1));
      var y = -o * 0.025 * H - tp.lift * 0.045 * H;
      var z = o * 0.2 * H;
      tp.el.style.transform =
        "translate3d(" + x + "px," + y + "px," + z + "px)" +
        " rotateZ(" + (-4.5 * o) + "deg)" +
        " rotateX(" + (tiltX * o) + "deg)" +
        " rotateY(" + (-90 * o + tiltY * o) + "deg)";
      tp.el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));
      tp.sp.style.setProperty("--shade", (o * 0.55).toFixed(3));
      tp.cv.style.setProperty("--shade", ((1 - o) * 0.5).toFixed(3));
      tp.el.tabIndex = Math.abs(r) < 7 ? 0 : -1;
    }

    /* play button */
    var p = smooth(clamp(1 - Math.abs(T - s) * 3, 0, 1));
    playBtn.style.transform = "scale(" + (isOpen ? 0 : p) + ")";
    playBtn.style.pointerEvents = (isOpen || p < 0.5) ? "none" : "auto";

    /* custom cursor */
    var cf = 1 - Math.exp(-16 * dt);
    cx += (mx - cx) * cf;
    cy += (my - cy) * cf;
    cursorEl.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
    var hit = document.elementFromPoint(mx, my);
    var btn = hit && hit.closest ? hit.closest("button, a") : null;
    var cls = "cursor" + (inCover ? " open"
      : (!isOpen && hover >= 0) ? " spine"
      : btn ? " btn" : "");
    if (cursorEl.className !== cls) cursorEl.className = cls;

    window.requestAnimationFrame(frame);
  }

  /* ---------------- init ---------------- */

  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateIndicator);
  }
  setActive(5, 1, true);
  window.requestAnimationFrame(function (now) {
    last = now;
    window.requestAnimationFrame(frame);
  });
})();
