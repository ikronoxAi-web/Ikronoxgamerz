// IKRONOX premium frame: ambient decoration, settings sheet, frame modes.
// Settings persist in localStorage under "ikronoxSettings".
(function () {
  "use strict";
  var KEY = "ikronoxSettings";
  var defaults = { sound: true, volume: 70, haptic: true, frame: "mobile", theme: "purple", calm: false };
  var cfg = Object.assign({}, defaults);
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (_) {} }

  var GAMES = {
    "perfect-stop": { best: "perfectStopBest", how: "Tap STOP when the moving marker is inside the green zone. Center hits earn a PERFECT bonus!" },
    "teer-kidhar": { best: "teerKidharBest", how: "Tap the button in the direction the big arrow points!" },
    "ginti-pakdo": { best: "gintiPakdoBest", how: "Count the stars on screen and tap the right number!" },
    "rang-tap": { best: "rangTapBest", how: "Tap the circle in the color named at the top!" },
    "jodi-milao": { best: "jodiMilaoBest", how: "First memorize the cards, then tap two matching cards!" },
    "bada-kaun":   { best: "badaKaunBest",    how: "Two number cards appear — tap the bigger number. Faster correct taps earn more points!" },
    "alag-kaun":   { best: "alagKaunBest",    how: "All emojis look the same except one. Tap the odd one — faster means more points!" },
    "gayab-kaun":  { best: "gayabKaunBest",   how: "Memorize the emojis, then they disappear. Tap where the asked emoji was!" },
    "echo-ulta":   { best: "echoUltaBest",    how: "Watch the color order, then tap the pads in REVERSE order. Round 1 starts with just 2 steps." },
    "target-jodo": { best: "targetJodoBest",  how: "Tap number tiles that add up exactly to the target. A wrong total clears your selection." },
    "hinglish-padho": { best: "hinglishPadhoBest", how: "Listen, read and pick the correct answers — from A E I O U to real chat replies." },
    "neon-dodge":  { best: "neonDodgeBest",   how: "Drag to move the bottom bar and dodge the falling blocks. The longer you survive, the higher your score!" },
    "number-rush": { best: "numberRushBest", how: "Tap the numbers in order: 1, 2, 3 and so on, before time runs out!" },
    "shape-match": { best: "shapeMatchBest", how: "Tap the same shape as the one shown at the top — watch the shape, not the color!" },
    "color-word": { best: "colorWordBest", how: "Tap the ink color, not the word! The word RED may be written in green ink." },
    "true-or-false": { best: "trueOrFalseBest", how: "Is the answer correct? Tap TRUE if it is right, FALSE if it is wrong!" },
    "sky-hop": { best: "skyHopBest", how: "Tap to jump over spikes! Tap again in the air for a double jump. Grab coins!" }
  };
  var path = location.pathname;
  var gameId = Object.keys(GAMES).find(function (id) { return path.indexOf(id) >= 0; }) || null;
  var gear = document.getElementById("gearBtn");
  var isGame = !!gear;

  /* ---------- ambient decoration ---------- */
  var amb = document.createElement("div");
  amb.id = "ikAmbient";
  amb.setAttribute("aria-hidden", "true");
  amb.innerHTML =
    '<canvas id="ikDust"></canvas>' +
    (isGame ? '' :
      '<div class="ik-corner tl"></div><div class="ik-corner tr"></div>' +
      '<div class="ik-corner bl"></div><div class="ik-corner br"></div>') +
    '<div class="ik-badge live"><span class="dot"></span>LIVE</div>' +
    '<div class="ik-badge brain">🧠 BRAIN</div>';
  document.body.appendChild(amb);

  // lightweight star dust (skipped in calm mode)
  var dust = amb.querySelector("#ikDust"), dctx = dust.getContext("2d"), stars = [];
  function sizeDust() {
    dust.width = innerWidth; dust.height = innerHeight;
    stars = Array.from({ length: 34 }, function () {
      return { x: Math.random() * dust.width, y: Math.random() * dust.height,
               r: Math.random() * 1.8 + 0.6, s: Math.random() * 0.25 + 0.06,
               p: Math.random() * Math.PI * 2 };
    });
  }
  sizeDust(); addEventListener("resize", sizeDust);
  (function dustLoop(t) {
    if (!cfg.calm) {
      dctx.clearRect(0, 0, dust.width, dust.height);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        st.y -= st.s; if (st.y < -4) { st.y = dust.height + 4; st.x = Math.random() * dust.width; }
        dctx.globalAlpha = 0.35 + 0.35 * Math.sin(t / 900 + st.p);
        dctx.fillStyle = "#e9d5ff";
        dctx.beginPath(); dctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); dctx.fill();
      }
      dctx.globalAlpha = 1;
    }
    requestAnimationFrame(dustLoop);
  })(0);

  /* ---------- apply settings ---------- */
  function applySound() {
    try {
      if (window.SoundFX) {
        if (SoundFX.setMuted) SoundFX.setMuted(!cfg.sound);
        if (SoundFX.setVolume) SoundFX.setVolume(cfg.volume / 100);
      }
    } catch (_) {}
  }
  function applyAll() {
    document.documentElement.dataset.ikTheme = cfg.theme;
    document.documentElement.classList.toggle("ik-calm", !!cfg.calm);
    if (isGame) {
      document.body.classList.add("ik-game");
      document.body.classList.toggle("ik-auto", cfg.frame !== "mobile");
    }
    applySound();
  }
  applyAll();
  // games initialise their own mute state on load; re-assert ours shortly after
  setTimeout(applySound, 60);

  // gentle haptic on taps (gameplay buttons/cells)
  document.addEventListener("pointerdown", function (e) {
    if (cfg.haptic && navigator.vibrate && e.target.closest("button,.cell,.pad,.tile,.option-tile")) {
      try { navigator.vibrate(8); } catch (_) {}
    }
  }, { passive: true });

  if (!isGame) return; // homepage: decoration only, design untouched

  /* ---------- premium settings sheet ---------- */
  var wrap = document.createElement("div");
  wrap.id = "ikSheetWrap";
  var how = gameId ? GAMES[gameId].how : "Play and sharpen your brain!";
  wrap.innerHTML =
    '<div id="ikSheet" role="dialog" aria-modal="true" aria-label="Settings">' +
    '<h2>⚙️ Settings <button class="ik-x" id="ikClose" aria-label="Close">✕</button></h2>' +
    '<div class="ik-row"><div>🔊 Sound Effects<small>Soft natural sounds</small></div>' +
      '<button class="ik-toggle" id="ikSound" aria-label="Toggle sound"></button></div>' +
    '<div class="ik-row"><div>Volume<small id="ikVolLabel"></small></div>' +
      '<input type="range" id="ikVol" min="0" max="100" step="1" aria-label="Volume"></div>' +
    '<div class="ik-row"><div>📳 Haptic / Vibration<small>Gentle vibration on tap</small></div>' +
      '<button class="ik-toggle" id="ikHaptic" aria-label="Toggle vibration"></button></div>' +
    '<div style="padding:13px 2px;border-top:1px solid rgba(255,255,255,.09)">' +
      '<div style="font-weight:800">📱🖥️ Screen / Frame Mode</div>' +
      '<div class="ik-seg" id="ikFrame">' +
        '<button data-v="mobile">📱 Mobile Frame</button>' +
        '<button data-v="auto">🖥️ Auto Device Fit</button>' +
        '<button data-v="full">⛶ Fullscreen</button>' +
      '</div></div>' +
    '<div class="ik-row"><div>🎨 Theme<small>Neon accent color</small></div>' +
      '<div class="ik-swatches" id="ikThemes">' +
        '<button class="ik-swatch" data-v="purple" aria-label="Neon Purple" style="background:linear-gradient(135deg,#a855f7,#ec4899)"></button>' +
        '<button class="ik-swatch" data-v="cyan" aria-label="Cyber Cyan" style="background:linear-gradient(135deg,#22d3ee,#818cf8)"></button>' +
        '<button class="ik-swatch" data-v="gold" aria-label="Sunset Gold" style="background:linear-gradient(135deg,#f59e0b,#facc15)"></button>' +
        '<button class="ik-swatch" data-v="pink" aria-label="Royal Pink" style="background:linear-gradient(135deg,#ec4899,#f472b6)"></button>' +
      '</div></div>' +
    '<div class="ik-row"><div>🌙 Calm Mode<small>Fewer particles and less motion</small></div>' +
      '<button class="ik-toggle" id="ikCalm" aria-label="Toggle calm mode"></button></div>' +
    '<div class="ik-howto"><b>📖 How to Play</b><br>' + how + '</div>' +
    '<button class="ik-reset" id="ikReset">🗑️ Reset Best Score</button>' +
    '<button class="ik-done" id="ikDone">Save / Done</button>' +
    '</div>';
  document.body.appendChild(wrap);
  var $ = function (id) { return document.getElementById(id); };

  function refresh() {
    $("ikSound").classList.toggle("on", !!cfg.sound);
    $("ikHaptic").classList.toggle("on", !!cfg.haptic);
    $("ikCalm").classList.toggle("on", !!cfg.calm);
    $("ikVol").value = cfg.volume;
    $("ikVolLabel").textContent = cfg.volume + "%";
    wrap.querySelectorAll("#ikFrame button").forEach(function (b) {
      b.classList.toggle("sel", b.dataset.v === cfg.frame);
    });
    wrap.querySelectorAll("#ikThemes .ik-swatch").forEach(function (b) {
      b.classList.toggle("sel", b.dataset.v === cfg.theme);
    });
  }
  function openSheet() { refresh(); wrap.classList.add("open"); gear.classList.add("ik-open"); }
  function closeSheet() { wrap.classList.remove("open"); gear.classList.remove("ik-open"); save(); applyAll(); }

  gear.addEventListener("click", function (e) {
    e.stopPropagation();
    wrap.classList.contains("open") ? closeSheet() : openSheet();
  });
  $("ikClose").onclick = closeSheet;
  $("ikDone").onclick = closeSheet;
  wrap.addEventListener("click", function (e) { if (e.target === wrap) closeSheet(); });

  $("ikSound").onclick = function () { cfg.sound = !cfg.sound; save(); applySound(); refresh(); };
  $("ikVol").oninput = function () { cfg.volume = Number(this.value); save(); applySound(); refresh(); };
  $("ikHaptic").onclick = function () {
    cfg.haptic = !cfg.haptic; save(); refresh();
    if (cfg.haptic && navigator.vibrate) { try { navigator.vibrate(15); } catch (_) {} }
  };
  $("ikCalm").onclick = function () { cfg.calm = !cfg.calm; save(); applyAll(); refresh(); };
  wrap.querySelectorAll("#ikFrame button").forEach(function (b) {
    b.onclick = async function () {
      cfg.frame = b.dataset.v; save(); applyAll(); refresh();
      try {
        if (cfg.frame === "full" && !document.fullscreenElement)
          await document.documentElement.requestFullscreen();
        else if (cfg.frame !== "full" && document.fullscreenElement)
          await document.exitFullscreen();
      } catch (_) {}
    };
  });
  wrap.querySelectorAll("#ikThemes .ik-swatch").forEach(function (b) {
    b.onclick = function () { cfg.theme = b.dataset.v; save(); applyAll(); refresh(); };
  });
  $("ikReset").onclick = function () {
    if (!gameId) return;
    if (!confirm("Best score reset kar dein? Ye wapas nahi aayega.")) return;
    try { localStorage.setItem(GAMES[gameId].best, "0"); } catch (_) {}
    ["bestTop", "best"].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.textContent = "0";
    });
    this.textContent = "✅ Best score reset ho gaya";
    setTimeout(function () { $("ikReset").textContent = "🗑️ Reset Best Score"; }, 1800);
  };
})();
