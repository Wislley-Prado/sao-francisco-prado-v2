export const ANUNCIO_POSITIONS = [
  { value: 'patrocinado_geral', label: 'Patrocinado — Geral (Todo Blog, Artigos e Ferramentas)', sponsored: true },
  { value: 'blog_artigo', label: 'Patrocinado — Dentro dos Artigos do Blog', sponsored: true },
  { value: 'blog', label: 'Patrocinado — Listagem do Blog', sponsored: true },
  { value: 'sidebar', label: 'Lateral — Barra do Blog (Desktop)', sponsored: true },
  { value: 'autor', label: 'Patrocinado — Página do Autor', sponsored: true },
  { value: 'live', label: 'Patrocinado — Transmissão ao Vivo', sponsored: true },
  { value: 'calendario', label: 'Patrocinado — Calendário de Pesca', sponsored: true },
  { value: 'represa', label: 'Patrocinado — Nível da Represa', sponsored: true },
  { value: 'tempo', label: 'Patrocinado — Previsão do Tempo', sponsored: true },
  { value: 'ranchos', label: 'Patrocinado — Rodapé Ranchos', sponsored: true },
  { value: 'pousadas', label: 'Patrocinado — Rodapé Pousadas', sponsored: true },
  { value: 'pacotes', label: 'Patrocinado — Rodapé Pacotes', sponsored: true },
  { value: 'topo', label: 'Topo (Home)', sponsored: false },
  { value: 'meio', label: 'Meio (Home)', sponsored: false },
  { value: 'rodape', label: 'Rodapé (Home)', sponsored: false },
] as const;

export type AnuncioPosicao = (typeof ANUNCIO_POSITIONS)[number]['value'];

export const SPONSORED_POSITIONS = new Set<string>(
  ANUNCIO_POSITIONS.filter((p) => p.sponsored).map((p) => p.value)
);

export const getAnuncioPosicaoLabel = (posicao: string): string => {
  const found = ANUNCIO_POSITIONS.find((p) => p.value === posicao);
  return found ? found.label : posicao;
};
