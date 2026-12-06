(() => {
  const gallery = document.querySelector(".im-gallery-coverflow");
  if (!gallery) return;

  const viewport = gallery.querySelector(".im-gallery-coverflow__viewport");
  const slides = [...gallery.querySelectorAll(".im-gallery-coverflow__slide")];
  const previous = gallery.querySelector("#galleryPrev");
  const next = gallery.querySelector("#galleryNext");
  const dotsHost = gallery.querySelector("#galleryDots");
  const cursor = gallery.querySelector(".im-gallery-coverflow__cursor");
  const lightbox = document.querySelector("#lightbox");
  const lightboxImage = document.querySelector("#lightboxImage");
  const lightboxCount = document.querySelector("#lightboxCount");
  const lightboxClose = document.querySelector("#lightboxClose");
  const lightboxPrevious = document.querySelector("#lightboxPrev");
  const lightboxNext = document.querySelector("#lightboxNext");
  let activeIndex = 0;
  let dragStart = null;
  let dragged = false;
  let pressedSlide = null;
  let cursorX = -100;
  let cursorY = -100;
  let renderedCursorX = -100;
  let renderedCursorY = -100;

  const dots = slides.map((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "im-gallery-coverflow__dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Show photo ${index + 1}`);
    dot.addEventListener("click", () => setActive(index));
    dotsHost?.appendChild(dot);
    return dot;
  });

  function relativePosition(index) {
    let difference = index - activeIndex;
    const halfway = slides.length / 2;
    if (difference > halfway) difference -= slides.length;
    if (difference < -halfway) difference += slides.length;
    return difference;
  }

  function setActive(index) {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const position = relativePosition(slideIndex);
      slide.dataset.position = Math.abs(position) <= 2 ? String(position) : "hidden";
      slide.setAttribute("aria-hidden", Math.abs(position) <= 2 ? "false" : "true");
      slide.tabIndex = position === 0 ? 0 : -1;
    });
    dots.forEach((dot, dotIndex) => {
      const selected = dotIndex === activeIndex;
      dot.classList.toggle("is-active", selected);
      dot.setAttribute("aria-selected", String(selected));
      dot.tabIndex = selected ? 0 : -1;
    });
  }

  function move(amount) {
    setActive(activeIndex + amount);
  }

  function renderLightbox() {
    const slide = slides[activeIndex];
    if (!slide || !lightboxImage || !lightboxCount) return;
    lightboxImage.src = slide.dataset.full;
    lightboxImage.alt = slide.querySelector("img")?.alt || "Wedding gallery photo";
    lightboxCount.textContent = `${activeIndex + 1} / ${slides.length}`;
    lightbox?.style.setProperty("--lightbox-image", `url("${slide.dataset.full}")`);
  }

  function openLightbox(index) {
    if (!lightbox) return;
    setActive(index);
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    lightboxClose?.focus();
  }

  function closeLightbox() {
    lightbox?.classList.remove("is-open");
    lightbox?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    slides[activeIndex]?.focus();
  }

  slides.forEach((slide, index) => {
    slide.addEventListener("click", (event) => {
      if (event.detail === 0) openLightbox(index);
    });
  });

  previous?.addEventListener("click", () => move(-1));
  next?.addEventListener("click", () => move(1));
  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrevious?.addEventListener("click", () => { move(-1); renderLightbox(); });
  lightboxNext?.addEventListener("click", () => { move(1); renderLightbox(); });
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  viewport?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
    if (event.key === "Enter") openLightbox(activeIndex);
  });

  viewport?.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragStart = event.clientX;
    dragged = false;
    pressedSlide = event.target.closest?.(".im-gallery-coverflow__slide") || null;
    viewport.classList.add("is-dragging");
    cursor?.classList.add("is-dragging");
    viewport.setPointerCapture?.(event.pointerId);
  });
  viewport?.addEventListener("pointermove", (event) => {
    cursorX = event.clientX;
    cursorY = event.clientY;
    if (dragStart !== null && Math.abs(event.clientX - dragStart) > 8) dragged = true;
  });
  const finishDrag = (event) => {
    if (dragStart === null) return;
    const distance = event.clientX - dragStart;
    const isTap = event.type === "pointerup" && Math.abs(distance) <= 8 && pressedSlide;
    if (Math.abs(distance) > 42) {
      move(distance > 0 ? -1 : 1);
    } else if (isTap) {
      openLightbox(slides.indexOf(pressedSlide));
    }
    dragStart = null;
    pressedSlide = null;
    viewport?.classList.remove("is-dragging");
    cursor?.classList.remove("is-dragging");
    viewport?.releasePointerCapture?.(event.pointerId);
    window.setTimeout(() => { dragged = false; }, 0);
  };
  viewport?.addEventListener("pointerup", finishDrag);
  viewport?.addEventListener("pointercancel", finishDrag);

  viewport?.addEventListener("pointerenter", (event) => {
    cursorX = event.clientX;
    cursorY = event.clientY;
    cursor?.classList.add("is-visible");
  });
  viewport?.addEventListener("pointerleave", () => {
    if (dragStart === null) cursor?.classList.remove("is-visible");
  });

  function animateCursor() {
    renderedCursorX += (cursorX - renderedCursorX) * .22;
    renderedCursorY += (cursorY - renderedCursorY) * .22;
    if (cursor) cursor.style.transform = `translate3d(${renderedCursorX - 34}px, ${renderedCursorY - 34}px, 0) scale(${dragStart === null ? 1 : .86})`;
    window.requestAnimationFrame(animateCursor);
  }

  document.addEventListener("keydown", (event) => {
    if (!lightbox?.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") { move(-1); renderLightbox(); }
    if (event.key === "ArrowRight") { move(1); renderLightbox(); }
  });

  setActive(0);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) animateCursor();
})();
