export type PackageFeatureIconKey =
  | 'fish'
  | 'users'
  | 'map-pin'
  | 'star'
  | 'shield'
  | 'utensils'
  | 'home'
  | 'compass';

export interface PackageFeatureItem {
  id: string;
  icon: PackageFeatureIconKey;
  title: string;
  description: string;
}

export interface PackageFeaturesConfig {
  enabled: boolean;
  heading: string;
  items: PackageFeatureItem[];
}

export type GuaranteeIconKey = 'check' | 'shield';

export interface GuaranteeItem {
  icon: GuaranteeIconKey;
  text: string;
}

export interface GuaranteePreset {
  id: string;
  label: string;
  description: string;
  items: GuaranteeItem[];
}

export interface PricingGuaranteesConfig {
  defaultPresetId: string;
  defaultItems: GuaranteeItem[];
  byPacoteId: Record<string, { presetId: string; items: GuaranteeItem[] }>;
}

export const GUARANTEE_PRESETS: GuaranteePreset[] = [
  {
    id: 'opcao-1',
    label: 'Opção 1 — Experiência "Tudo Incluso" e Zero Preocupação',
    description: 'Foco em experiência completa, equipe PradoAqui e brinde oficial',
    items: [
      { icon: 'check', text: 'Sistema All-Inclusive (comidas, bebidas e barco)' },
      { icon: 'shield', text: 'Reserva confirmada direto com a equipe PradoAqui' },
      { icon: 'check', text: 'Camisa oficial Dry Fit UV 50+ inclusa no pacote' },
    ],
  },
  {
    id: 'opcao-2',
    label: 'Opção 2 — Segurança na Compra, Suporte e Vagas Limitadas',
    description: 'Foco em atendimento personalizado, escassez e pagamento seguro',
    items: [
      { icon: 'check', text: 'Atendimento personalizado do embarque ao retorno' },
      { icon: 'shield', text: 'Turmas reduzidas com vagas limitadas' },
      { icon: 'check', text: 'Pagamento 100% seguro via Pix ou cartão' },
    ],
  },
  {
    id: 'opcao-3',
    label: 'Opção 3 — Bônus, Exclusividade e Facilidade de Pagamento',
    description: 'Foco em exclusividade no Rio Paracatu, bônus e parcelamento',
    items: [
      { icon: 'check', text: 'Rancho exclusivo à beira do Rio Paracatu' },
      { icon: 'shield', text: 'Ganhe a camisa oficial (10 primeiros levam molinete)' },
      { icon: 'check', text: 'Parcelamento facilitado e reserva garantida' },
    ],
  },
  {
    id: 'opcao-4',
    label: 'Opção 4 — Remarcação Flexível (Padrão Seguro)',
    description: 'Ajustada à realidade de pacote de pesca, sem cancelamento de última hora',
    items: [
      { icon: 'check', text: 'Remarcação flexível em caso de imprevistos' },
      { icon: 'shield', text: 'Direto com o organizador (sem taxas ocultas)' },
      { icon: 'check', text: 'Pagamento 100% seguro e vaga garantida' },
    ],
  },
];

export const DEFAULT_PRICING_GUARANTEES_CONFIG: PricingGuaranteesConfig = {
  defaultPresetId: 'opcao-4',
  defaultItems: GUARANTEE_PRESETS[3].items,
  byPacoteId: {},
};

export const DEFAULT_PACKAGE_FEATURES_CONFIG: PackageFeaturesConfig = {
  enabled: true,
  heading: 'Todos os pacotes incluem',
  items: [
    {
      id: 'equipamentos',
      icon: 'fish',
      title: 'Equipamentos',
      description: 'Varas, molinetes e acessórios',
    },
    {
      id: 'guia',
      icon: 'users',
      title: 'Guia Especializado',
      description: 'Conhecimento local',
    },
    {
      id: 'pontos',
      icon: 'map-pin',
      title: 'Melhores Pontos',
      description: 'Locais exclusivos',
    },
    {
      id: 'seguro',
      icon: 'star',
      title: 'Seguro Total',
      description: 'Cobertura completa',
    },
  ],
};

export const PACKAGE_FEATURE_ICON_OPTIONS: Array<{
  value: PackageFeatureIconKey;
  label: string;
}> = [
  { value: 'fish', label: 'Peixe / Equipamentos' },
  { value: 'users', label: 'Guia / Equipe' },
  { value: 'map-pin', label: 'Localização / Pontos' },
  { value: 'star', label: 'Estrela / Destaque' },
  { value: 'shield', label: 'Escudo / Seguro' },
  { value: 'utensils', label: 'Alimentação / Refeições' },
  { value: 'home', label: 'Rancho / Hospedagem' },
  { value: 'compass', label: 'Bússola / Roteiro' },
];

const VALID_ICONS = new Set<PackageFeatureIconKey>([
  'fish',
  'users',
  'map-pin',
  'star',
  'shield',
  'utensils',
  'home',
  'compass',
]);

const encodeBase64Utf8 = (str: string): string => {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
};

