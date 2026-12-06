"use strict";

(() => {
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");
  const controls = document.getElementById("controls");
  const hideBtn = document.getElementById("hideBtn");
  const closeBtn = document.getElementById("closeBtn");
  const fsBtn = document.getElementById("fsBtn");
  const autoBtn = document.getElementById("autoBtn");
  const saveBtn = document.getElementById("saveBtn");
  const densityInput = document.getElementById("density");
  const speedInput = document.getElementById("speed");
  const effectChips = document.getElementById("effectChips");
  const paletteChips = document.getElementById("paletteChips");
  const toast = document.getElementById("toast");

  const PALETTES = {
    arc: { name: "Arc-en-ciel", colors: ["#ff5470", "#ffd166", "#06d6a0", "#4cc9f0", "#c77dff"] },
    or: { name: "Or", colors: ["#ffd700", "#ffb347", "#fff3b0", "#e6a817"] },
    glace: { name: "Glace", colors: ["#a8e6ff", "#d0f4ff", "#7cd4fd", "#ffffff"] },
    feu: { name: "Feu", colors: ["#ff4d00", "#ff9500", "#ffd000", "#ff2d55"] },
    rose: { name: "Néon rose", colors: ["#ff2ec4", "#ff71ce", "#b967ff", "#ff6ac1"] },
    vert: { name: "Matrix", colors: ["#00ff41", "#00c853", "#69f0ae", "#ffffff"] },
  };

  const state = {
    effect: "particules",
    palette: "arc",
    density: 80,
    speed: 1,
    auto: false,
    hidden: false,
  };

  let current = null;
  let last = performance.now();
  let autoTimer = 0;
  let wakeLock = null;

  const keys = Object.keys(Effects.REGISTRY);

  function makeOpts() {
    return {
      w: canvas.width,
      h: canvas.height,
      count: state.density,
      speed: state.speed,
      colors: PALETTES[state.palette].colors,
    };
  }

  function setEffect(key) {
    state.effect = key;
    current = Effects.create(key, ctx, makeOpts());
    [...effectChips.children].forEach((c) =>
      c.classList.toggle("active", c.dataset.key === key)
    );
    localStorage.setItem("fx-effect", key);
  }

  function setPalette(key) {
    state.palette = key;
    [...paletteChips.children].forEach((c) =>
      c.classList.toggle("active", c.dataset.key === key)
    );
    current = Effects.create(state.effect, ctx, makeOpts());
    localStorage.setItem("fx-palette", key);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    current = Effects.create(state.effect, ctx, {
      ...makeOpts(),
      w: window.innerWidth,
      h: window.innerHeight,
    });
  }

  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    current.step(dt);
    if (state.auto) {
      autoTimer += dt;
      if (autoTimer > 15) {
        autoTimer = 0;
        const next = keys[(keys.indexOf(state.effect) + 1) % keys.length];
        setEffect(next);
        showToast(PALETTES[state.palette].name + " — " + Effects.REGISTRY[next].name);
      }
    }
    requestAnimationFrame(loop);
  }

  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function buildChips() {
    for (const [key, def] of Object.entries(Effects.REGISTRY)) {
      const b = document.createElement("button");
      b.className = "chip";
      b.dataset.key = key;
      b.textContent = def.name;
      b.addEventListener("click", () => setEffect(key));
      effectChips.appendChild(b);
    }
    for (const [key, p] of Object.entries(PALETTES)) {
      const b = document.createElement("button");
      b.className = "swatch";
      b.dataset.key = key;
      b.title = p.name;
      b.setAttribute("aria-label", p.name);
      const cs = p.colors;
      const grad = `linear-gradient(135deg, ${cs.slice(0, 4).join(", ")})`;
      b.style.background = grad;
      b.addEventListener("click", () => setPalette(key));
      paletteChips.appendChild(b);
    }
  }

  function setHidden(h) {
    state.hidden = h;
    controls.classList.toggle("hidden", h);
    hideBtn.classList.toggle("hidden", !h);
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        fsBtn.textContent = "Quitter";
      } else {
        await document.exitFullscreen();
        fsBtn.textContent = "Plein écran";
      }
    } catch {
      showToast("Plein écran indisponible");
    }
  }

  async function toggleWakeLock() {
    try {
      if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      } else if ("wakeLock" in navigator) {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => (wakeLock = null));
      }
    } catch {}
  }

  function savePhoto() {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `effet-${state.effect}-${Date.now()}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      showToast("Image enregistrée");
    });
  }

  async function toggleAuto() {
    state.auto = !state.auto;
    autoTimer = 0;
    autoBtn.classList.toggle("active", state.auto);
    if (state.auto) {
      await toggleWakeLock();
      showToast("Mode auto : changement toutes les 15 s");
    } else if (wakeLock) {
      wakeLock.release();
    }
  }

  document.addEventListener("fullscreenchange", () => {
    fsBtn.textContent = document.fullscreenElement ? "Quitter" : "Plein écran";
  });
  document.addEventListener("visibilitychange", () => {
    last = performance.now();
  });
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 150));

  document.body.addEventListener("click", (e) => {
    if (state.hidden && e.target === canvas && !controls.contains(e.target)) setHidden(false);
  });
  hideBtn.addEventListener("click", () => setHidden(true));
  closeBtn.addEventListener("click", () => setHidden(true));
  fsBtn.addEventListener("click", toggleFullscreen);
  autoBtn.addEventListener("click", toggleAuto);
  saveBtn.addEventListener("click", savePhoto);

  densityInput.addEventListener("input", () => {
    state.density = +densityInput.value;
    current.setCount(state.density);
    localStorage.setItem("fx-density", state.density);
  });
  speedInput.addEventListener("input", () => {
    state.speed = +speedInput.value / 100;
    localStorage.setItem("fx-speed", state.speed);
  });

  function restore() {
    const e = localStorage.getItem("fx-effect");
    if (e && Effects.REGISTRY[e]) state.effect = e;
    const p = localStorage.getItem("fx-palette");
    if (p && PALETTES[p]) state.palette = p;
    const d = localStorage.getItem("fx-density");
    if (d) { state.density = +d; densityInput.value = d; }
    const s = localStorage.getItem("fx-speed");
    if (s) { state.speed = +s; speedInput.value = Math.round(+s * 100); }
  }

  function registerSW() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  buildChips();
  restore();
  resize();
  setEffect(state.effect);
  setPalette(state.palette);
  requestAnimationFrame(loop);
  registerSW();

  if ("wakeLock" in navigator) {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && state.auto) toggleWakeLock();
    });
  }
})();
