(() => {
  const backCanvas = document.getElementById("snow-back");
  const frontCanvas = document.getElementById("snow-front");
  if (!backCanvas || !frontCanvas) return;

  const backCtx = backCanvas.getContext("2d");
  const frontCtx = frontCanvas.getContext("2d");

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Pre-rendered soft radial snowflake sprites for silky, feather-edged particles at 60fps
  function createFlakeSprite(size, innerAlpha, warmTint = false) {
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const ctx = sprite.getContext("2d");
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);

    const rgb = warmTint ? "255, 248, 236" : "242, 248, 255";
    grad.addColorStop(0, `rgba(${rgb}, ${innerAlpha})`);
    grad.addColorStop(0.38, `rgba(${rgb}, ${innerAlpha * 0.65})`);
    grad.addColorStop(0.72, `rgba(${rgb}, ${innerAlpha * 0.18})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return sprite;
  }

  const sprites = {
    crispCool: createFlakeSprite(32, 0.98, false),
    crispWarm: createFlakeSprite(32, 0.95, true),
    softBokeh: createFlakeSprite(64, 0.72, false),
  };

  // Fixed winter flurry settings
  const FLURRY = {
    backDensity: 1 / 5200,
    frontDensity: 1 / 22000,
    minBack: 170,
    maxBack: 360,
    minFront: 36,
    maxFront: 78,
    speedScale: 1.55,
    windStrength: 34,
  };

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let backFlakes = [];
  let frontFlakes = [];
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;

  // Subtle pointer-driven breeze
  let targetPointerWind = 0;
  let pointerWind = 0;

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function makeFlake(layer, randomY = true) {
    const isFront = layer === "front";
    const depth = isFront ? randomRange(0.75, 1.0) : randomRange(0.15, 0.72);
    const radius = isFront
      ? randomRange(4.5, 10.5)
      : randomRange(1.6, 4.6) * (0.6 + depth * 0.65);

    const baseSpeedY = isFront
      ? randomRange(32, 56)
      : randomRange(12, 34) * (0.45 + depth * 0.75);

    const sprite = isFront
      ? sprites.softBokeh
      : Math.random() < 0.25
        ? sprites.crispWarm
        : sprites.crispCool;

    return {
      x: Math.random() * (width + 80) - 40,
      y: randomY ? Math.random() * height : -radius * 2 - Math.random() * 40,
      radius,
      speedY: baseSpeedY,
      swayAmp: isFront ? randomRange(12, 26) : randomRange(5, 18),
      swayFreq: randomRange(0.35, 1.05),
      phase: Math.random() * Math.PI * 2,
      opacity: isFront
        ? randomRange(0.32, 0.58)
        : randomRange(0.42, 0.92) * (0.55 + depth * 0.55),
      twinkleSpeed: randomRange(0.6, 1.8),
      twinklePhase: Math.random() * Math.PI * 2,
      driftBias: randomRange(-6, 10),
      sprite,
    };
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function syncFlakeCounts(scatterNew = false) {
    const area = width * height;
    const targetBack = clamp(
      Math.round(area * FLURRY.backDensity),
      FLURRY.minBack,
      FLURRY.maxBack
    );
    const targetFront = clamp(
      Math.round(area * FLURRY.frontDensity),
      FLURRY.minFront,
      FLURRY.maxFront
    );

    while (backFlakes.length < targetBack) {
      backFlakes.push(makeFlake("back", scatterNew || backFlakes.length === 0));
    }
    if (backFlakes.length > targetBack) {
      backFlakes.length = targetBack;
    }

    while (frontFlakes.length < targetFront) {
      frontFlakes.push(makeFlake("front", scatterNew || frontFlakes.length === 0));
    }
    if (frontFlakes.length > targetFront) {
      frontFlakes.length = targetFront;
    }
  }

  function resize() {
    const prevWidth = width;
    const prevHeight = height;
    const sceneEl = backCanvas.parentElement;
    const rect = sceneEl ? sceneEl.getBoundingClientRect() : null;

    width = Math.max(1, Math.round(rect ? rect.width : window.innerWidth));
    height = Math.max(1, Math.round(rect ? rect.height : window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const canvas of [backCanvas, frontCanvas]) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Proportionally rescale existing flakes so snow immediately fills newly exposed area
    if (prevWidth > 0 && prevHeight > 0 && (prevWidth !== width || prevHeight !== height)) {
      const sx = width / prevWidth;
      const sy = height / prevHeight;
      for (const list of [backFlakes, frontFlakes]) {
        for (let i = 0; i < list.length; i++) {
          list[i].x *= sx;
          list[i].y *= sy;
        }
      }
    }

    syncFlakeCounts(true);
    if (reducedMotionQuery.matches) {
      renderFrame(0);
    }
  }

  function updateAndDrawLayer(ctx, flakes, dt, breeze) {
    ctx.clearRect(0, 0, width, height);

    const margin = 48;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];

      if (dt > 0) {
        const swayVelocity =
          Math.cos(elapsed * f.swayFreq + f.phase) * f.swayAmp;

        f.y += f.speedY * FLURRY.speedScale * dt;
        f.x += (breeze + f.driftBias + swayVelocity + pointerWind) * dt;

        // Wrap smoothly around edges
        if (f.y > height + margin) {
          f.y = -f.radius * 2 - Math.random() * 24;
          f.x = Math.random() * (width + margin * 2) - margin;
        }
        if (f.x > width + margin) {
          f.x = -margin;
        } else if (f.x < -margin) {
          f.x = width + margin;
        }
      }

      const twinkle =
        0.82 + 0.18 * Math.sin(elapsed * f.twinkleSpeed + f.twinklePhase);
      const drawSize = f.radius * 2;

      ctx.globalAlpha = f.opacity * twinkle;
      ctx.drawImage(f.sprite, f.x - f.radius, f.y - f.radius, drawSize, drawSize);
    }

    ctx.globalAlpha = 1;
  }

  function renderFrame(dt) {
    pointerWind += (targetPointerWind - pointerWind) * Math.min(1, dt * 2.5 || 1);

    // Natural undulating winter breeze
    const breeze =
      Math.sin(elapsed * 0.22) * FLURRY.windStrength * 0.65 +
      Math.sin(elapsed * 0.57 + 1.3) * FLURRY.windStrength * 0.35;

    updateAndDrawLayer(backCtx, backFlakes, dt, breeze * 0.85);
    updateAndDrawLayer(frontCtx, frontFlakes, dt, breeze * 1.25);
  }

  function tick(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    elapsed += dt;

    renderFrame(dt);
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (rafId !== null || reducedMotionQuery.matches) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // Subtle horizontal breeze shift based on pointer position
  window.addEventListener(
    "pointermove",
    (event) => {
      if (width <= 0) return;
      const normalized = (event.clientX / width - 0.5) * 2; // -1 to 1
      targetPointerWind = normalized * 14;
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", () => {
    targetPointerWind = 0;
  });

  // Pause animation cleanly when tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  window.addEventListener("resize", resize);
  if (typeof ResizeObserver !== "undefined" && backCanvas.parentElement) {
    const ro = new ResizeObserver(resize);
    ro.observe(backCanvas.parentElement);
  }

  resize();
  if (reducedMotionQuery.matches) {
    renderFrame(0);
  } else {
    start();
  }
})();
