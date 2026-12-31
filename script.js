(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // Personalization State (also supports URL params ?to=&from=&note=&phrase=)
  // ---------------------------------------------------------------------------
  const params = new URLSearchParams(window.location.search);
  const state = {
    to: (params.get("to") || "Kanak").trim().slice(0, 28) || "Kanak",
    from: (params.get("from") || "Gulshan").trim().slice(0, 28) || "Gulshan",
    note: (params.get("note") || "").trim().slice(0, 320),
    phrase: (params.get("phrase") || "I love you").trim().slice(0, 24) || "I love you",
  };

  // DOM Elements
  const introOverlay = document.getElementById("introOverlay");
  const openLetterBtn = document.getElementById("openLetterBtn");
  const mainContent = document.getElementById("mainContent");
  const introToName = document.getElementById("introToName");
  const heroToName = document.getElementById("heroToName");
  const letterGreeting = document.getElementById("letterGreeting");
  const letterFromName = document.getElementById("letterFromName");
  const letterBody = document.getElementById("letterBody");

  const roseStage = document.getElementById("roseStage");
  const roseCanvas = document.getElementById("roseCanvas");
  const rebloomBtn = document.getElementById("rebloomBtn");
  const downloadRoseBtn = document.getElementById("downloadRoseBtn");

  // Book page-flip DOM
  const bookStage = document.getElementById("bookStage");
  const bookPages = Array.from(document.querySelectorAll(".book-page"));
  const prevPageBtn = document.getElementById("prevPageBtn");
  const nextPageBtn = document.getElementById("nextPageBtn");
  const pageCounter = document.getElementById("pageCounter");
  const pageDots = Array.from(document.querySelectorAll(".page-dot"));

  const bgCanvas = document.getElementById("bgCanvas");

  const forgiveYesBtn = document.getElementById("forgiveYesBtn");
  const forgiveWaitBtn = document.getElementById("forgiveWaitBtn");
  const forgiveReadyBtn = document.getElementById("forgiveReadyBtn");
  const forgiveButtons = document.getElementById("forgiveButtons");
  const responseYes = document.getElementById("responseYes");
  const responseWait = document.getElementById("responseWait");
  const celebrateAgainBtn = document.getElementById("celebrateAgainBtn");

  const musicToggle = document.getElementById("musicToggle");
  const musicIcon = document.getElementById("musicIcon");
  const musicLabel = document.getElementById("musicLabel");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function applyPersonalization() {
    introToName.textContent = state.to.toUpperCase();
    heroToName.textContent = state.to;
    letterGreeting.textContent = `Dear ${state.to},`;
    letterFromName.textContent = state.from;

    const existingCustom = document.getElementById("customNotePara");
    if (existingCustom) existingCustom.remove();
    if (state.note) {
      const p = document.createElement("p");
      p.id = "customNotePara";
      p.innerHTML = `<strong style="color:#f6d4a8;font-weight:500;">Ek khaas baat:</strong> ${escapeHtml(state.note)}`;
      letterBody.appendChild(p);
    }
  }

  applyPersonalization();

  // ---------------------------------------------------------------------------
  // Gentle Web Audio Music Box (optional, user-initiated)
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  let musicPlaying = false;
  let melodyTimer = null;
  let melodyStep = 0;

  const melody = [
    349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
    293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
    392.0, 466.16, 587.33, 698.46, 587.33, 466.16,
    261.63, 392.0, 523.25, 659.25, 523.25, 392.0,
  ];

  function playNote(freq) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc2.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = audioCtx.createGain();
    g2.gain.setValueAtTime(0.08, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.65);
    osc2.stop(now + 1.65);
  }

  function startMusic() {
    try {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          showToast("Audio is not supported on this browser");
          return;
        }
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      musicPlaying = true;
      musicIcon.textContent = "♫";
      musicLabel.textContent = "Sound On";
      if (!melodyTimer) {
        playNote(melody[melodyStep % melody.length]);
        melodyStep++;
        melodyTimer = setInterval(() => {
          if (!musicPlaying) return;
          playNote(melody[melodyStep % melody.length]);
          melodyStep++;
        }, 620);
      }
    } catch {
      musicPlaying = false;
    }
  }

  function stopMusic() {
    musicPlaying = false;
    musicIcon.textContent = "♪";
    musicLabel.textContent = "Sound Off";
    if (melodyTimer) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
  }

  musicToggle.addEventListener("click", () => {
    if (musicPlaying) stopMusic();
    else startMusic();
  });

  // ---------------------------------------------------------------------------
  // Ambient Falling Petals & Sparkles Canvas
  // ---------------------------------------------------------------------------
  const bgCtx = bgCanvas.getContext("2d");
  let bgW = 0;
  let bgH = 0;
  const ambientPetals = [];
  const sparkles = [];
  const burstParticles = [];
  const kanakHearts = [];

  // Pre-rendered Heart ("Dil") sprites made ENTIRELY out of crisp "Kanak" text!
  function buildKanakHeartSprite(primaryColor, secondaryColor) {
    const size = 180;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2 + 4;

    const drawHeartTextRing = (scale, fontSize, color, alpha, stepCount) => {
      const label = "Kanak";
      ctx.save();
      ctx.font = `600 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (scale >= 3.4) {
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 7;
      }

      // Trace parametric heart curve: x = 16 sin³(t), y = -(13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t))
      const pts = [];
      const total = 160;
      for (let i = 0; i <= total; i++) {
        const t = (i / total) * Math.PI * 2;
        const x = cx + 16 * Math.pow(Math.sin(t), 3) * scale;
        const y =
          cy -
          (13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)) *
            scale;
        pts.push({ x, y });
      }
      const segs = [];
      let len = 0;
      for (let i = 1; i < pts.length; i++) {
        const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        segs.push({ a: pts[i - 1], b: pts[i], d, acc: len });
        len += d;
      }

      const str = Array(stepCount).fill(label).join(" • ") + " • ";
      const stepDist = len / str.length;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (ch === " ") continue;
        const target = i * stepDist;
        let seg = segs[0];
        for (let s = 0; s < segs.length; s++) {
          if (segs[s].acc + segs[s].d >= target) {
            seg = segs[s];
            break;
          }
          seg = segs[s];
        }
        const f = seg.d > 0 ? (target - seg.acc) / seg.d : 0;
        const x = seg.a.x + (seg.b.x - seg.a.x) * f;
        const y = seg.a.y + (seg.b.y - seg.a.y) * f;
        let ang = Math.atan2(seg.b.y - seg.a.y, seg.b.x - seg.a.x);
        if (ang > Math.PI * 0.5 || ang < -Math.PI * 0.5) ang += Math.PI;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    };

    // Outer heart ring + inner heart ring + tiny center "Kanak"
    drawHeartTextRing(3.75, 9.2, primaryColor, 0.98, 7);
    drawHeartTextRing(2.45, 7.6, secondaryColor, 0.85, 5);
    drawHeartTextRing(1.3, 6.2, "#fff1f2", 0.72, 2);

    ctx.save();
    ctx.font = `italic 500 11px "Playfair Display", Georgia, serif`;
    ctx.fillStyle = "#fff1f2";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Kanak", cx, cy - 1);
    ctx.restore();

    return c;
  }

  const kanakHeartSprites = [
    buildKanakHeartSprite("#fda4af", "#fb7185"),
    buildKanakHeartSprite("#f6d4a8", "#fb7185"),
    buildKanakHeartSprite("#ffe4e6", "#f43f5e"),
  ];

  function spawnKanakHeart(originX, originY) {
    const sprite = kanakHeartSprites[Math.floor(Math.random() * kanakHeartSprites.length)];
    kanakHearts.push({
      sprite,
      x: originX,
      y: originY,
      vx: (Math.random() - 0.5) * 1.1,
      vy: 1.05 + Math.random() * 0.85,
      size: 62 + Math.random() * 32,
      rot: (Math.random() - 0.5) * 0.25,
      vrot: (Math.random() - 0.5) * 0.012,
      phase: Math.random() * Math.PI * 2,
      swayAmp: 0.65 + Math.random() * 0.65,
      life: 1,
      decay: 0.0036 + Math.random() * 0.0018,
    });
  }

  function resizeBg() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    bgW = window.innerWidth;
    bgH = window.innerHeight;
    bgCanvas.width = Math.floor(bgW * dpr);
    bgCanvas.height = Math.floor(bgH * dpr);
    bgCanvas.style.width = `${bgW}px`;
    bgCanvas.style.height = `${bgH}px`;
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbient() {
    ambientPetals.length = 0;
    sparkles.length = 0;
    const petalCount = bgW < 640 ? 12 : 20;
    for (let i = 0; i < petalCount; i++) {
      ambientPetals.push({
        x: Math.random() * bgW,
        y: Math.random() * bgH,
        size: 6 + Math.random() * 9,
        vy: 0.4 + Math.random() * 0.62,
        vx: -0.18 + Math.random() * 0.36,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.022,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.18 + Math.random() * 0.3,
        hue: Math.random() > 0.35 ? "#e11d48" : "#fb7185",
      });
    }
    const sparkCount = bgW < 640 ? 16 : 30;
    for (let i = 0; i < sparkCount; i++) {
      sparkles.push({
        x: Math.random() * bgW,
        y: Math.random() * bgH,
        r: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.022,
      });
    }
  }

  const tinyHearts = [];

  function spawnTinyHearts(x, y, count = 8) {
    const palette = ["#fb7185", "#fda4af", "#f43f5e", "#f6d4a8", "#ffe4e6"];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const spd = 1.2 + Math.random() * 2.8;
      tinyHearts.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.6,
        size: 3.5 + Math.random() * 4.5,
        rot: (Math.random() - 0.5) * 0.6,
        vrot: (Math.random() - 0.5) * 0.05,
        life: 1,
        decay: 0.015 + Math.random() * 0.012,
        color: palette[i % palette.length],
      });
    }
  }

  function spawnBurst(x, y, count = 26) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 5.2;
      const isText = i % 5 === 0;
      burstParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.6,
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        size: isText ? 11 + Math.random() * 4 : 6 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.08,
        kind: isText ? "text" : i % 3 === 0 ? "heart" : "petal",
        color: i % 4 === 0 ? "#f6d4a8" : i % 2 === 0 ? "#fb7185" : "#e11d48",
      });
    }
  }

  function drawPetalShape(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.9, -r * 0.6, r * 0.85, r * 0.65, 0, r);
    ctx.bezierCurveTo(-r * 0.85, r * 0.65, -r * 0.9, -r * 0.6, 0, -r);
    ctx.fill();
  }

  function drawHeartShape(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.35);
    ctx.bezierCurveTo(r * 0.5, -r * 0.45, r * 1.15, r * 0.25, 0, r);
    ctx.bezierCurveTo(-r * 1.15, r * 0.25, -r * 0.5, -r * 0.45, 0, r * 0.35);
    ctx.fill();
  }

  function tickBg() {
    bgCtx.clearRect(0, 0, bgW, bgH);

    for (const s of sparkles) {
      s.phase += s.speed;
      const alpha = 0.14 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.38;
      bgCtx.fillStyle = `rgba(255, 224, 210, ${alpha.toFixed(3)})`;
      bgCtx.beginPath();
      bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      bgCtx.fill();
    }

    for (const p of ambientPetals) {
      p.swayPhase += 0.015;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.35;
      p.rot += p.vrot;
      if (p.y > bgH + 24) {
        p.y = -20;
        p.x = Math.random() * bgW;
      }
      if (p.x < -24) p.x = bgW + 24;
      if (p.x > bgW + 24) p.x = -24;

      bgCtx.save();
      bgCtx.translate(p.x, p.y);
      bgCtx.rotate(p.rot);
      bgCtx.globalAlpha = p.alpha;
      bgCtx.fillStyle = p.hue;
      drawPetalShape(bgCtx, p.size);
      bgCtx.restore();
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.065;
      b.vx *= 0.99;
      b.rot += b.vrot;
      b.life -= b.decay;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      bgCtx.save();
      bgCtx.globalAlpha = Math.max(0, b.life);
      bgCtx.translate(b.x, b.y);
      bgCtx.fillStyle = b.color;
      if (b.kind === "text") {
        bgCtx.font = `italic 500 ${b.size}px "Playfair Display", Georgia, serif`;
        bgCtx.textAlign = "center";
        bgCtx.fillText(state.phrase, 0, 0);
      } else if (b.kind === "heart") {
        drawHeartShape(bgCtx, b.size * 0.85);
      } else {
        bgCtx.rotate(b.rot);
        drawPetalShape(bgCtx, b.size * 0.9);
      }
      bgCtx.restore();
    }

    // Falling hearts ("Dil") sculpted purely from "Kanak" text!
    for (let i = kanakHearts.length - 1; i >= 0; i--) {
      const h = kanakHearts[i];
      h.phase += 0.026;
      h.x += h.vx + Math.sin(h.phase) * h.swayAmp;
      h.y += h.vy;
      h.vy += 0.009;
      h.rot += h.vrot + Math.sin(h.phase) * 0.004;
      h.life -= h.decay;
      if (h.life <= 0 || h.y > bgH + h.size) {
        kanakHearts.splice(i, 1);
        continue;
      }
      bgCtx.save();
      bgCtx.globalAlpha = Math.max(0, Math.min(1, h.life * 1.45));
      bgCtx.translate(h.x, h.y);
      bgCtx.rotate(h.rot);
      const half = h.size / 2;
      bgCtx.drawImage(h.sprite, -half, -half, h.size, h.size);
      bgCtx.restore();
    }

    // Tiny hearts flying out on every tap across the whole page!
    for (let i = tinyHearts.length - 1; i >= 0; i--) {
      const th = tinyHearts[i];
      th.x += th.vx;
      th.y += th.vy;
      th.vy -= 0.02; // gently float upward
      th.vx *= 0.985;
      th.rot += th.vrot;
      th.life -= th.decay;
      if (th.life <= 0) {
        tinyHearts.splice(i, 1);
        continue;
      }
      bgCtx.save();
      bgCtx.globalAlpha = Math.max(0, th.life);
      bgCtx.translate(th.x, th.y);
      bgCtx.rotate(th.rot);
      bgCtx.fillStyle = th.color;
      drawHeartShape(bgCtx, th.size);
      bgCtx.restore();
    }

    requestAnimationFrame(tickBg);
  }

  resizeBg();
  initAmbient();
  window.addEventListener("resize", () => {
    resizeBg();
    initAmbient();
  });
  requestAnimationFrame(tickBg);

  // ---------------------------------------------------------------------------
  // The Hero Centerpiece: A Sculpted ROSE Flower Formed ENTIRELY of "I love you"
  // ---------------------------------------------------------------------------
  const rCtx = roseCanvas.getContext("2d");
  const BASE_W = 900;
  const BASE_H = 1080;

  const roseDpr = Math.min(window.devicePixelRatio || 1, 2);
  roseCanvas.width = BASE_W * roseDpr;
  roseCanvas.height = BASE_H * roseDpr;
  rCtx.setTransform(roseDpr, 0, 0, roseDpr, 0, 0);

  let rosePaths = [];
  let bloomStart = performance.now();
  let bloomBoost = 0;
  let swayTargetX = 0;
  let swayTargetY = 0;
  let swayX = 0;
  let swayY = 0;

  function cubicPoint(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const x =
      u * u * u * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t * t * t * p3.x;
    const y =
      u * u * u * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t * t * t * p3.y;
    return { x, y };
  }

  function samplePolyline(points) {
    const segs = [];
    let totalLen = 0;
    for (let i = 1; i < points.length; i++) {
      const dx = points[i].x - points[i - 1].x;
      const dy = points[i].y - points[i - 1].y;
      const len = Math.hypot(dx, dy);
      if (len > 0.001) {
        segs.push({ a: points[i - 1], b: points[i], len, acc: totalLen });
        totalLen += len;
      }
    }
    return { points, segs, totalLen };
  }

  function pointAlongPoly(poly, dist) {
    const clamped = Math.max(0, Math.min(poly.totalLen, dist));
    let low = 0;
    let high = poly.segs.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (poly.segs[mid].acc + poly.segs[mid].len < clamped) low = mid + 1;
      else high = mid;
    }
    const seg = poly.segs[low];
    const t = seg.len > 0 ? (clamped - seg.acc) / seg.len : 0;
    const x = seg.a.x + (seg.b.x - seg.a.x) * t;
    const y = seg.a.y + (seg.b.y - seg.a.y) * t;
    const angle = Math.atan2(seg.b.y - seg.a.y, seg.b.x - seg.a.x);
    return { x, y, angle };
  }

  function makeCuppedPetal({
    baseX,
    baseY,
    angle,
    innerOffset = 0,
    length,
    width,
    curl = 0.25,
    rows = 4,
    fontBase = 11.5,
    rimColor = "#fda4af",
    midColor = "#f43f5e",
    deepColor = "#9f1239",
    layer = 0,
  }) {
    const out = [];
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    for (let r = 0; r < rows; r++) {
      const s = 1 - r * 0.14;
      const pts = [];
      const steps = 54;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const u = (t - 0.5) * 2;
        const arch = Math.sin(t * Math.PI);
        const side = u * width * (0.68 + 0.32 * s) * (0.48 + 0.52 * Math.pow(arch, 0.55));
        const tipNotch = Math.exp(-Math.pow(u * 4.2, 2)) * 9 * s;
        const along = innerOffset + (length - innerOffset) * s * Math.pow(arch, 0.58) - tipNotch;
        const edgeCurl = Math.pow(Math.abs(u), 2.3) * curl * 22 * s;

        const lx = along - edgeCurl * 0.28;
        const ly = side + edgeCurl * Math.sign(u) * 0.18;

        const x = baseX + lx * cosA - ly * sinA;
        const y = baseY + lx * sinA + ly * cosA;
        pts.push({ x, y });
      }

      const color = r === 0 ? rimColor : r === 1 ? midColor : deepColor;
      out.push({
        poly: samplePolyline(pts),
        fontSize: Math.max(8, fontBase * (0.88 + s * 0.18)),
        color,
        alpha: r === 0 ? 0.98 : Math.max(0.42, 0.8 - r * 0.13),
        weight: r === 0 ? 600 : 400,
        glow: r === 0 ? 14 : 3,
        order: layer * 10 + r * 0.35,
        kind: "petal",
        isRim: r === 0,
      });
    }
    return out;
  }

  function makeLeaf({
    baseX,
    baseY,
    tipX,
    tipY,
    bulge,
    layer = 5,
    fontBase = 10.5,
  }) {
    const out = [];
    const dx = tipX - baseX;
    const dy = tipY - baseY;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;

    const upperPts = [];
    const lowerPts = [];
    const midPts = [];

    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const arch = Math.sin(t * Math.PI);
      const serrate = i > 3 && i < steps - 3 ? Math.sin(t * Math.PI * 12) * 3.5 * arch : 0;
      const cx = baseX + dx * t + nx * bulge * 0.22 * arch;
      const cy = baseY + dy * t + ny * bulge * 0.22 * arch;
      const spread = Math.abs(bulge) * 0.95 * Math.pow(arch, 0.82) + serrate;

      midPts.push({ x: cx, y: cy });
      upperPts.push({ x: cx + nx * spread, y: cy + ny * spread });
      lowerPts.push({ x: cx - nx * spread * 0.82, y: cy - ny * spread * 0.82 });
    }

    out.push({
      poly: samplePolyline(upperPts),
      fontSize: fontBase,
      color: "#6ee7b7",
      alpha: 0.92,
      weight: 600,
      glow: 10,
      order: layer * 10,
      kind: "leaf",
      isRim: true,
    });

    out.push({
      poly: samplePolyline(lowerPts),
      fontSize: fontBase,
      color: "#34d399",
      alpha: 0.88,
      weight: 500,
      glow: 8,
      order: layer * 10 + 0.2,
      kind: "leaf",
      isRim: true,
    });

    out.push({
      poly: samplePolyline(midPts),
      fontSize: fontBase * 0.9,
      color: "#a7f3d0",
      alpha: 0.72,
      weight: 400,
      glow: 5,
      order: layer * 10 + 0.4,
      kind: "leaf",
      isRim: false,
    });

    const innerUp = [];
    const innerDown = [];
    for (let i = 3; i <= steps - 4; i++) {
      const t = i / steps;
      const arch = Math.sin(t * Math.PI);
      const cx = baseX + dx * t + nx * bulge * 0.22 * arch;
      const cy = baseY + dy * t + ny * bulge * 0.22 * arch;
      const spread = Math.abs(bulge) * 0.48 * Math.pow(arch, 0.82);
      innerUp.push({ x: cx + nx * spread, y: cy + ny * spread });
      innerDown.push({ x: cx - nx * spread * 0.82, y: cy - ny * spread * 0.82 });
    }
    out.push({
      poly: samplePolyline(innerUp),
      fontSize: fontBase * 0.82,
      color: "#10b981",
      alpha: 0.56,
      weight: 400,
      glow: 0,
      order: layer * 10 + 0.6,
      kind: "leaf",
      isRim: false,
    });
    out.push({
      poly: samplePolyline(innerDown),
      fontSize: fontBase * 0.82,
      color: "#059669",
      alpha: 0.52,
      weight: 400,
      glow: 0,
      order: layer * 10 + 0.7,
      kind: "leaf",
      isRim: false,
    });

    return out;
  }

  function buildRoseGeometry() {
    rosePaths = [];
    const cx = 450;
    const cy = 352;

    // 1. DETAILED 3-WHORL INNER BUD SPIRAL
    const spiralSpecs = [
      { turns: 4.1, r0: 9, r1: 100, phase: -0.35, color: "#fff1f2", size: 8.2, alpha: 0.99, weight: 600, glow: 13, order: 0.0, rim: true },
      { turns: 3.6, r0: 15, r1: 93, phase: 0.95, color: "#fda4af", size: 7.4, alpha: 0.85, weight: 500, glow: 6, order: 0.2, rim: false },
      { turns: 3.1, r0: 21, r1: 86, phase: 2.15, color: "#fb7185", size: 6.9, alpha: 0.72, weight: 400, glow: 0, order: 0.4, rim: false },
    ];
    spiralSpecs.forEach((sc) => {
      const pts = [];
      const steps = 250;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = t * Math.PI * 2 * sc.turns + sc.phase;
        const rad = sc.r0 + Math.pow(t, 1.04) * (sc.r1 - sc.r0);
        const wobble = 1 + 0.13 * Math.sin(angle * 3.0 + t * 2.0) + 0.05 * Math.cos(angle * 5.0);
        pts.push({
          x: cx + Math.cos(angle) * rad * wobble,
          y: cy + Math.sin(angle) * rad * wobble * 0.92,
        });
      }
      rosePaths.push({
        poly: samplePolyline(pts),
        fontSize: sc.size,
        color: sc.color,
        alpha: sc.alpha,
        weight: sc.weight,
        glow: sc.glow,
        order: sc.order,
        kind: "spiral",
        isRim: sc.rim,
      });
    });

    // 2. INNER COLLAR PETALS (4 detailed petals, 6 rows each)
    const innerAngles = [-Math.PI * 0.56, -Math.PI * 0.04, Math.PI * 0.48, Math.PI * 1.0];
    innerAngles.forEach((a, i) => {
      rosePaths.push(
        ...makeCuppedPetal({
          baseX: cx,
          baseY: cy,
          angle: a,
          innerOffset: 82,
          length: 164 + (i % 2) * 8,
          width: 114,
          curl: 0.3,
          rows: 6,
          fontBase: 8.6,
          rimColor: "#fff1f2",
          midColor: "#fb7185",
          deepColor: "#be123c",
          layer: 1.2 + i * 0.12,
        })
      );
    });

    // 3. MIDDLE BLOOMING PETALS (6 lush petals, 6 rows each)
    const midCount = 6;
    for (let i = 0; i < midCount; i++) {
      const a = (i / midCount) * Math.PI * 2 - Math.PI * 0.32;
      rosePaths.push(
        ...makeCuppedPetal({
          baseX: cx,
          baseY: cy,
          angle: a,
          innerOffset: 114,
          length: 216 + (i % 2) * 12,
          width: 142,
          curl: 0.38,
          rows: 6,
          fontBase: 9.1,
          rimColor: "#fecdd3",
          midColor: "#f43f5e",
          deepColor: "#9f1239",
          layer: 2.0 + i * 0.1,
        })
      );
    }

    // 4. OUTER FULL-BLOOM PETALS (7 grand petals, 6 rows each)
    const outerAngles = [
      -Math.PI * 0.5,
      -Math.PI * 0.19,
      Math.PI * 0.12,
      Math.PI * 0.38,
      Math.PI * 0.62,
      Math.PI * 0.88,
      Math.PI * 1.19,
    ];
    outerAngles.forEach((a, i) => {
      const isBottom = Math.sin(a) > 0.5;
      rosePaths.push(
        ...makeCuppedPetal({
          baseX: cx,
          baseY: cy,
          angle: a,
          innerOffset: 145,
          length: isBottom ? 232 : 256,
          width: isBottom ? 136 : 150,
          curl: 0.42,
          rows: 6,
          fontBase: 9.5,
          rimColor: "#fda4af",
          midColor: "#e11d48",
          deepColor: "#881337",
          layer: 3.0 + i * 0.09,
        })
      );
    });

    // 5. CALYX (6 green sepals cradling the bottom of the rose head)
    const calyxBase = { x: cx + 2, y: cy + 234 };
    const sepals = [
      { tipX: cx - 130, tipY: cy + 194, bulge: 28 },
      { tipX: cx + 132, tipY: cy + 192, bulge: -28 },
      { tipX: cx - 78, tipY: cy + 258, bulge: 18 },
      { tipX: cx + 82, tipY: cy + 256, bulge: -18 },
      { tipX: cx - 28, tipY: cy + 278, bulge: 10 },
      { tipX: cx + 32, tipY: cy + 276, bulge: -10 },
    ];
    sepals.forEach((sp, i) => {
      const pts = [];
      for (let s = 0; s <= 28; s++) {
        const t = s / 28;
        const x =
          calyxBase.x +
          (sp.tipX - calyxBase.x) * t +
          Math.sin(t * Math.PI) * sp.bulge * 0.45;
        const y =
          calyxBase.y +
          (sp.tipY - calyxBase.y) * t +
          Math.sin(t * Math.PI) * Math.abs(sp.bulge) * 0.25;
        pts.push({ x, y });
      }
      rosePaths.push({
        poly: samplePolyline(pts),
        fontSize: 8.2,
        color: i < 2 ? "#a7f3d0" : i < 4 ? "#6ee7b7" : "#34d399",
        alpha: 0.94,
        weight: 600,
        glow: 8,
        order: 4.5 + i * 0.08,
        kind: "stem",
        isRim: true,
      });
    });

    // 6. SHADED 3-STRAND CURVED STEM
    const s0 = { x: cx + 2, y: cy + 232 };
    const s1 = { x: cx - 18, y: 730 };
    const s2 = { x: cx + 28, y: 860 };
    const s3 = { x: cx - 6, y: 985 };
    [
      { dx: -7.5, size: 8.8, color: "#6ee7b7", alpha: 0.95, glow: 8 },
      { dx: 0, size: 8.2, color: "#10b981", alpha: 0.78, glow: 0 },
      { dx: 7.5, size: 8.6, color: "#34d399", alpha: 0.88, glow: 4 },
    ].forEach((so, i) => {
      const pts = [];
      for (let k = 0; k <= 72; k++) {
        const p = cubicPoint(s0, s1, s2, s3, k / 72);
        pts.push({ x: p.x + so.dx, y: p.y });
      }
      rosePaths.push({
        poly: samplePolyline(pts),
        fontSize: so.size,
        color: so.color,
        alpha: so.alpha,
        weight: i === 1 ? 400 : 600,
        glow: so.glow,
        order: 5.0 + i * 0.06,
        kind: "stem",
        isRim: i !== 1,
      });
    });

    // 7. 2 LUSH MAIN LEAVES + 2 DELICATE UPPER LEAFLETS
    rosePaths.push(
      ...makeLeaf({ baseX: cx - 8, baseY: 748, tipX: 196, tipY: 672, bulge: -58, layer: 5.35, fontBase: 8.4 })
    );
    rosePaths.push(
      ...makeLeaf({ baseX: cx - 10, baseY: 748, tipX: 298, tipY: 642, bulge: -28, layer: 5.5, fontBase: 7.6 })
    );
    rosePaths.push(
      ...makeLeaf({ baseX: cx + 12, baseY: 848, tipX: 700, tipY: 768, bulge: 60, layer: 5.7, fontBase: 8.4 })
    );
    rosePaths.push(
      ...makeLeaf({ baseX: cx + 14, baseY: 848, tipX: 598, tipY: 740, bulge: 28, layer: 5.85, fontBase: 7.6 })
    );

    // 8. 3 tiny champagne thorns
    [
      [{ x: cx - 7, y: 794 }, { x: cx - 32, y: 786 }, { x: cx - 5, y: 810 }],
      [{ x: cx + 12, y: 704 }, { x: cx + 36, y: 696 }, { x: cx + 12, y: 720 }],
      [{ x: cx + 15, y: 924 }, { x: cx + 38, y: 916 }, { x: cx + 14, y: 940 }],
    ].forEach((th, i) => {
      rosePaths.push({
        poly: samplePolyline(th),
        fontSize: 7.2,
        color: "#f6d4a8",
        alpha: 0.82,
        weight: 500,
        glow: 3,
        order: 6.2 + i * 0.08,
        kind: "stem",
        isRim: true,
      });
    });

    rosePaths.sort((a, b) => a.order - b.order);
  }

  // Cached character widths so baking the detailed rose once is instant!
  const charWidthCache = new Map();

  function drawTextAlongPath(ctx, pathObj, phraseUnit, progress) {
    if (progress <= 0.005) return;
    const { poly, fontSize, color, alpha, weight, glow, kind } = pathObj;
    const visibleLen = poly.totalLen * Math.min(1, progress);
    if (visibleLen < 6) return;

    const fontKey = `${weight} ${fontSize.toFixed(1)}px "Poppins", sans-serif`;
    ctx.save();
    ctx.font = fontKey;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (glow > 1) {
      ctx.shadowColor =
        kind === "leaf" || kind === "stem" ? "rgba(52, 211, 153, 0.55)" : "rgba(251, 113, 133, 0.7)";
      ctx.shadowBlur = glow;
    }

    ctx.globalAlpha = alpha * Math.min(1, progress * 1.4);

    let widths = charWidthCache.get(`${fontKey}|${phraseUnit}`);
    if (!widths) {
      widths = new Array(phraseUnit.length);
      for (let i = 0; i < phraseUnit.length; i++) {
        widths[i] = Math.max(fontSize * 0.34, ctx.measureText(phraseUnit[i]).width * 0.94);
      }
      charWidthCache.set(`${fontKey}|${phraseUnit}`, widths);
    }

    const len = phraseUnit.length;
    let dist = 3;
    let idx = 0;
    while (dist < visibleLen) {
      const ch = phraseUnit[idx % len];
      const cw = widths[idx % len];
      const sampleDist = dist + cw * 0.5;
      if (sampleDist > visibleLen) break;

      if (ch !== " ") {
        const p = pointAlongPoly(poly, sampleDist);
        let angle = p.angle;
        if (angle > Math.PI * 0.5 || angle < -Math.PI * 0.5) {
          angle += Math.PI;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      }

      dist += cw;
      idx++;
    }

    ctx.restore();
  }

  // Bake completed rose ONCE into 5 cached layer bitmaps for silky smooth 60 FPS!
  let cachedLayers = [];
  let roseBaked = false;
  let isRoseActive = false;

  function bakeRoseLayers() {
    const layerDefs = [
      { key: "stemLeaves", match: (p) => p.kind === "stem" || p.kind === "leaf", delay: 0.0, duration: 0.85, ox: 450, oy: 985, startScale: 0.88 },
      { key: "outer", match: (p) => p.kind === "petal" && p.order >= 30, delay: 0.88, duration: 0.98, ox: 450, oy: 352, startScale: 0.56 },
      { key: "mid", match: (p) => p.kind === "petal" && p.order >= 20 && p.order < 30, delay: 0.52, duration: 0.9, ox: 450, oy: 352, startScale: 0.45 },
      { key: "inner", match: (p) => p.kind === "petal" && p.order < 20, delay: 0.25, duration: 0.82, ox: 450, oy: 352, startScale: 0.36 },
      { key: "spiral", match: (p) => p.kind === "spiral", delay: 0.05, duration: 0.78, ox: 450, oy: 352, startScale: 0.22 },
    ];
    const phraseUnit = `${state.phrase} · `;

    cachedLayers = layerDefs.map((def) => {
      const off = document.createElement("canvas");
      off.width = Math.round(BASE_W * roseDpr);
      off.height = Math.round(BASE_H * roseDpr);
      const oCtx = off.getContext("2d");
      oCtx.setTransform(roseDpr, 0, 0, roseDpr, 0, 0);

      if (def.key === "outer") {
        const headGlow = oCtx.createRadialGradient(450, 352, 20, 450, 352, 290);
        headGlow.addColorStop(0, "rgba(225, 29, 72, 0.36)");
        headGlow.addColorStop(0.45, "rgba(159, 18, 57, 0.22)");
        headGlow.addColorStop(1, "rgba(136, 19, 55, 0)");
        oCtx.fillStyle = headGlow;
        oCtx.beginPath();
        oCtx.ellipse(450, 352, 295, 265, 0, 0, Math.PI * 2);
        oCtx.fill();
      }
      if (def.key === "stemLeaves") {
        const leafGlow = oCtx.createRadialGradient(450, 790, 20, 450, 790, 250);
        leafGlow.addColorStop(0, "rgba(16, 185, 129, 0.12)");
        leafGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
        oCtx.fillStyle = leafGlow;
        oCtx.beginPath();
        oCtx.ellipse(450, 790, 260, 175, 0, 0, Math.PI * 2);
        oCtx.fill();
      }

      const matching = rosePaths.filter(def.match);
      for (let i = 0; i < matching.length; i++) {
        drawTextAlongPath(oCtx, matching[i], phraseUnit, 1);
      }

      if (def.key === "spiral") {
        oCtx.save();
        oCtx.fillStyle = "#fff1f2";
        oCtx.shadowColor = "#fda4af";
        oCtx.shadowBlur = 14;
        oCtx.font = `italic 500 14px "Playfair Display", Georgia, serif`;
        oCtx.textAlign = "center";
        oCtx.textBaseline = "middle";
        oCtx.fillText("♥", 450, 350);
        oCtx.restore();
      }

      return { ...def, canvas: off };
    });
    roseBaked = true;
  }

  function ensureRoseBaked() {
    if (!roseBaked) bakeRoseLayers();
  }

  function renderRoseFrame(ctx, nowMs, forceComplete = false, includeBgForExport = false) {
    const elapsed = forceComplete ? 10 : (nowMs - bloomStart) / 1000;

    if (includeBgForExport) {
      const grad = ctx.createRadialGradient(450, 380, 40, 450, 500, 620);
      grad.addColorStop(0, "#350919");
      grad.addColorStop(0.55, "#19060f");
      grad.addColorStop(1, "#0b0306");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, BASE_W, BASE_H);
    } else {
      ctx.clearRect(0, 0, BASE_W, BASE_H);
    }

    const drawOrder = ["stemLeaves", "spiral", "inner", "mid", "outer"];
    for (const key of drawOrder) {
      const layer = cachedLayers.find((l) => l.key === key);
      if (!layer) continue;

      let p = 1;
      if (!forceComplete) {
        const raw = (elapsed - layer.delay) / layer.duration;
        if (raw <= 0) continue;
        p = Math.min(1, raw);
        const inv = 1 - p;
        p = 1 - inv * inv * inv;
      }

      const scale = layer.startScale + (1 - layer.startScale) * p;
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 1.15);
      ctx.translate(layer.ox, layer.oy);
      ctx.scale(scale, scale);
      ctx.translate(-layer.ox, -layer.oy);
      ctx.drawImage(layer.canvas, 0, 0, BASE_W, BASE_H);
      ctx.restore();
    }

    if (!forceComplete && bloomBoost > 0.01) {
      ctx.save();
      ctx.globalAlpha = bloomBoost * 0.25;
      const g = ctx.createRadialGradient(450, 352, 24, 450, 352, 260);
      g.addColorStop(0, "#fda4af");
      g.addColorStop(1, "rgba(251, 113, 133, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(450, 352, 260, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (includeBgForExport) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "#f6d4a8";
      ctx.font = `italic 500 26px "Playfair Display", Georgia, serif`;
      ctx.fillText(`I'm Sorry, ${state.to}`, 450, 52);
      ctx.fillStyle = "rgba(255, 228, 232, 0.72)";
      ctx.font = `400 15px "Poppins", sans-serif`;
      ctx.fillText(`A rose made of "${state.phrase}" — ${state.from}`, 450, 1044);
      ctx.restore();
    }
  }

  // Hold-to-sway spring physics + falling Kanak hearts ("Dil")!
  let isHoldingRose = false;
  let holdStartMs = 0;
  let holdLeanDeg = 0;
  let swayAngle = 0;
  let swayVel = 0;
  let dropTimer = null;
  let roseFrameFrozen = false;

  function dropHeartFromRose() {
    const rect = roseStage.getBoundingClientRect();
    if (!rect.width) return;
    const x = rect.left + rect.width * (0.28 + Math.random() * 0.44);
    const y = rect.top + rect.height * (0.2 + Math.random() * 0.22);
    spawnKanakHeart(x, y);
  }

  function startHold(clientX) {
    if (isHoldingRose) return;
    isHoldingRose = true;
    holdStartMs = performance.now();
    roseStage.classList.add("is-holding");
    updateLean(clientX);
    dropHeartFromRose();
    setTimeout(() => {
      if (isHoldingRose) dropHeartFromRose();
    }, 240);
    clearInterval(dropTimer);
    dropTimer = setInterval(() => {
      if (isHoldingRose) dropHeartFromRose();
    }, 420);
  }

  function stopHold() {
    if (!isHoldingRose) return;
    isHoldingRose = false;
    holdLeanDeg = 0;
    roseStage.classList.remove("is-holding");
    clearInterval(dropTimer);
    dropTimer = null;
  }

  function updateLean(clientX) {
    const rect = roseStage.getBoundingClientRect();
    if (!rect.width) return;
    holdLeanDeg = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2)) * 9;
  }

  function tickRose(now) {
    if (isRoseActive) {
      const elapsed = (now - bloomStart) / 1000;
      const stillBlooming = elapsed < 2.1;
      const hasBoost = bloomBoost > 0.005;

      if (stillBlooming || hasBoost || !roseFrameFrozen) {
        renderRoseFrame(rCtx, now, false, false);
        if (bloomBoost > 0) bloomBoost = Math.max(0, bloomBoost - 0.008);
        roseFrameFrozen = !stillBlooming && !hasBoost;
      }

      // Smooth GPU-composited swaying rotation around stem base
      const targetAngle = isHoldingRose
        ? Math.sin((now - holdStartMs) * 0.0044) * 9.5 + holdLeanDeg
        : Math.sin(now * 0.001) * 1.1;
      const stiffness = isHoldingRose ? 0.16 : 0.08;
      const damping = isHoldingRose ? 0.72 : 0.84;
      swayVel += (targetAngle - swayAngle) * stiffness;
      swayVel *= damping;
      swayAngle += swayVel;
      roseCanvas.style.transform = `rotate(${swayAngle.toFixed(2)}deg)`;
    }
    requestAnimationFrame(tickRose);
  }

  buildRoseGeometry();
  setTimeout(ensureRoseBaked, 80);
  requestAnimationFrame(tickRose);

  roseStage.addEventListener("pointerdown", (e) => {
    startHold(e.clientX);
  });

  roseStage.addEventListener("pointermove", (e) => {
    if (isHoldingRose) updateLean(e.clientX);
  });

  roseStage.addEventListener("pointerup", stopHold);
  roseStage.addEventListener("pointercancel", stopHold);
  roseStage.addEventListener("pointerleave", () => {
    if (isHoldingRose) stopHold();
  });

  roseStage.addEventListener("click", (e) => {
    if (dragMode || wasPageDragged) return;
    spawnBurst(e.clientX, e.clientY, 16);
    spawnKanakHeart(e.clientX, e.clientY - 12);
    bloomBoost = Math.min(1, bloomBoost + 0.5);
    roseFrameFrozen = false;
  });

  rebloomBtn.addEventListener("click", () => {
    ensureRoseBaked();
    roseFrameFrozen = false;
    bloomStart = performance.now();
    const rect = roseStage.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.36, 18);
    showToast("Blooming again for you 🌹");
  });

  downloadRoseBtn.addEventListener("click", () => {
    try {
      ensureRoseBaked();
      const off = document.createElement("canvas");
      off.width = BASE_W;
      off.height = BASE_H;
      const offCtx = off.getContext("2d");
      renderRoseFrame(offCtx, performance.now(), true, true);
      const url = off.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `i-love-you-rose-${state.to.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "sorry"}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Rose image saved! 🌹");
    } catch {
      showToast("Could not save image on this browser");
    }
  });

  // ---------------------------------------------------------------------------
  // True 1:1 Fingertip 3D Book Page-Turn Engine (touch + mouse, zero cancel!)
  // Left edge acts like a real physical book spine — page physically bends &
  // turns right under your fingertip while casting a live shadow on the page below.
  // ---------------------------------------------------------------------------
  let currentPage = 0;
  let isTurningPage = false;
  let turnRafId = null;

  function updateBookNav() {
    prevPageBtn.disabled = currentPage === 0;
    nextPageBtn.disabled = currentPage === bookPages.length - 1;
    pageCounter.textContent = `${currentPage + 1} / ${bookPages.length}`;
    pageDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentPage);
    });
  }

  function resetPageStyles() {
    bookPages.forEach((p, idx) => {
      p.classList.toggle("is-active", idx === currentPage);
      p.style.visibility = idx === currentPage ? "visible" : "hidden";
      p.style.opacity = idx === currentPage ? "1" : "0";
      p.style.zIndex = idx === currentPage ? "4" : "1";
      p.style.transform = "rotateY(0deg) translate3d(0, 0, 0) scale(1)";
      p.style.filter = "";
      p.style.setProperty("--under-shadow", "0");
      p.style.boxShadow = "none";
      const crease = p.querySelector(".page-crease");
      if (crease) crease.style.opacity = "0";
    });
  }

  // Render exact live 3D book page turn frame between topPage (turning) & underPage (revealed beneath)
  // p = 0 -> topPage lies completely flat; p = 1 -> topPage turned all the way left past -96°
  function applyBookTurn(topPage, underPage, progress) {
    const p = Math.max(0, Math.min(1, progress));
    const angle = -p * 96; // 0° -> -96° natural full book sheet turn
    const liftZ = Math.sin(p * Math.PI) * 18;
    const tiltX = Math.sin(p * Math.PI) * -1.4; // subtle natural corner lift bend

    // Turning top sheet
    topPage.style.visibility = "visible";
    topPage.style.opacity = p > 0.84 ? Math.max(0, (1 - p) / 0.16).toFixed(3) : "1";
    topPage.style.zIndex = "8";
    topPage.style.filter = `brightness(${(1 - p * 0.24).toFixed(3)})`;
    topPage.style.transform = `translate3d(0, 0, ${liftZ.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`;
    topPage.style.boxShadow = `${(Math.sin(p * Math.PI) * 18).toFixed(1)}px 0 ${(Math.sin(p * Math.PI) * 44).toFixed(1)}px rgba(0, 0, 0, ${(Math.sin(p * Math.PI) * 0.65).toFixed(3)})`;
    topPage.style.setProperty("--under-shadow", "0");
    const topCrease = topPage.querySelector(".page-crease");
    if (topCrease) topCrease.style.opacity = (Math.sin(p * Math.PI) * 0.92).toFixed(3);

    // Flat underlying sheet receiving the live moving page shadow
    underPage.style.visibility = "visible";
    underPage.style.opacity = "1";
    underPage.style.zIndex = "4";
    const underScale = 0.962 + 0.038 * p;
    const underBright = 0.7 + 0.3 * p;
    underPage.style.transform = `translate3d(0, 0, 0) rotateY(0deg) scale(${underScale.toFixed(4)})`;
    underPage.style.filter = `brightness(${underBright.toFixed(3)})`;
    underPage.style.boxShadow = "none";
    underPage.style.setProperty("--under-shadow", ((1 - p) * 0.85).toFixed(3));
    const underCrease = underPage.querySelector(".page-crease");
    if (underCrease) underCrease.style.opacity = "0";
  }

  function runTurnTween(topPage, underPage, fromP, toP, durationMs, onDone) {
    if (turnRafId) cancelAnimationFrame(turnRafId);
    isTurningPage = true;
    const start = performance.now();

    function frame(now) {
      const raw = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - raw, 3);
      applyBookTurn(topPage, underPage, fromP + (toP - fromP) * eased);
      if (raw < 1) {
        turnRafId = requestAnimationFrame(frame);
      } else {
        turnRafId = null;
        onDone();
      }
    }
    turnRafId = requestAnimationFrame(frame);
  }

  function goToPage(targetIdx, initialP = null) {
    if (isTurningPage) return;
    if (targetIdx < 0 || targetIdx >= bookPages.length || targetIdx === currentPage) return;

    const fromIdx = currentPage;
    const fromPage = bookPages[fromIdx];
    const toPage = bookPages[targetIdx];
    const goingForward = targetIdx > fromIdx;

    if (goingForward) {
      const startP = initialP !== null ? initialP : 0;
      const dur = Math.max(260, Math.round(620 * (1 - startP)));
      currentPage = targetIdx;
      updateBookNav();
      runTurnTween(fromPage, toPage, startP, 1, dur, () => {
        resetPageStyles();
        isTurningPage = false;
        if (currentPage === 3) {
          spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, 16);
        }
      });
    } else {
      const startP = initialP !== null ? initialP : 1;
      const dur = Math.max(260, Math.round(620 * startP));
      currentPage = targetIdx;
      updateBookNav();
      runTurnTween(toPage, fromPage, startP, 0, dur, () => {
        resetPageStyles();
        isTurningPage = false;
      });
    }
  }

  prevPageBtn.addEventListener("click", () => goToPage(currentPage - 1));
  nextPageBtn.addEventListener("click", () => goToPage(currentPage + 1));
  pageDots.forEach((dot) => {
    dot.addEventListener("click", () => goToPage(Number(dot.dataset.go)));
  });

  // Rock-solid Touch + Mouse Drag from ANYWHERE on screen (never cancelled on Android!)
  let dragActive = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTime = 0;
  let dragDx = 0;
  let dragMode = null; // null | "turn-next" | "turn-prev"
  let dragProgress = 0;
  let wasPageDragged = false;

  function beginDrag(x, y, target) {
    if (isTurningPage) return;
    if (target.closest && target.closest("button, a, input, textarea")) return;
    dragActive = true;
    dragStartX = x;
    dragStartY = y;
    dragStartTime = performance.now();
    dragDx = 0;
    dragMode = null;
    dragProgress = 0;
    wasPageDragged = false;
  }

  function moveDrag(x, y, cancelEvent) {
    if (!dragActive || isTurningPage) return;
    const dx = x - dragStartX;
    const dy = y - dragStartY;
    const w = Math.max(1, bookStage.clientWidth || window.innerWidth);

    if (!dragMode) {
      if (Math.abs(dx) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.25) {
        dragActive = false;
        return;
      }
      wasPageDragged = true;
      if (isHoldingRose) stopHold();
      if (dx < 0 && currentPage < bookPages.length - 1) dragMode = "turn-next";
      else if (dx > 0 && currentPage > 0) dragMode = "turn-prev";
      else {
        dragActive = false;
        return;
      }
    }

    if (cancelEvent) cancelEvent();
    dragDx = dx;
    if (dragMode === "turn-next") {
      dragProgress = Math.max(0, Math.min(1, -dx / (w * 0.78)));
      applyBookTurn(bookPages[currentPage], bookPages[currentPage + 1], dragProgress);
    } else if (dragMode === "turn-prev") {
      dragProgress = Math.max(0, Math.min(1, 1 - dx / (w * 0.78)));
      applyBookTurn(bookPages[currentPage - 1], bookPages[currentPage], dragProgress);
    }
  }

  function endDrag() {
    if (!dragActive) return;
    dragActive = false;
    if (!dragMode) return;

    const dt = Math.max(1, performance.now() - dragStartTime);
    const vel = Math.abs(dragDx) / dt;
    const mode = dragMode;
    const p = dragProgress;
    dragMode = null;

    if (mode === "turn-next") {
      if (p > 0.2 || (vel > 0.36 && Math.abs(dragDx) > 30)) {
        goToPage(currentPage + 1, p);
      } else {
        runTurnTween(bookPages[currentPage], bookPages[currentPage + 1], p, 0, Math.max(180, p * 380), () => {
          resetPageStyles();
          isTurningPage = false;
        });
      }
    } else if (mode === "turn-prev") {
      if (p < 0.8 || (vel > 0.36 && Math.abs(dragDx) > 30)) {
        goToPage(currentPage - 1, p);
      } else {
        runTurnTween(bookPages[currentPage - 1], bookPages[currentPage], p, 1, Math.max(180, (1 - p) * 380), () => {
          resetPageStyles();
          isTurningPage = false;
        });
      }
    }
  }

  // Dedicated touch events (passive: false on move so preventDefault stops browser cancel!)
  bookStage.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      beginDrag(e.touches[0].clientX, e.touches[0].clientY, e.target);
    },
    { passive: true }
  );

  bookStage.addEventListener(
    "touchmove",
    (e) => {
      if (!dragActive || e.touches.length !== 1) return;
      moveDrag(e.touches[0].clientX, e.touches[0].clientY, () => e.preventDefault());
    },
    { passive: false }
  );

  bookStage.addEventListener("touchend", endDrag);
  bookStage.addEventListener("touchcancel", endDrag);

  // Desktop mouse drag fallback
  bookStage.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    beginDrag(e.clientX, e.clientY, e.target);
  });
  window.addEventListener("mousemove", (e) => {
    if (!dragActive) return;
    moveDrag(e.clientX, e.clientY, null);
  });
  window.addEventListener("mouseup", endDrag);

  // Keyboard arrow navigation
  document.addEventListener("keydown", (e) => {
    if (mainContent.hidden) return;
    if (e.key === "ArrowRight") goToPage(currentPage + 1);
    if (e.key === "ArrowLeft") goToPage(currentPage - 1);
  });

  resetPageStyles();
  updateBookNav();

  openLetterBtn.addEventListener("click", () => {
    introOverlay.classList.add("is-hidden");
    mainContent.hidden = false;
    currentPage = 0;
    resetPageStyles();
    updateBookNav();
    ensureRoseBaked();
    isRoseActive = true;
    roseFrameFrozen = false;
    bloomStart = performance.now();
    startMusic();

    setTimeout(() => {
      spawnBurst(window.innerWidth / 2, window.innerHeight * 0.36, 26);
    }, 320);

    setTimeout(() => {
      introOverlay.style.display = "none";
    }, 850);
  });

  // ---------------------------------------------------------------------------
  // Apology Response Flow
  // ---------------------------------------------------------------------------
  function triggerForgivenCelebration() {
    forgiveButtons.hidden = true;
    responseWait.hidden = true;
    responseYes.hidden = false;
    bloomBoost = 1;
    roseFrameFrozen = false;

    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(w * 0.5, h * 0.52, 42);
    spawnKanakHeart(w * 0.36, h * 0.34);
    setTimeout(() => spawnKanakHeart(w * 0.64, h * 0.32), 260);
    setTimeout(() => spawnBurst(w * 0.25, h * 0.45, 24), 220);
    setTimeout(() => spawnBurst(w * 0.75, h * 0.45, 24), 380);
  }

  forgiveYesBtn.addEventListener("click", triggerForgivenCelebration);
  forgiveReadyBtn.addEventListener("click", triggerForgivenCelebration);

  forgiveWaitBtn.addEventListener("click", () => {
    forgiveButtons.hidden = true;
    responseYes.hidden = true;
    responseWait.hidden = false;
  });

  // Global tiny hearts fly out on EVERY tap anywhere across the entire page!
  document.addEventListener("click", (e) => {
    if (wasPageDragged) return;
    if (typeof e.clientX === "number" && typeof e.clientY === "number" && (e.clientX || e.clientY)) {
      spawnTinyHearts(e.clientX, e.clientY, 9);
    }
  });

  celebrateAgainBtn.addEventListener("click", () => {
    const rect = celebrateAgainBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top, 38);
    spawnKanakHeart(rect.left + rect.width / 2, rect.top - 40);
    bloomBoost = 1;
    roseFrameFrozen = false;
  });
})();
