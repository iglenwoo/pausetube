// Controls for the homepage clips.
//
// A clip plays only while it is on screen, and it starts from the beginning
// each time it comes into view, so each step shows its story in order.
// Every clip gets a pause button, because looping motion needs a way to stop
// it (WCAG 2.2.2). With reduced motion, a clip waits until you press Play.

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const ICONS = {
  pause: '<rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
};

for (const video of document.querySelectorAll(".shot video")) {
  // A clip the visitor paused stays paused, even when it scrolls into view.
  let heldByVisitor = reduceMotion;
  let onScreen = null; // null until the first check, so off-screen clips stop at load

  if (reduceMotion) {
    video.removeAttribute("autoplay");
    video.pause();
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = "pt-button pt-button--icon shot-toggle";
  video.after(button);

  function render() {
    const playing = !video.paused;
    button.setAttribute("aria-label", playing ? "Pause clip" : "Play clip");
    button.title = playing ? "Pause" : "Play";
    button.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${playing ? ICONS.pause : ICONS.play}</svg>`;
  }

  button.addEventListener("click", () => {
    if (video.paused) {
      heldByVisitor = false;
      video.play().catch(() => {});
    } else {
      heldByVisitor = true;
      video.pause();
    }
  });
  video.addEventListener("play", render);
  video.addEventListener("pause", render);
  render();

  new IntersectionObserver(
    ([entry]) => {
      const visible = entry.isIntersecting;
      if (visible === onScreen) return;
      onScreen = visible;
      if (!visible) {
        video.pause();
      } else if (!heldByVisitor) {
        video.currentTime = 0;
        video.play().catch(() => {});
      }
    },
    { threshold: 0.5 },
  ).observe(video);
}
