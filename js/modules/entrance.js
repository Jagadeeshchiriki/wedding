function initEntrance() {
  const loader = document.querySelector("#loader");
  const bar = document.querySelector("#loaderBar");
  const value = document.querySelector("#loaderValue");
  const intro = document.querySelector("#intro");
  const enter = document.querySelector("#enterInvitation");
  const video = intro?.querySelector("video");
  const introContent = intro?.querySelector(".intro__content");
  const hero = document.querySelector("#home");

  let progress = 0;
  const timer = window.setInterval(() => {
    progress = Math.min(progress + Math.ceil(Math.random() * 12), 100);
    bar.style.width = `${progress}%`;
    value.textContent = progress;
    if (progress === 100) {
      window.clearInterval(timer);
      window.setTimeout(() => loader.classList.add("is-hidden"), 250);
    }
  }, 80);

  const dismiss = () => {
    window.scrollTo(0, 0);
    intro.classList.add("is-dismissed");
    hero?.classList.add("is-entered");
    document.body.classList.remove("is-locked");
    video?.pause();
    window.setTimeout(() => intro.setAttribute("aria-hidden", "true"), 1000);
  };

  enter?.addEventListener("click", async () => {
    if (!video) {
      dismiss();
      return;
    }

    introContent?.classList.add("is-playing");
    video.currentTime = 0;
    video.muted = false;

    try {
      await video.play();
    } catch {
      introContent?.classList.remove("is-playing");
    }
  });

  video?.addEventListener("ended", dismiss, { once: true });
}

function initScrollReveal() {
  const loadSelectors = [
    ".welcome__emblem",
    ".welcome__inner p",
    ".couple .section-heading > *",
    ".person__portrait",
    ".person__copy > *",
    ".im-heart-scratch__heading",
    ".im-heart-scratch__group",
    ".im-countdown-banner__heading",
    ".im-countdown-banner__grid",
    ".im-countdown-banner__box",
    ".gallery .section-heading > *",
    ".gallery__item",
    ".events .section-heading > *",
    ".event__image",
    ".event__body > *",
    ".rsvp .section-heading > *",
    ".rsvp__form > *",
    ".footer__content > *"
  ];
  const loadElements = [...document.querySelectorAll(loadSelectors.join(","))];
  loadElements.forEach((node) => node.classList.add("load-element"));
  const nodes = [...new Set([...document.querySelectorAll(".reveal"), ...loadElements])];
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -45px" });

  nodes.forEach((node, index) => {
    node.style.transitionDelay = `${Math.min((index % 5) * 75, 300)}ms`;
    observer.observe(node);
  });
}

initEntrance();
initScrollReveal();
