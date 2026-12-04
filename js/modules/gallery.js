function initDateReveal() {
  const groups = [...document.querySelectorAll(".im-heart-scratch__group")];
  if (!groups.length) return;

  const confettiColors = ["#FFD700", "#F4C430", "#E6CF9A", "#C9A24A", "#F4E6C1", "#BF9440"];

  const launchConfetti = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1000";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = [];
    const spawnSide = (originX, angleDeg) => {
      const baseAngle = (angleDeg * Math.PI) / 180;
      const spread = (55 * Math.PI) / 180;
      for (let i = 0; i < 4; i += 1) {
        const angle = -baseAngle + (0.5 * spread - Math.random() * spread);
        const speed = 10 + Math.random() * 12;
        particles.push({
          x: canvas.width * originX,
          y: canvas.height * 0.7,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 4 + Math.random() * 5,
          color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.25
        });
      }
    };

    const stopAt = Date.now() + 2500;
    const tick = () => {
      if (Date.now() < stopAt) {
        spawnSide(0, 60);
        spawnSide(1, 120);
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.45;
        p.rotation += p.spin;
        p.alpha -= 0.012;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      }
      if (Date.now() < stopAt || particles.length > 0) {
        requestAnimationFrame(tick);
      } else {
        window.removeEventListener("resize", resize);
        canvas.remove();
      }
    };
    requestAnimationFrame(tick);
  };

  const paintScratchLayer = (canvas) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.scale(ratio, ratio);

    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, "#e6cf9a");
    grad.addColorStop(0.45, "#c9a24a");
    grad.addColorStop(0.7, "#f4e6c1");
    grad.addColorStop(1, "#bf9440");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.fillStyle = "rgba(90, 40, 40, 0.75)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const text = (canvas.dataset.scratchText || "Scratch me").toUpperCase();
    if ("letterSpacing" in ctx) {
      ctx.letterSpacing = `${Math.max(0.5, 0.012 * rect.width)}px`;
    }
    let fontSize = Math.max(8, 0.075 * rect.width);
    const maxWidth = 0.8 * rect.width;
    ctx.font = `500 ${fontSize}px Jost, sans-serif`;
    while (fontSize > 6 && ctx.measureText(text).width > maxWidth) {
      fontSize -= 1;
      ctx.font = `500 ${fontSize}px Jost, sans-serif`;
    }
    ctx.fillText(text, rect.width / 2, rect.height / 2);
    return ctx;
  };

  const createCoverageTracker = (cell = 8) => {
    let cols = 0;
    let rows = 0;
    let grid = new Uint8Array(0);
    let hit = 0;
    const mark = (x, y, radius) => {
      const x0 = Math.max(0, Math.floor((x - radius) / cell));
      const x1 = Math.min(cols - 1, Math.floor((x + radius) / cell));
      const y0 = Math.max(0, Math.floor((y - radius) / cell));
      const y1 = Math.min(rows - 1, Math.floor((y + radius) / cell));
      const r2 = radius * radius;
      for (let row = y0; row <= y1; row += 1) {
        const dy = (row + 0.5) * cell - y;
        for (let col = x0; col <= x1; col += 1) {
          const dx = (col + 0.5) * cell - x;
          const idx = row * cols + col;
          if (grid[idx] === 0 && dx * dx + dy * dy <= r2) {
            grid[idx] = 1;
            hit += 1;
          }
        }
      }
    };
    return {
      reset: (w, h) => {
        cols = Math.max(1, Math.ceil(w / cell));
        rows = Math.max(1, Math.ceil(h / cell));
        grid = new Uint8Array(cols * rows);
        hit = 0;
      },
      segment: (x1, y1, x2, y2, radius) => {
        const dist = Math.hypot(x2 - x1, y2 - y1);
        const steps = Math.max(1, Math.ceil(dist / Math.max(1, radius / 2)));
        for (let s = 0; s <= steps; s += 1) {
          const t = s / steps;
          mark(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, radius);
        }
      },
      ratio: () => (grid.length ? hit / grid.length : 0)
    };
  };

  groups.forEach((group) => {
    const canvases = [...group.querySelectorAll(".im-heart-scratch__canvas")];
    let revealedCount = 0;

    canvases.forEach((canvas) => {
      const heart = canvas.closest(".im-heart-scratch__heart");
      const tracker = createCoverageTracker();
      let ctx = paintScratchLayer(canvas);
      let revealed = false;
      let dirty = false;
      let lastW = 0;
      let lastH = 0;

      const finishReveal = () => {
        if (revealed) return;
        revealed = true;
        heart?.classList.add("im-heart-scratch__heart--revealed");
        canvas.style.display = "none";
        revealedCount += 1;
        if (revealedCount === canvases.length) launchConfetti();
      };

      const syncSize = () => {
        const rect = canvas.getBoundingClientRect();
        const changed = Math.round(rect.width) !== lastW || Math.round(rect.height) !== lastH;
        if (revealed || (dirty && !changed)) return;
        lastW = Math.round(rect.width);
        lastH = Math.round(rect.height);
        dirty = false;
        ctx = paintScratchLayer(canvas);
        tracker.reset(rect.width, rect.height);
      };

      if ("ResizeObserver" in window) {
        new ResizeObserver(syncSize).observe(canvas);
      }
      syncSize();

      let drawing = false;
      let prev = null;
      const point = (e) => {
        const rect = canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };
      const scratchTo = (p) => {
        const from = prev || p;
        prev = p;
        if (revealed || !ctx) return;
        dirty = true;
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 72;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(p.x + 0.01, p.y);
        ctx.stroke();
        ctx.restore();
        tracker.segment(from.x, from.y, p.x, p.y, 36);
        if (tracker.ratio() > 0.2) finishReveal();
      };

      canvas.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        drawing = true;
        prev = null;
        canvas.setPointerCapture?.(e.pointerId);
        scratchTo(point(e));
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!drawing) return;
        const events = e.getCoalescedEvents?.() || [];
        (events.length ? events : [e]).forEach((ev) => scratchTo(point(ev)));
      });
      const stopDraw = (e) => {
        if (!drawing) return;
        drawing = false;
        prev = null;
        canvas.releasePointerCapture?.(e.pointerId);
      };
      canvas.addEventListener("pointerup", stopDraw);
      canvas.addEventListener("pointercancel", stopDraw);
      canvas.addEventListener("lostpointercapture", stopDraw);
      canvas.addEventListener("contextmenu", (e) => e.preventDefault());

      if (heart) {
        heart.tabIndex = 0;
        heart.setAttribute("role", "button");
        heart.setAttribute("aria-label", `Scratch to reveal ${heart.dataset.label || "date"}`);
        heart.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            finishReveal();
          }
        });
      }
    });
  });
}

