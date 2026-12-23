/* Carrossel dos planos no celular: rolagem nativa com Scroll Snap, mais os indicadores. */
(() => {
  "use strict";
  const track = document.querySelector(".pc-track"), dots = document.querySelector(".pc-dots");
  if (!track || !dots) return;
  const cards = [...track.querySelectorAll(".pc")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  // Posição de rolagem que centraliza o card.
  const left = card => {
    const c = card.getBoundingClientRect(), t = track.getBoundingClientRect();
    return track.scrollLeft + c.left + c.width / 2 - t.left - t.width / 2;
  };
  const go = (i, smooth = true) => track.scrollTo({ left: left(cards[i]), behavior: smooth && !reduce.matches ? "smooth" : "instant" });
  const buttons = cards.map((card, i) => {
    const b = Object.assign(document.createElement("button"), { type: "button" });
    b.setAttribute("aria-label", `Ver plano ${card.dataset.plan.toLowerCase()}`);
    b.addEventListener("click", () => go(i));
    dots.append(b);
    return b;
  });
  let frame = 0;
  const mark = () => {
    frame = 0;
    const distance = cards.map(c => Math.abs(left(c) - track.scrollLeft));
    const now = distance.indexOf(Math.min(...distance));
    buttons.forEach((b, i) => i === now ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
  };
  track.addEventListener("scroll", () => { frame ||= requestAnimationFrame(mark); }, { passive: true });
  // No celular, começa no plano em destaque.
  const start = () => {
    if (track.scrollWidth > track.clientWidth + 1) go(cards.findIndex(c => c.classList.contains("pc-feat")), false);
    mark();
  };
  matchMedia("(max-width: 899px)").addEventListener("change", start);
  start();
})();
