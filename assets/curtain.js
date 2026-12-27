/* ============================================================
   GymOS welcome — "curtain" strips, card 3D reveal & gold orbs
   ------------------------------------------------------------
   Timeline:
   1. Backs (curtain slats & right-side cards start flipped)
   2. Curtain 3D flip -> shadow settles
   3. Right-side cards 3D flip reveal
   4. Vertical light sweep (there and back) every 8 seconds.
   ============================================================ */

(function () {
  "use strict";

  var stage = document.querySelector(".stage");
  var canvas = document.getElementById("curtain");
  var video = document.getElementById("gymVideo");
  var welcome = document.querySelector(".welcome");
  var welcomeCard = document.querySelector(".welcome-card");
  var platformCard = document.querySelector(".platform-count");

  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  /* ---- Inject 3D Card Flip Styles & Opaque Back Faces ---- */
  var cards = [welcomeCard, platformCard].filter(Boolean);
  if (cards.length > 0 && !reduceMotion.matches) {
    var styleEl = document.createElement("style");
    styleEl.textContent =
      ".panel { perspective: 1400px; }" +
      ".gymos-card-3d {" +
      "  transform-style: preserve-3d;" +
      "  transform: rotateY(180deg);" +
      "  transition: transform 0.95s cubic-bezier(0.22, 0.61, 0.36, 1), border-color 0.35s ease, box-shadow 0.35s ease !important;" +
      "}" +
      /* إخفاء محتويات الكارت الأمامية تماماً وهو مقلوب */
      ".gymos-card-3d:not(.is-flipped) > *:not(.gymos-card-back) {" +
      "  opacity: 0 !important;" +
      "  visibility: hidden !important;" +
      "}" +
      ".gymos-card-3d > *:not(.gymos-card-back) {" +
      "  transition: opacity 0.2s ease 0.35s;" +
      "  backface-visibility: hidden;" +
      "  -webkit-backface-visibility: hidden;" +
      "}" +
      ".gymos-card-back {" +
      "  position: absolute;" +
      "  inset: -1px;" +
      "  border-radius: inherit;" +
      "  background: radial-gradient(circle at 50% 50%, #1c140b 0%, #0a0908 100%) !important;" +
      "  border: 1px solid rgba(235, 189, 75, 0.32);" +
      "  box-shadow: inset 0 0 35px rgba(0, 0, 0, 0.95);" +
      "  transform: rotateY(180deg) translateZ(1px);" +
      "  backface-visibility: hidden;" +
      "  -webkit-backface-visibility: hidden;" +
      "  pointer-events: none;" +
      "  z-index: 20;" +
      "}" +
      ".gymos-card-3d.is-flipped {" +
      "  transform: rotateY(0deg);" +
      "}";
    document.head.appendChild(styleEl);

    cards.forEach(function (card, idx) {
      card.classList.add("gymos-card-3d");
      card.style.transitionDelay = idx * 0.16 + "s";
      var backFace = document.createElement("div");
      backFace.className = "gymos-card-back";
      card.appendChild(backFace);
    });
  }

  function revealCards(show) {
    cards.forEach(function (card, idx) {
      if (show) {
        card.style.transitionDelay = idx * 0.16 + "s";
        card.classList.add("is-flipped");
        setTimeout(function () {
          card.style.transitionDelay = "0s";
        }, 1100);
      } else {
        card.style.transitionDelay = "0s";
        card.classList.remove("is-flipped");
      }
    });
  }

  /* ---- Ambient Gold Orbs (4 Floating Spots + Mouse Interaction) ---- */
  if (welcome) {
    var orbCount = 4;
    var orbs = [];

    for (var k = 0; k < orbCount; k++) {
      var orb = document.createElement("div");
      var size = 260 + k * 55;
      orb.style.position = "absolute";
      orb.style.width = size + "px";
      orb.style.height = size + "px";
      orb.style.borderRadius = "50%";
      orb.style.background = "radial-gradient(circle, rgba(255, 204, 60, 0.2) 0%, rgba(255, 204, 60, 0.06) 42%, transparent 72%)";
      orb.style.pointerEvents = "none";
      orb.style.zIndex = "0";
      orb.style.willChange = "transform";
      orb.style.transition = "transform " + (6 + k * 1.5) + "s ease-in-out";
      welcome.appendChild(orb);
      orbs.push(orb);
    }

    var orbTimerId = null;
    var isWelcomeVisible = true;
    var moveOrbs = function () {
      if (document.hidden || !isWelcomeVisible) return;
      for (var m = 0; m < orbs.length; m++) {
        var maxX = window.innerWidth - 150;
        var maxY = window.innerHeight - 150;
        var x = m < 2 ? Math.random() * (maxX * 0.5) : maxX * 0.45 + Math.random() * (maxX * 0.55);
        var y = Math.random() * maxY;
        orbs[m].style.transform = "translate(" + x + "px, " + y + "px)";
      }
    };

    moveOrbs();
    orbTimerId = setInterval(moveOrbs, 6500);

    welcome.addEventListener("mousemove", function (e) {
      if (orbs[0]) {
        orbs[0].style.transition = "transform 1.2s ease-out";
        orbs[0].style.transform = "translate(" + (e.clientX - 110) + "px, " + (e.clientY - 110) + "px)";
      }
    });

    welcome.addEventListener("mouseleave", function () {
      if (orbs[0]) {
        orbs[0].style.transition = "transform 6s ease-in-out";
      }
    });
  }

  if (!stage || !canvas || !video) return;

  /* ---- knobs ------------------------------------------------- */
  const OFFSETS = [-0.026, 0.037, -0.062, 0.011, 0.054, -0.04, 0.023, -0.014, 0.045];
  const MAX_OFFSET = 0.068;
  const SEAM_WIDTH = 0.0016;
  const FALLBACK_STRIPS = 9;

  const TIMING = {
    hold: 250,
    wave: 2000,
    flip: 900,
    shadow: 900,
    sweepWait: 400,
    sweepPass: 1800,
    sweepEvery: 8000
  };

  const BACK_COLOR = "#1a1108";
  const PAGE_BLACK = "#080809";
  const SLICES = 24;
  const PERSPECTIVE = 3.5;

  const ctx = canvas.getContext("2d", { alpha: false });

  const makeLayer = () => {
    const el = document.createElement("canvas");
    return { el, ctx: el.getContext("2d") };
  };
  const front = makeLayer();
  const back = makeLayer();
  const shade = makeLayer();
  const sheen = makeLayer();

  const still = new Image();
  let stillReady = false;
  still.addEventListener("load", () => {
    stillReady = true;
    needsDraw = true;
  });
  const posterPath = video.getAttribute("poster");
  if (posterPath) still.src = posterPath;

  let dpr = 1;
  let W = 0;
  let H = 0;
  let strips = FALLBACK_STRIPS;
  let needsDraw = true;
  let lastTime = -1;
  let hasFrame = false;
  let introStart = null;
  let settled = false;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const stripEdge = (i) => Math.round((i * W) / strips);

  function stripCount() {
    const n = parseInt(getComputedStyle(stage).getPropertyValue("--strips"), 10);
    return n > 0 ? n : FALLBACK_STRIPS;
  }

  function source() {
    if (reduceMotion.matches && stillReady) return still;
    if (video.readyState >= 2) return video;
    return stillReady ? still : null;
  }

  function buildBack() {
    const w = Math.ceil(W / strips);
    back.el.width = w;
    back.el.height = H;
    const g = back.ctx;

    g.fillStyle = BACK_COLOR;
    g.fillRect(0, 0, w, H);

    const side = g.createLinearGradient(0, 0, w, 0);
    side.addColorStop(0, "rgba(0,0,0,0.55)");
    side.addColorStop(0.35, "rgba(0,0,0,0)");
    side.addColorStop(0.5, "rgba(235,189,75,0.07)");
    side.addColorStop(0.65, "rgba(0,0,0,0)");
    side.addColorStop(1, "rgba(0,0,0,0.55)");
    g.fillStyle = side;
    g.fillRect(0, 0, w, H);

    const fall = g.createLinearGradient(0, 0, 0, H);
    fall.addColorStop(0, "rgba(0,0,0,0.35)");
    fall.addColorStop(0.3, "rgba(0,0,0,0)");
    fall.addColorStop(1, "rgba(0,0,0,0.45)");
    g.fillStyle = fall;
    g.fillRect(0, 0, w, H);
  }

  function buildShade() {
    shade.el.width = W;
    shade.el.height = H;
    const g = shade.ctx;

    g.fillStyle = "rgba(6,4,2,0.2)";
    g.fillRect(0, 0, W, H);

    g.save();
    g.translate(W / 2, H * 0.46);
    g.scale(W / 2, H / 2);
    const v = g.createRadialGradient(0, 0, 0.35, 0, 0, 1.45);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.72)");
    g.fillStyle = v;
    g.fillRect(-1, -1, 2, 2);
    g.restore();

    const floor = g.createLinearGradient(0, H * 0.6, 0, H);
    floor.addColorStop(0, "rgba(0,0,0,0)");
    floor.addColorStop(1, "rgba(0,0,0,0.45)");
    g.fillStyle = floor;
    g.fillRect(0, 0, W, H);
  }

  function buildSheen() {
    const w = Math.max(2, Math.round(W * 0.28));
    sheen.el.width = w;
    sheen.el.height = 1;
    const g = sheen.ctx;
    const band = g.createLinearGradient(0, 0, w, 0);
    band.addColorStop(0, "rgba(235,189,75,0)");
    band.addColorStop(0.3, "rgba(235,189,75,0.14)");
    band.addColorStop(0.47, "rgba(247,211,116,0.34)");
    band.addColorStop(0.5, "rgba(255,248,225,0.55)");
    band.addColorStop(0.53, "rgba(247,211,116,0.34)");
    band.addColorStop(0.7, "rgba(235,189,75,0.14)");
    band.addColorStop(1, "rgba(235,189,75,0)");
    g.fillStyle = band;
    g.fillRect(0, 0, w, 1);
  }

  function composeFront() {
    const src = source();
    if (!src) return false;
    const vw = src.videoWidth || src.naturalWidth;
    const vh = src.videoHeight || src.naturalHeight;
    if (!vw || !vh) return false;

    const scale = Math.max(W / vw, (H * (1 + 2 * MAX_OFFSET)) / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;
    const slack = (dh - H) / 2;
    const g = front.ctx;

    for (let i = 0; i < strips; i++) {
      const x0 = stripEdge(i);
      const raw = (OFFSETS[i % OFFSETS.length] || 0) * H;
      const offset = Math.min(slack, Math.max(-slack, raw));
      g.save();
      g.beginPath();
      g.rect(x0, 0, stripEdge(i + 1) - x0, H);
      g.clip();
      g.drawImage(src, dx, dy + offset, dw, dh);
      g.restore();
    }
    return true;
  }
  /* ---- drawing ---- */

  function drawSeams() {
    const seam = Math.max(1, Math.round(Math.max(1, (W / dpr) * SEAM_WIDTH) * dpr));
    ctx.fillStyle = "rgba(8, 8, 9, 0.65)";
    for (let j = 1; j < strips; j++) {
      ctx.fillRect(stripEdge(j) - (seam >> 1), 0, seam, H);
    }
  }

  function drawTurningStrip(i, turn) {
    const x0 = stripEdge(i);
    const sw = stripEdge(i + 1) - x0;
    const angle = Math.PI * (1 - turn);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const showFront = cos > 0;
    const width = Math.abs(cos);
    if (width < 0.004) return;

    const cx = x0 + sw / 2;
    const camera = sw * PERSPECTIVE;

    const project = (u) => {
      const local = (u - 0.5) * sw;
      const depth = (showFront ? 1 : -1) * local * sin;
      const k = camera / (camera + depth);
      return { x: cx + local * width * k, h: H * k };
    };

    const left = project(0);
    const right = project(1);
    const outline = () => {
      ctx.beginPath();
      ctx.moveTo(left.x, (H - left.h) / 2);
      ctx.lineTo(right.x, (H - right.h) / 2);
      ctx.lineTo(right.x, (H + right.h) / 2);
      ctx.lineTo(left.x, (H + left.h) / 2);
      ctx.closePath();
    };

    const img = showFront ? front.el : back.el;
    const sx0 = showFront ? x0 : 0;
    const srcW = showFront ? sw : back.el.width;

    ctx.save();
    outline();
    ctx.clip();
    for (let s = 0; s < SLICES; s++) {
      const a = project(s / SLICES);
      const b = project((s + 1) / SLICES);
      const h = Math.max(a.h, b.h);
      ctx.drawImage(img, sx0 + (s / SLICES) * srcW, 0, srcW / SLICES, H, a.x, (H - h) / 2, b.x - a.x + 1, h);
    }
    ctx.restore();

    outline();
    ctx.fillStyle = `rgba(0,0,0,${0.7 * (1 - width)})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(247,211,116,${0.55 * sin})`;
    ctx.lineWidth = dpr;
    ctx.stroke();
  }

  function drawIntro(elapsed) {
    ctx.fillStyle = PAGE_BLACK;
    ctx.fillRect(0, 0, W, H);

    const stagger = strips > 1 ? (TIMING.wave - TIMING.flip) / (strips - 1) : 0;
    for (let i = 0; i < strips; i++) {
      const t = clamp01((elapsed - TIMING.hold - i * stagger) / TIMING.flip);
      drawTurningStrip(i, easeInOut(t));
    }
  }

  function sweepPosition(elapsed) {
    const first = TIMING.hold + TIMING.wave + TIMING.shadow + TIMING.sweepWait;
    if (reduceMotion.matches || elapsed < first) return null;
    const t = (elapsed - first) % TIMING.sweepEvery;
    if (t >= TIMING.sweepPass * 2) return null;
    const p = t / TIMING.sweepPass;
    return easeInOut(p <= 1 ? p : 2 - p);
  }

  function drawSettled(shadowAmount, sweep) {
    ctx.drawImage(front.el, 0, 0);

    ctx.globalAlpha = shadowAmount;
    ctx.drawImage(shade.el, 0, 0);
    ctx.globalAlpha = 1;

    if (sweep !== null) {
      const bw = sheen.el.width;
      ctx.globalCompositeOperation = "screen";
      ctx.drawImage(sheen.el, -bw + sweep * (W + bw), 0, bw, H);
      ctx.globalCompositeOperation = "source-over";
    }

    drawSeams();
  }

  function setSettled(value) {
    settled = value;
    stage.classList.toggle("is-revealed", value);
    revealCards(value);
  }

  let sweeping = false;
  let shading = false;
  let paintedTime = -1;

  function render(now) {
    if (!W || !H) return;

    const time = video.currentTime;
    if (needsDraw || time !== lastTime) {
      if (composeFront()) {
        hasFrame = true;
        lastTime = time;
      }
    }

    if (reduceMotion.matches) {
      if (!hasFrame) return;
      if (!settled) setSettled(true);
      if (needsDraw) drawSettled(1, null);
      needsDraw = false;
      return;
    }

    if (introStart === null) {
      if (!hasFrame) {
        drawIntro(0);
        needsDraw = false;
        return;
      }
      introStart = now;
    }

    const elapsed = now - introStart;
    const flipEnd = TIMING.hold + TIMING.wave;

    if (elapsed < flipEnd) {
      drawIntro(elapsed);
      needsDraw = false;
      return;
    }
    if (!settled) {
      setSettled(true);
      needsDraw = true;
    }

    const shadowAmount = easeInOut(clamp01((elapsed - flipEnd) / TIMING.shadow));
    const sweep = sweepPosition(elapsed);
    const animating = shadowAmount < 1 || sweep !== null;

    if (animating || needsDraw || shading || sweeping || time !== paintedTime) {
      drawSettled(shadowAmount, sweep);
      paintedTime = time;
    }
    shading = shadowAmount < 1;
    sweeping = sweep !== null;
    needsDraw = false;
  }

  let rafId = 0;
  let manuallyPaused = false;
  let stageInView = true;
  let lastSettledPaint = 0;

  function shouldRunCurtain() {
    return !manuallyPaused && !document.hidden && stageInView;
  }

  function tick(now) {
    if (!shouldRunCurtain()) {
      rafId = 0;
      return;
    }
    if (!settled || shading || sweeping || needsDraw || now - lastSettledPaint >= 32) {
      if (settled && !shading && !sweeping) lastSettledPaint = now;
      render(now);
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!rafId && shouldRunCurtain()) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (!video.paused) video.pause();
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    const n = stripCount();
    if (w === W && h === H && n === strips) return;
    W = w;
    H = h;
    strips = n;
    canvas.width = front.el.width = W;
    canvas.height = front.el.height = H;
    buildBack();
    buildShade();
    buildSheen();
    needsDraw = true;
    render(performance.now());
  }

  function play() {
    if (!shouldRunCurtain()) return;
    const p = video.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        stage.addEventListener("click", () => {
          if (shouldRunCurtain()) video.play().catch(() => {});
        }, { once: true });
      });
    }
  }

  function applyMotionPreference() {
    if (reduceMotion.matches) {
      stopLoop();
      introStart = -1e9;
      revealCards(true);
      needsDraw = true;
      render(performance.now());
    } else if (shouldRunCurtain()) {
      play();
      startLoop();
    }
    needsDraw = true;
  }

  /* ---- wire up ---- */

  ["loadeddata", "seeked", "playing", "canplay"].forEach((name) =>
    video.addEventListener(name, () => {
      needsDraw = true;
    })
  );

  if (window.ResizeObserver) {
    new ResizeObserver(resize).observe(stage);
  } else {
    window.addEventListener("resize", resize);
  }
  if (window.IntersectionObserver && welcome) {
    new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        stageInView = visible;
        isWelcomeVisible = visible;
        if (visible && shouldRunCurtain() && !reduceMotion.matches) {
          play();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    ).observe(welcome);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopLoop();
    } else if (shouldRunCurtain() && !reduceMotion.matches) {
      play();
      startLoop();
    }
  });
  window.addEventListener("orientationchange", () => setTimeout(resize, 250));

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", applyMotionPreference);
  } else if (reduceMotion.addListener) {
    reduceMotion.addListener(applyMotionPreference);
  }

  if (reduceMotion.matches) {
    stage.classList.add("is-revealed");
    revealCards(true);
  }
  resize();
  if (reduceMotion.matches) video.pause();
  else {
    play();
    startLoop();
  }

  window.gymosCurtain = {
    redraw() {
      needsDraw = true;
      render(performance.now());
    },
    replay() {
      introStart = null;
      setSettled(false);
      needsDraw = true;
      startLoop();
    },
    pause() {
      manuallyPaused = true;
      isWelcomeVisible = false;
      if (orbTimerId) {
        clearInterval(orbTimerId);
        orbTimerId = null;
      }
      stopLoop();
    },
    resume() {
      manuallyPaused = false;
      isWelcomeVisible = stageInView;
      if (!orbTimerId && typeof moveOrbs === "function") {
        orbTimerId = setInterval(moveOrbs, 6500);
      }
      if (shouldRunCurtain() && !reduceMotion.matches) {
        play();
        startLoop();
      }
    },
    offsets: OFFSETS
  };
})();