function initCountdown() {
  const countdown = document.querySelector(".im-countdown-banner__grid[data-countdown]");
  if (!countdown) return;

  const target = new Date(countdown.dataset.countdown).getTime();
  const fields = {
    days: countdown.querySelector("[data-countdown-days]"),
    hours: countdown.querySelector("[data-countdown-hours]"),
    minutes: countdown.querySelector("[data-countdown-mins]"),
    seconds: countdown.querySelector("[data-countdown-secs]")
  };

  const update = () => {
    const remaining = Math.max(0, target - Date.now());
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    if (fields.days) fields.days.textContent = String(days).padStart(2, "0");
    if (fields.hours) fields.hours.textContent = String(hours).padStart(2, "0");
    if (fields.minutes) fields.minutes.textContent = String(minutes).padStart(2, "0");
    if (fields.seconds) fields.seconds.textContent = String(seconds).padStart(2, "0");
  };

  update();
  window.setInterval(update, 1000);
}

function initGallery() {
  const items = [...document.querySelectorAll(".gallery__item")];
  const lightbox = document.querySelector("#lightbox");
  const image = document.querySelector("#lightboxImage");
  const count = document.querySelector("#lightboxCount");
  const close = document.querySelector("#lightboxClose");
  const previous = document.querySelector("#lightboxPrev");
  const next = document.querySelector("#lightboxNext");
  let activeIndex = 0;

  const render = () => {
    image.src = items[activeIndex].dataset.full;
    image.alt = items[activeIndex].querySelector("img").alt;
    count.textContent = `${activeIndex + 1} / ${items.length}`;
  };

  const open = (index) => {
    activeIndex = index;
    render();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    close.focus();
  };

  const hide = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    items[activeIndex].focus();
  };

  const move = (amount) => {
    activeIndex = (activeIndex + amount + items.length) % items.length;
    render();
  };

  items.forEach((item, index) => item.addEventListener("click", () => open(index)));
  close?.addEventListener("click", hide);
  previous?.addEventListener("click", () => move(-1));
  next?.addEventListener("click", () => move(1));
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) hide();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox?.classList.contains("is-open")) return;
    if (event.key === "Escape") hide();
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
}

initDateReveal();
initCountdown();
initGallery();
