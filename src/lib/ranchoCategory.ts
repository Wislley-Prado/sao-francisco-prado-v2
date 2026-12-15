export type HospedagemTipo = 'rancho' | 'pousada';

/**
 * Lê o tipo ('rancho' | 'pousada') armazenado na coluna JSONB `caracteristicas`
 * da tabela `ranchos`, evitando necessidade de migração SQL.
 * Registros antigos sem marcação retornam 'rancho'.
 */
export const getRanchoTipo = (
  rancho?: { caracteristicas?: unknown } | null
): HospedagemTipo => {
  const carac = rancho?.caracteristicas;
  if (!carac || typeof carac !== 'object' || Array.isArray(carac)) {
    return 'rancho';
  }
  const obj = carac as Record<string, unknown>;
  const raw = obj.categoria ?? obj.tipo;
  return raw === 'pousada' ? 'pousada' : 'rancho';
};

/**
 * Retorna um novo objeto para `ranchos.caracteristicas` preservando
 * quaisquer chaves existentes e definindo `categoria` ('rancho' | 'pousada').
 */
export const mergeRanchoTipoInCaracteristicas = (
  existing: unknown,
  tipo: HospedagemTipo
): Record<string, string | number | boolean | null> => {
  const base =
    existing && typeof existing === 'object' && !Array.isArray(existing)
      ? { ...(existing as Record<string, string | number | boolean | null>) }
      : {};
  return {
    ...base,
    categoria: tipo,
  };
};
