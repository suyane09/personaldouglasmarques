/*
 * Conteúdo que ainda depende de material real.
 * Enquanto uma lista estiver vazia, a seção dela não aparece no site nem no menu.
 * Só publique fotos e relatos com autorização por escrito do aluno.
 * Coloque as imagens em img/ e use o caminho, ex.: "img/aluno-1.webp".
 */
window.CONTEUDO = {
  // As duas fotos do mesmo aluno, no mesmo enquadramento (de preferência 4:5).
  // { antes: "img/a1-antes.webp", depois: "img/a1-depois.webp", nome: "Nome ou iniciais", legenda: "Período informado pelo aluno" }
  antesDepois: [],

  // { nome: "Nome do aluno", texto: "Relato escrito pelo aluno, sem edição de sentido." }
  depoimentos: [],

  // { src: "img/galeria-1.webp", alt: "Descrição da foto" }
  galeria: [],

  // { nome: "Presencial", descricao: "Local e horários informados pelo Douglas" }
  modalidades: [],

  // Preencha só com o que cada plano realmente inclui, ex.: Anual: ["Item confirmado"]
  beneficios: { Mensal: [], Trimestral: [], Anual: [] },

  // Link de uma agenda (Google Agenda, Calendly etc.). Vazio = seção oculta.
  agendamento: { url: "", texto: "" },

  // Domínio e analytics: veja o LEIA-ME.
  analytics: { ga4: "" } // ex.: "G-XXXXXXXXXX"
};
