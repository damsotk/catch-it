const OFFSCREEN_TOP = "translateY(-2000px)";

export function preventFocusScroll(field: HTMLElement) {
  field.style.transform = OFFSCREEN_TOP;
  requestAnimationFrame(() => {
    field.style.transform = "";
  });

  const viewport = window.visualViewport;

  const release = () => {
    viewport?.removeEventListener("resize", pin);
    viewport?.removeEventListener("scroll", pin);
    window.removeEventListener("scroll", pin);
    field.removeEventListener("blur", release);
  };

  const pin = () => {
    if (document.activeElement !== field) {
      release();
      return;
    }
    const zoomed = viewport !== null && viewport.scale > 1.01;
    const moved = window.scrollY > 0 || (viewport?.offsetTop ?? 0) > 0;
    if (moved && !zoomed) window.scrollTo(0, 0);
  };

  viewport?.addEventListener("resize", pin);
  viewport?.addEventListener("scroll", pin);
  window.addEventListener("scroll", pin);
  field.addEventListener("blur", release);
}
