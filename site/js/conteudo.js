/*
 * Conteúdo que ainda depende de material real.
 * Enquanto uma lista estiver vazia, a seção dela não aparece no site nem no menu.
 * Só publique fotos e relatos com autorização por escrito do aluno.
 * Coloque as imagens em img/ e use o caminho, ex.: "img/aluno-1.webp".
 */
window.CONTEUDO = {
  // Fotos do carrossel de Resultados, na ordem de exibição. Legenda é opcional.
  // { src: "img/resultados/arquivo.jpg", alt: "Descrição da foto", legenda: "Período informado pelo aluno" }
  resultados: [
    { src: "img/resultados/resultado-1.jpg", alt: "Comparativo de duas fotos de aluna de frente, no espelho da academia" },
    { src: "img/resultados/resultado-2.jpg", alt: "Comparativo de duas fotos de aluna de perfil, com os braços estendidos" },
    { src: "img/resultados/resultado-3.jpg", alt: "Duas fotos de aluna correndo ao ar livre" },
    { src: "img/resultados/resultado-4.jpg", alt: "Comparativo de duas fotos de aluna no espelho da academia" }
  ],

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
