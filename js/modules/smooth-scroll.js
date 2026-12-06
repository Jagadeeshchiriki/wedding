function initSmoothScroll() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const usesCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const clearAnchorFromUrl = () => {
    if (window.history?.replaceState) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
  };

  if (prefersReducedMotion || usesCoarsePointer) {
    document.addEventListener("click", (event) => {
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const destination = document.querySelector(hash);
      if (!destination) return;

      event.preventDefault();
      if (link.classList.contains("scroll-cue")) {
        const distance = Math.min(window.innerHeight * 0.3, 280);
        window.scrollBy({ top: distance, behavior: prefersReducedMotion ? "auto" : "smooth" });
      } else {
        destination.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
      clearAnchorFromUrl();
    });
    return;
  }

  // Prevent CSS scroll-behavior: smooth from fighting per-frame window.scrollTo
  document.documentElement.style.scrollBehavior = "auto";

  let current = window.scrollY;
  let target = window.scrollY;
  let rafId = 0;
  let lastTime = 0;
  let isAnimating = false;
  const wheelEase = 0.035;
  const anchorEase = 0.065;
  const cueEase = 0.025;
  let activeEase = wheelEase;

  const maxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const clamp = (value) => Math.min(Math.max(0, value), maxScroll());

  const isScrollBlocked = () =>
    document.body.classList.contains("is-locked") ||
    Boolean(document.querySelector(".lightbox.is-open, .lightbox[aria-hidden='false']"));

  const hasScrollableParent = (node, deltaY) => {
    let el = node instanceof Element ? node : null;
    while (el && el !== document.body && el !== document.documentElement) {
      const style = window.getComputedStyle(el);
      const canScrollY =
        (style.overflowY === "auto" || style.overflowY === "scroll") &&
        el.scrollHeight > el.clientHeight;
      if (canScrollY) {
        const atTop = el.scrollTop <= 0 && deltaY < 0;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && deltaY > 0;
        if (!atTop && !atBottom) return true;
      }
      el = el.parentElement;
    }
    return false;
  };

  const step = (now) => {
    const dt = lastTime ? Math.min(now - lastTime, 64) : 16.667;
    lastTime = now;
    const factor = 1 - Math.pow(1 - activeEase, dt / 16.667);
    const diff = target - current;
    if (Math.abs(diff) < 0.25) {
      current = target;
      window.scrollTo(0, current);
      isAnimating = false;
      lastTime = 0;
      rafId = 0;
      return;
    }
    current += diff * factor;
    window.scrollTo(0, current);
    rafId = window.requestAnimationFrame(step);
  };

  const start = () => {
    if (isAnimating) return;
    isAnimating = true;
    lastTime = 0;
    rafId = window.requestAnimationFrame(step);
  };

  const normalizeDelta = (event) => {
    let delta = event.deltaY;
    if (event.deltaMode === 1) delta *= 32;
    else if (event.deltaMode === 2) delta *= window.innerHeight;
    return delta;
  };

  window.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey || isScrollBlocked()) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (hasScrollableParent(event.target, event.deltaY)) return;

      event.preventDefault();
      if (!isAnimating) {
        current = window.scrollY;
        target = current;
      }
      activeEase = wheelEase;
      target = clamp(target + normalizeDelta(event));
      start();
    },
    { passive: false }
  );

  // Sync when user drags scrollbar or uses keyboard navigation
  window.addEventListener("scroll", () => {
    if (!isAnimating) {
      current = window.scrollY;
      target = current;
    }
  }, { passive: true });

  window.addEventListener("resize", () => {
    target = clamp(target);
    current = clamp(current);
  }, { passive: true });

  // Smoothly animate internal anchor links (#welcome, #home, etc.)
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    const destination = document.querySelector(hash);
    if (!destination) return;

    event.preventDefault();
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    isAnimating = false;
    lastTime = 0;
    current = window.scrollY;
    const isScrollCue = link.classList.contains("scroll-cue");
    activeEase = isScrollCue ? cueEase : anchorEase;
    target = isScrollCue
      ? clamp(current + Math.min(window.innerHeight * 0.3, 280))
      : clamp(destination.offsetTop);
    start();
    clearAnchorFromUrl();
  });
}

initSmoothScroll();
