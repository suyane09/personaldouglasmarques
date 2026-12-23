/* Entradas na rolagem, títulos, parallax e reflexo nos cards. Visual em css/motion.css. */
(() => {
  "use strict";
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  if (query.matches || !("IntersectionObserver" in window)) return;
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  root.classList.add("motion");

  /* ---------- títulos: separa em palavras sem mudar o texto lido ---------- */
  function split(title) {
    [...title.childNodes].forEach(node => {
      if (node.nodeType !== 3) return;
      const parts = node.textContent.split(/([ \n\t]+)/).filter(Boolean);
      node.replaceWith(...parts.map(part => {
        if (!part.trim()) return document.createTextNode(part);
        const mask = document.createElement("span"), word = document.createElement("i");
        mask.className = "w"; word.textContent = part; mask.append(word);
        return mask;
      }));
    });
  }
  // Atraso por linha, medido na hora (a quebra muda com a largura).
  function lines(title) {
    let top = null, line = -1;
    $$(".w", title).forEach(w => {
      if (top === null || w.offsetTop > top + 4) { top = w.offsetTop; line++; }
      w.firstChild.style.setProperty("--d", line * 110 + "ms");
    });
  }
  const hero = $(".hero h1");
  if (hero) { split(hero); lines(hero); }

  /* ---------- entradas ---------- */
  const titles = $$("main h2:not(.pc-title)"); // o título dos planos fica inteiro atrás do vidro
  titles.forEach(t => { split(t); t.classList.add("tr"); });
  const items = $$([
    ".head p", ".about-copy > :not(h2)", ".about-photo", ".serv-head .btn", ".serv-grid li", ".steps li",
    ".cf", ".pc", ".pc-after", ".pricing .fine", ".year", ".wizard",
    "#contato", ".faq details", ".foot-top > *"
  ].join(","));
  items.forEach(n => n.classList.add("rv"));

  function done(node) {
    node.classList.remove("rv", "in");
    node.style.removeProperty("--d");
  }
  function show(node, delay = 0) {
    seen.unobserve(node);
    if (node.classList.contains("tr")) { lines(node); node.classList.add("in"); return; }
    if (!node.classList.contains("rv") || node.classList.contains("in")) return;
    node.style.setProperty("--d", delay + "ms");
    node.classList.add("in");
    // Os três planos entram juntos, um depois do outro (inclusive os fora da tela no celular).
    if (node.classList.contains("pc")) $$(".pc.rv:not(.in)").forEach((card, i) => show(card, delay + (i + 1) * 160));
    setTimeout(done, delay + 1600, node);
  }
  const seen = new IntersectionObserver(entries => {
    let order = 0; // o que aparece junto entra em sequência
    entries.forEach(e => {
      const passed = e.boundingClientRect.bottom < 0; // salto por link do menu
      if (e.isIntersecting || passed) show(e.target, passed ? 0 : Math.min(order++, 5) * 90);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  [...titles, ...items].forEach(n => seen.observe(n));
  // Quem navega pelo teclado nunca cai em um elemento invisível.
  document.addEventListener("focusin", e => {
    const node = e.target.closest(".rv");
    if (node) { seen.unobserve(node); done(node); }
  });

  /* ---------- parallax ---------- */
  const narrow = matchMedia("(max-width: 899px)");
  const clamp = (v, max) => Math.max(-max, Math.min(max, v));
  const layers = [
    // área observada, quem se move, deslocamento (d = distância do centro da tela)
    { area: $(".hero"), el: $(".hr-name"), move: (d, r) => Math.max(0, -r.top) * .22 },
    { area: $(".hero"), el: $(".hr-photo"), move: (d, r) => Math.max(0, -r.top) * .07 },
    { area: $(".about-photo"), el: $(".about-photo img"), move: (d, r) => clamp(d * -.06, r.height * .03) },
    { area: $(".pricing"), el: $(".pc-title"), move: d => clamp(d * -.05, 18) }
  ].filter(l => l.area && l.el);
  const near = new Set();
  let frame = 0;
  function paint() {
    frame = 0;
    const factor = narrow.matches ? .6 : 1;
    // Lê tudo antes de escrever, para não forçar layout duas vezes.
    layers.filter(l => near.has(l.area)).map(l => {
      const r = l.area.getBoundingClientRect();
      return [l.el, l.move(r.top + r.height / 2 - innerHeight / 2, r) * factor];
    }).forEach(([el, y]) => el.style.setProperty("--py", y.toFixed(1) + "px"));
  }
  const req = () => { frame ||= requestAnimationFrame(paint); };
  const watch = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? near.add(e.target) : near.delete(e.target));
    req();
  }, { rootMargin: "15% 0px" });
  layers.forEach(l => watch.observe(l.area));
  // No celular quem rola é .page; no desktop, a janela.
  addEventListener("scroll", req, { passive: true });
  $("#page").addEventListener("scroll", req, { passive: true });
  addEventListener("resize", req);

  /* ---------- reflexo nos cards de vidro ---------- */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".pc, .hr-cards li").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
      card.addEventListener("pointerleave", () => { card.style.removeProperty("--mx"); card.style.removeProperty("--my"); });
    });
  }

  // Se a pessoa ligar "reduzir movimento" com a página aberta, para tudo.
  query.addEventListener("change", e => {
    if (!e.matches) return;
    seen.disconnect(); watch.disconnect();
    items.forEach(done);
    titles.forEach(t => t.classList.add("in"));
    layers.forEach(l => l.el.style.removeProperty("--py"));
    layers.length = 0;
    root.classList.remove("motion");
  });
})();
