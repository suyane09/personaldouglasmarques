/* Coverflow da seção Resultados. Fotos em window.CONTEUDO.resultados (js/conteudo.js). */
(() => {
  "use strict";
  const root = document.getElementById("coverflow");
  const data = (window.CONTEUDO?.resultados || []).filter(d => d && typeof d.src === "string" && d.src.trim());
  if (!root || !data.length) return;

  const stage = root.querySelector(".cf-stage"), dots = root.querySelector(".cf-dots"),
    status = root.querySelector("[role=status]"), ctrl = root.querySelector(".cf-ctrl");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const total = data.length;
  // O loop precisa de pelo menos 4 cards: com 2 ou 3 fotos, a lista se repete.
  const items = total > 1 ? Array.from({ length: Math.ceil(4 / total) }, () => data).flat() : data;
  const n = items.length;

  const cards = items.map((d, i) => {
    const fig = document.createElement("figure");
    fig.className = "cf-card";
    const img = Object.assign(document.createElement("img"), {
      src: d.src, alt: d.alt || "Resultado de aluno", decoding: "async", draggable: false
    });
    fig.append(img);
    if (d.legenda) fig.append(Object.assign(document.createElement("figcaption"), { textContent: d.legenda }));
    fig.dataset.i = i;
    stage.append(fig);
    return fig;
  });

  // pos é contínua (pode passar de n); a distância de cada card dá a volta, o que gera o loop.
  let pos = 0, target = 0, frame = 0, drag = null, active = -1;
  const mod = (x, m) => ((x % m) + m) % m;
  const offset = i => mod(i - pos + n / 2, n) - n / 2;

  function render() {
    cards.forEach((card, i) => {
      const d = n > 1 ? offset(i) : 0, a = Math.abs(d), s = Math.sign(d);
      const near = Math.min(a, 1), far = Math.max(0, Math.min(a - 1, 1));
      const x = s * (near * 72 + far * 30);                  // % da largura do card
      const scale = 1 - near * .18 - far * .16;
      const opacity = 1 - near * .45 - far * .55;            // 1 → .55 → 0 (onde o card dá a volta)
      card.style.transform = `translate3d(${x}%,0,${-near * 120 - far * 120}px) rotateY(${-s * near * 32}deg) scale(${scale})`;
      card.style.opacity = opacity;
      card.style.filter = `brightness(${1 - near * .3})`;
      card.style.zIndex = 100 - Math.round(a * 10);
      card.style.visibility = opacity < .01 ? "hidden" : "visible";
    });
    const now = mod(Math.round(pos), n);
    if (now !== active) {
      active = now;
      cards.forEach((c, i) => { c.classList.toggle("on", i === now); c.setAttribute("aria-hidden", i !== now); });
      [...dots.children].forEach((b, i) => i === now % total ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    }
  }

  function go(to, announce = true) {
    cancelAnimationFrame(frame);
    target = to;
    if (announce) status.textContent = `Foto ${mod(to, n) % total + 1} de ${total}`;
    if (reduce.matches) { pos = to; render(); return; }
    const from = pos, start = performance.now(), time = Math.min(800, 380 + Math.abs(to - from) * 180);
    const step = t => {
      const k = Math.max(0, Math.min(1, (t - start) / time));
      pos = from + (to - from) * (1 - Math.pow(1 - k, 3));
      render();
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  if (total < 2) { ctrl.hidden = true; render(); return; }

  data.forEach((_, i) => {
    const b = Object.assign(document.createElement("button"), { type: "button" });
    b.setAttribute("aria-label", `Ver foto ${i + 1}`);
    // Vai pelo caminho mais curto.
    b.addEventListener("click", () => go(target + mod(i - target + total / 2, total) - Math.floor(total / 2)));
    dots.append(b);
  });
  root.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => go(target + +b.dataset.cf)));
  stage.addEventListener("keydown", e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) { e.preventDefault(); go(target + step); }
  });

  /* swipe no toque e arraste no mouse (Pointer Events) */
  stage.addEventListener("pointerdown", e => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    cancelAnimationFrame(frame);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos, base: Math.round(pos), moved: false,
      w: cards[0].offsetWidth * .72, lastX: e.clientX, lastT: e.timeStamp, v: 0,
      card: e.target.closest(".cf-card") };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    drag.moved = true;
    stage.classList.add("drag");
    const dt = e.timeStamp - drag.lastT;
    if (dt > 0) drag.v = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX; drag.lastT = e.timeStamp;
    pos = drag.from - dx / drag.w;
    render();
  });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    stage.classList.remove("drag");
    if (e.type === "pointercancel") return go(d.base, false);
    if (!d.moved) {
      // Toque em um card lateral traz ele para o centro.
      return go(d.card ? Math.round(pos + offset(+d.card.dataset.i)) : d.base);
    }
    // Um gesto rápido avança mesmo com pouco deslocamento.
    const flick = e.timeStamp - d.lastT < 100 && Math.abs(d.v) > .35 ? -Math.sign(d.v) * .45 : 0;
    go(Math.round(pos + flick));
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
  render();
})();
