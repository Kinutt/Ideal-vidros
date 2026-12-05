// Monta a página a partir de conteudo.js. Não precisa editar este arquivo.
(function () {
  const C = window.CONTEUDO;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  // Contato: WhatsApp se houver número, senão Direct do Instagram
  const temWhats = /^\d{12,13}$/.test(C.whatsapp || "");
  const contato = temWhats
    ? "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(C.mensagemWhatsapp)
    : "https://ig.me/m/" + C.instagram;
  document.querySelectorAll(".js-contato").forEach((a) => (a.href = contato));
  document.querySelectorAll(".js-cta").forEach((s) => (s.textContent = temWhats ? "Pedir orçamento no WhatsApp" : "Pedir orçamento pelo Instagram"));
  document.querySelectorAll(".js-insta").forEach((a) => { a.href = "https://www.instagram.com/" + C.instagram + "/"; a.textContent = "@" + C.instagram; });
  document.querySelectorAll("[data-c]").forEach((el) => { if (C[el.dataset.c]) el.textContent = C[el.dataset.c]; });
  $("ano").textContent = new Date().getFullYear();

  // Ícones de linha, no estilo de perfis de vidro
  const ICONES = {
    box: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M12 3v18M9.5 11v3"/>',
    espelho: '<ellipse cx="12" cy="11" rx="6" ry="8"/><path d="M9 8l3-3M10 12l5-5"/>',
    porta: '<rect x="6" y="2" width="12" height="20" rx="1"/><path d="M15 11v3"/>',
    guarda: '<path d="M3 20h18M4 20V9h16v11M9 9v11M14 9v11M3 6h18"/>',
    fechamento: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M9 4v16M15 4v16"/>',
    pia: '<path d="M4 10h16l-2 7H6zM12 10V5h3"/>',
    placa: '<path d="M3 9l9-4 9 4-9 4z"/><path d="M3 9v3l9 4 9-4V9"/>'
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[k] || ICONES.placa}</svg>`;

  // Faixa animada (lista duplicada para o loop)
  const itens = C.produtos.map((p) => `<span>${esc(p.nome)}</span><i></i>`).join("");
  $("faixa").innerHTML = itens + itens;

  $("lista-produtos").innerHTML = C.produtos.map((p) =>
    `<article class="produto revela"><span class="produto-ico">${svg(p.icone)}</span><h3>${esc(p.nome)}</h3><p>${esc(p.texto)}</p></article>`).join("");

  $("lista-etapas").innerHTML = C.etapas.map((e, i) =>
    `<li class="revela"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${esc(e.titulo)}</h3><p>${esc(e.texto)}</p></li>`).join("");

  $("lista-beneficios").innerHTML = C.beneficios.map((b) =>
    `<div class="beneficio revela"><h3>${esc(b.titulo)}</h3><p>${esc(b.texto)}</p></div>`).join("");

  $("lista-perguntas").innerHTML = C.perguntas.map((q) =>
    `<details class="pergunta"><summary>${esc(q.p)}</summary><p>${esc(q.r)}</p></details>`).join("");

  // Depoimentos reais; sem eles, convite para os Feedbacks do Instagram
  const insta = "https://www.instagram.com/" + C.instagram + "/";
  $("lista-depoimentos").innerHTML = C.depoimentos.length
    ? C.depoimentos.map((d) => `<figure class="depoimento revela"><blockquote>“${esc(d.texto)}”</blockquote><figcaption>${esc(d.nome)}${d.bairro ? " · " + esc(d.bairro) : ""}</figcaption></figure>`).join("")
    : `<a class="depoimento depoimento-insta revela" href="${insta}" target="_blank" rel="noopener"><span>Veja os feedbacks reais dos clientes nos destaques do nosso Instagram</span><strong>Abrir @${esc(C.instagram)} →</strong></a>`;

  // Galeria
  if (C.trabalhos.length) {
    $("trabalhos").hidden = false;
    $("galeria").innerHTML = C.trabalhos.map((t, i) =>
      `<button class="foto revela" data-i="${i}" aria-label="Ampliar: ${esc(t.titulo)}"><img src="${esc(t.src)}" alt="${esc(t.titulo)}" loading="lazy" decoding="async"><span>${esc(t.titulo)}</span></button>`).join("");
    const box = $("lightbox"), img = $("lightbox-img"), leg = $("lightbox-legenda");
    let origem = null;
    const fechar = () => { box.hidden = true; document.body.style.overflow = ""; if (origem) origem.focus(); };
    $("galeria").addEventListener("click", (e) => {
      const b = e.target.closest(".foto"); if (!b) return;
      const t = C.trabalhos[b.dataset.i];
      origem = b; img.src = t.src; img.alt = t.titulo; leg.textContent = t.titulo;
      box.hidden = false; document.body.style.overflow = "hidden"; $("lightbox-fechar").focus();
    });
    box.addEventListener("click", (e) => { if (e.target !== img) fechar(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) fechar(); });
  }

  // Topo muda ao rolar
  const topo = $("topo");
  const aoRolar = () => topo.classList.toggle("rolado", scrollY > 20);
  addEventListener("scroll", aoRolar, { passive: true }); aoRolar();

  // Revelar ao rolar, com atraso em cascata dentro de cada grupo
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("visivel"); io.unobserve(en.target);
  }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".revela").forEach((el) => {
    const irmaos = [...el.parentElement.children].filter((c) => c.classList.contains("revela"));
    el.style.transitionDelay = Math.min(irmaos.indexOf(el), 6) * 80 + "ms";
    io.observe(el);
  });

  // Linha das etapas acompanha a rolagem
  const etapas = $("lista-etapas");
  new IntersectionObserver(([en]) => { if (en.isIntersecting) etapas.classList.add("ativa"); }, { threshold: 0.3 }).observe(etapas);

  document.documentElement.classList.add("pronto");
})();