const decodeBase64Utf8 = (b64: string): string => {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

const setReservaSlot = (
  currentRaw: string | null | undefined,
  slotIndex: number,
  value: string,
  fallbackHeroSlots?: [string, string, string, string]
): string => {
  const parts = (currentRaw || '').split('|');
  const maxLen = Math.max(6, parts.length, slotIndex + 1);
  const slots: string[] = [];

  for (let i = 0; i < maxLen; i++) {
    if (i < 4 && fallbackHeroSlots) {
      slots.push(parts[i] ?? fallbackHeroSlots[i] ?? '');
    } else {
      slots.push(parts[i] || '');
    }
  }

  slots[slotIndex] = value;

  while (slots.length > 4 && slots[slots.length - 1] === '') {
    slots.pop();
  }

  return slots.join('|');
};

export const parsePackageFeaturesConfig = (
  rawReservaButtonText?: string | null
): PackageFeaturesConfig => {
  if (!rawReservaButtonText) return DEFAULT_PACKAGE_FEATURES_CONFIG;
  const parts = rawReservaButtonText.split('|');
  const encoded = parts[4];
  if (!encoded) return DEFAULT_PACKAGE_FEATURES_CONFIG;

  try {
    const json = decodeBase64Utf8(encoded);
    const parsed = JSON.parse(json) as Partial<PackageFeaturesConfig>;

    const items: PackageFeatureItem[] = Array.isArray(parsed.items)
      ? parsed.items
          .filter((item) => item && typeof item.title === 'string')
          .map((item, idx) => ({
            id: typeof item.id === 'string' && item.id ? item.id : `item-${idx}`,
            icon: VALID_ICONS.has(item.icon as PackageFeatureIconKey)
              ? (item.icon as PackageFeatureIconKey)
              : 'fish',
            title: item.title.trim(),
            description: typeof item.description === 'string' ? item.description.trim() : '',
          }))
          .filter((item) => item.title.length > 0)
      : DEFAULT_PACKAGE_FEATURES_CONFIG.items;

    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      heading:
        typeof parsed.heading === 'string' && parsed.heading.trim()
          ? parsed.heading.trim()
          : DEFAULT_PACKAGE_FEATURES_CONFIG.heading,
      items,
    };
  } catch {
    return DEFAULT_PACKAGE_FEATURES_CONFIG;
  }
};

const normalizeGuaranteeItems = (rawItems: unknown): GuaranteeItem[] => {
  if (!Array.isArray(rawItems)) return DEFAULT_PRICING_GUARANTEES_CONFIG.defaultItems;
  const cleaned = rawItems
    .filter((item): item is { icon?: string; text?: string } => !!item && typeof item === 'object')
    .map((item) => ({
      icon: (item.icon === 'shield' ? 'shield' : 'check') as GuaranteeIconKey,
      text: typeof item.text === 'string' ? item.text.trim() : '',
    }))
    .filter((item) => item.text.length > 0);

  return cleaned.length > 0 ? cleaned : DEFAULT_PRICING_GUARANTEES_CONFIG.defaultItems;
};

export const parsePricingGuaranteesConfig = (
  rawReservaButtonText?: string | null
): PricingGuaranteesConfig => {
  if (!rawReservaButtonText) return DEFAULT_PRICING_GUARANTEES_CONFIG;
  const parts = rawReservaButtonText.split('|');
  const encoded = parts[5];
  if (!encoded) return DEFAULT_PRICING_GUARANTEES_CONFIG;

  try {
    const json = decodeBase64Utf8(encoded);
    const parsed = JSON.parse(json) as Partial<PricingGuaranteesConfig>;

    const byPacoteId: PricingGuaranteesConfig['byPacoteId'] = {};
    if (parsed.byPacoteId && typeof parsed.byPacoteId === 'object') {
      for (const [pacoteId, val] of Object.entries(parsed.byPacoteId)) {
        if (val && typeof val === 'object') {
          byPacoteId[pacoteId] = {
            presetId: typeof val.presetId === 'string' ? val.presetId : 'custom',
            items: normalizeGuaranteeItems(val.items),
          };
        }
      }
    }

    return {
      defaultPresetId:
        typeof parsed.defaultPresetId === 'string'
          ? parsed.defaultPresetId
          : DEFAULT_PRICING_GUARANTEES_CONFIG.defaultPresetId,
      defaultItems: normalizeGuaranteeItems(parsed.defaultItems),
      byPacoteId,
    };
  } catch {
    return DEFAULT_PRICING_GUARANTEES_CONFIG;
  }
};

export const getGuaranteesForPacote = (
  rawReservaButtonText: string | null | undefined,
  pacoteId?: string
): GuaranteeItem[] => {
  const config = parsePricingGuaranteesConfig(rawReservaButtonText);
  if (pacoteId && config.byPacoteId[pacoteId]?.items?.length) {
    return config.byPacoteId[pacoteId].items;
  }
  return config.defaultItems;
};

export const buildReservaButtonTextWithConfig = (
  currentRaw: string | null | undefined,
  config: PackageFeaturesConfig
): string => {
  const encoded = encodeBase64Utf8(JSON.stringify(config));
  return setReservaSlot(currentRaw, 4, encoded);
};

export const buildReservaButtonTextWithGuarantees = (
  currentRaw: string | null | undefined,
  config: PricingGuaranteesConfig
): string => {
  const encoded = encodeBase64Utf8(JSON.stringify(config));
  return setReservaSlot(currentRaw, 5, encoded);
};

export const buildReservaButtonTextWithHeroSlot = (
  currentRaw: string | null | undefined,
  fallbackSlots: [string, string, string, string],
  slotIndex: 0 | 1 | 2 | 3,
  newUrl: string
): string => {
  return setReservaSlot(currentRaw, slotIndex, newUrl, fallbackSlots);
};

export const parsePousadasHeroUrl = (rawReservaButtonText?: string | null): string => {
  if (!rawReservaButtonText) return '';
  return rawReservaButtonText.split('|')[6] || '';
};

export const buildReservaButtonTextWithPousadasHero = (
  currentRaw: string | null | undefined,
  fallbackSlots: [string, string, string, string],
  newUrl: string
): string => {
  return setReservaSlot(currentRaw, 6, newUrl, fallbackSlots);
};
