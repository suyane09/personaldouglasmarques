(() => {
  "use strict";
  const WHATSAPP = "5582999971804"; // DDI + DDD + número, só dígitos
  const C = window.CONTEUDO || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  root.classList.add("js");

  /* ---------- analytics (só carrega se houver ID) ---------- */
  window.dataLayer = window.dataLayer || [];
  const ga = C.analytics && C.analytics.ga4;
  function gtag() { window.dataLayer.push(arguments); }
  let allowed = false;
  const startGA = () => {
    allowed = true;
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga);
    document.head.append(s);
    gtag("js", new Date()); gtag("config", ga);
  };
  if (ga) {
    let choice = null;
    try { choice = localStorage.getItem("consent"); } catch (e) {}
    if (choice === "sim") startGA();
    else if (choice !== "nao") $("#consent").hidden = false;
    $$("[data-consent]").forEach((b) => b.addEventListener("click", () => {
      try { localStorage.setItem("consent", b.dataset.consent); } catch (e) {}
      $("#consent").hidden = true;
      if (b.dataset.consent === "sim") startGA();
    }));
  }
  // Nunca envie respostas de saúde ou nomes como parâmetro.
  const track = (evento, params = {}) => {
    window.dataLayer.push({ event: evento, ...params });
    if (allowed) gtag("event", evento, params);
  };

  /* ---------- WhatsApp ---------- */
  const waUrl = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const contacts = $$(".js-wa");
  const greeting = waUrl("Oi, Douglas! Quero saber como funciona o acompanhamento. Podemos conversar?");
  contacts.forEach((a) => {
    a.href = greeting;
    a.target = "_blank"; a.rel = "noopener noreferrer";
    a.addEventListener("click", () => track("clique_whatsapp", { origem: a.dataset.origem || "site" }));
  });
  $$("[data-evento]").forEach((a) => a.addEventListener("click", () => track("clique_" + a.dataset.evento)));

  /* ---------- menu ---------- */
  const menu = $("#menu"), burger = $(".burger");
  const setMenu = (open) => {
    menu.classList.toggle("open", open);
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    $(".sr", burger).textContent = open ? "Fechar menu" : "Abrir menu";
  };
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); burger.focus(); } });
  addEventListener("click", (e) => { if (!e.target.closest("#nav")) setMenu(false); });

  $(".nav .js-wa").addEventListener("click", () => setMenu(false));
  $("#nav").addEventListener("focusout", e => {
    if (e.relatedTarget && !$("#nav").contains(e.relatedTarget)) setMenu(false);
  });
  $(".brand").addEventListener("click", () => setMenu(false));
  matchMedia("(max-width: 1040px)").addEventListener("change", () => setMenu(false));

  /* ---------- seções condicionais ---------- */
  const filled = value => typeof value === "string" && value.trim().length > 0;
  const keys = { antesDepois: ["antes", "depois"], depoimentos: ["texto"], galeria: ["src"], modalidades: ["nome","descricao"] };
  const list = k => Array.isArray(C[k]) ? C[k].filter(row => row && keys[k]?.every(field => filled(row[field]))) : [];
  $(".car-btns").hidden = list("depoimentos").length < 2;

  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  list("antesDepois").forEach((d) => {
    const who = d.nome || "aluno";
    const box = el("div", { className: "compare" },
      el("img", { src: d.depois, alt: `Depois: ${who}`, loading: "lazy" }),
      el("img", { src: d.antes, alt: `Antes: ${who}`, loading: "lazy", className: "antes" }),
      el("b", { className: "l", textContent: "Antes" }), el("b", { className: "r", textContent: "Depois" }),
      el("span", { className: "bar" }));
    const range = el("input", { type: "range", min: 0, max: 100, value: 50 });
    range.setAttribute("aria-label", `Comparar antes e depois de ${who}`);
    range.addEventListener("input", () => box.style.setProperty("--x", range.value + "%"));
    box.append(range);
    $("#compare-list").append(el("figure", {}, box, el("figcaption", { textContent: [d.nome, d.legenda].filter(Boolean).join(", ") })));
  });

  const car = $("#carousel");
  list("depoimentos").forEach((d) => car.append(el("figure", {},
    el("blockquote", { textContent: d.texto }), el("figcaption", { textContent: d.nome || "" }))));
  $$("[data-car]").forEach((b) => b.addEventListener("click", () => {
    const step = car.firstElementChild.getBoundingClientRect().width + 28;
    car.scrollBy({ left: step * +b.dataset.car, behavior: reduce ? "auto" : "smooth" });
  }));

  const box = $("#lightbox");
  list("galeria").forEach((g) => {
    const b = el("button", { type: "button" }, el("img", { src: g.src, alt: g.alt || "Aluno em treino", loading: "lazy" }));
    b.addEventListener("click", () => { const i = $("img", box); i.src = g.src; i.alt = g.alt || ""; box.showModal(); });
    $("#shots").append(b);
  });
  box.addEventListener("click", (e) => { if (e.target.tagName !== "IMG") box.close(); });

  list("modalidades").forEach((m) => $("#mode-list").append(el("div", {}, el("dt", { textContent: m.nome }), el("dd", { textContent: m.descricao || "" }))));
  $$("[data-perks]").forEach((u) => {
    const raw = C.beneficios?.[u.dataset.perks];
    const items = Array.isArray(raw) ? raw.filter(filled) : [];
    u.append(...items.map((t) => el("li", { textContent: t })));
    u.hidden = !items.length;
  });
  const ag = C.agendamento || {};
  let hasAg = false;
  try { hasAg = new URL(ag.url).protocol === "https:"; } catch {}
  if (hasAg) {
    $("#booking-link").href = ag.url;
    $("#booking-text").textContent = ag.texto || "";
    $("#booking-text").hidden = !filled(ag.texto);
  }

  $$("[data-need]").forEach((s) => { s.hidden = s.dataset.need === "agendamento" ? !hasAg : !list(s.dataset.need).length; });

  /* ---------- planos e recomendação ---------- */
  const plans = $$("input[name=prazo]");
  const planLink = $("#plan-whatsapp");
  const getPlan = () => $("input[name=prazo]:checked").closest(".plan").dataset;
  const cash = n => "R$ " + n.toLocaleString("pt-BR", {maximumFractionDigits:2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2});
  const period = p => p.meses === "1" ? "1 mês" : p.meses + " meses";
  const planText = p => "Tenho interesse no plano " + p.plan.toLowerCase() + " de " + cash(+p.preco) + " por " + period(p) + ".";
  const pick = () => {
    const p = getPlan();
    const saved = p.meses * plans[0].closest(".plan").dataset.preco - p.preco;
    $("#choice").textContent = "Plano " + p.plan.toLowerCase();
    $("#plan-note").textContent = p.nota;
    $("#plan-calc").textContent = "Total de " + cash(+p.preco) + " por " + period(p) +
      (saved > 0 ? ". Economia de " + cash(saved) + "." : ".");
    $("#plan-cta").textContent = "Continuar com o " + p.plan.toLowerCase();
    planLink.href = waUrl("Oi, Douglas! " + planText(p) + " Como faço para começar?");
    $$(".plan").forEach(row => row.classList.toggle("pick", row.dataset.plan === p.plan));
  };
  planLink.addEventListener("click", () => track("clique_whatsapp", { origem: "plano " + getPlan().plan }));

  /* ---------- pré-avaliação rápida ---------- */
  const form = $("#pre"), err = $("#wiz-err");
  const tips = {
    "Ganho de massa": ["ganhar massa muscular", "Vamos acompanhar como você executa as séries para ajustar o volume e a carga."],
    "Emagrecimento": ["emagrecer", "Vamos combinar força e condicionamento de acordo com os dias que você tem para treinar."],
    "Condicionamento": ["melhorar meu condicionamento", "Me conte em quais atividades do dia a dia você gostaria de ter mais fôlego."],
    "Começar a treinar": ["começar a treinar", "A gente começa pelos movimentos, com atenção à execução de cada exercício."]
  };
  let selected = null;
  const compose = () => {
    const d = new FormData(form), goal = tips[d.get("objetivo")], name = d.get("nome").trim();
    return ["Oi, Douglas!", name && "Meu nome é " + name + ".",
      selected && planText(selected), goal && "Quero " + goal[0] + ".",
      d.get("saude") && "Quero conversar sobre uma questão de saúde antes de começar.",
      "Como funciona o acompanhamento?"
    ].filter(Boolean).join(" ");
  };
  const preview = () => {
    // Somente o botão de pré-avaliação usa os dados pessoais do formulário.
    const contactURL = selected ? planLink.href : greeting;
    contacts.forEach(a => { if (a.href !== contactURL) a.href = contactURL; });
    $(".picked").hidden = !selected;
    $("#picked-label").textContent = selected ? selected.plan + " · " + cash(+selected.preco) : "";
    const current = form.elements.objetivo.value;
    $("#goal-tip").textContent = tips[current]?.[1] || "";
    $("#msg-preview").textContent = compose();
    if (current) err.textContent = "";
    $("#sent").hidden = true;
    $("#sent-link").removeAttribute("href");
  };
  const includePlan = () => { selected = getPlan(); preview(); };
  plans.forEach(r => {
    r.addEventListener("change", () => {
      pick(); includePlan();
      track("recomendacao_plano", { plano: r.value });
    });
    // Inclusive se a opção inicial já estiver marcada.
    r.addEventListener("click", includePlan);
  });
  $(".plan-decision a[href='#avaliacao']").addEventListener("click", includePlan);
  $("#clear-plan").addEventListener("click", () => {
    selected = null;
    preview();
    ($("input[name=objetivo]:checked") || $("input[name=objetivo]")).focus();
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.elements.objetivo.value) {
      err.textContent = "Escolha seu objetivo para continuar.";
      $("input[name=objetivo]", form).focus();
      return;
    }
    const url = waUrl(compose());
    $("#sent-link").href = url;
    $("#sent").hidden = false;
    window.open(url, "_blank", "noopener,noreferrer");
    track("anamnese_envio");
  });
  form.addEventListener("input", preview);
  form.addEventListener("change", e => {
    preview();
    if (e.target.name === "objetivo") track("objetivo_escolhido", { objetivo: e.target.value });
  });
  $$("[data-goal]").forEach(a => a.addEventListener("click", () => {
    const r = $$("input[name=objetivo]", form).find(i => i.value === a.dataset.goal);
    r.checked = true;
    r.dispatchEvent(new Event("change", { bubbles: true }));
  }));
  pick(); preview();
  addEventListener("pageshow", () => { pick(); if (selected) selected = getPlan(); preview(); });

  /* ---------- rolagem ---------- */
  if ("IntersectionObserver" in window) {
    if (!reduce) {
      root.classList.add("anim");
      const anim = $$("[data-anim]");
      anim.forEach((n) => [...n.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 5))));
      const aio = new IntersectionObserver((es) => es.forEach((e) => {
        // entra quando aparece, ou já está acima da tela (salto por link do menu)
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add("in"); aio.unobserve(e.target); }
      }), { threshold: 0, rootMargin: "0px 0px -10% 0px" });
      anim.forEach((n) => aio.observe(n));
    }

  }

  // No celular a barra tem sua própria linha, fora da área de rolagem.
  const page = $("#page"), bar = $("#bar-cta"), float = $("#float");
  const phone = matchMedia("(max-width: 699px)");
  const nav = $("#nav"), links = $$("#menu a"), sections = $$("main > section");
  const prog = $("#prog"), stepsEl = $("#steps"), stepLis = $$("li", stepsEl);
  const actions = $(".hero .actions"), pricing = $("#planos"), faq = $("#duvidas"), footer = $(".foot");
  let ticking = false;
  function onScroll() {
    ticking = false;
    const mobile = phone.matches, scroll = mobile ? page : document.scrollingElement;
    const height = scroll.clientHeight;
    const start = nav.getBoundingClientRect().bottom;
    const marker = start + (innerHeight - start) * .32;
    const y = scroll.scrollTop, max = scroll.scrollHeight - height;
    const actionsBottom = actions.getBoundingClientRect().bottom;
    const planTop = pricing.getBoundingClientRect().top;
    const endTop = footer.getBoundingClientRect().top;
    const showBar = mobile && innerHeight >= 530 && actionsBottom <= start && (planTop > innerHeight || (faq.getBoundingClientRect().top <= start && endTop > innerHeight));
    const showFloat = !mobile && actionsBottom < start && planTop > innerHeight;
    let current = "";
    for (const section of sections) {
      if (!section.hidden && section.getBoundingClientRect().top <= marker) current = "#" + section.id;
    }
    const line = innerHeight * .68;
    const passed = stepLis.map(li => reduce || li.getBoundingClientRect().top < line);
    bar.classList.toggle("off", !showBar);
    float.classList.toggle("off", !showFloat);
    prog.style.transform = "scaleX(" + (max > 0 ? Math.max(0, Math.min(1, y / max)) : 0) + ")";
    stepLis.forEach((li,i) => li.classList.toggle("on", passed[i]));
    links.forEach(a => {
      if (a.hash === current) { if (!a.hasAttribute("aria-current")) a.setAttribute("aria-current","location"); }
      else a.removeAttribute("aria-current");
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  addEventListener("scroll", req, { passive: true });
  page.addEventListener("scroll", req, { passive: true });
  addEventListener("resize", req);
  addEventListener("load", req);
  document.addEventListener("toggle", req, true);
  if ("ResizeObserver" in window) new ResizeObserver(req).observe($("main"));
  onScroll();
})();
