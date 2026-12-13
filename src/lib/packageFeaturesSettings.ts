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

export const buildReservaButtonTextWithConfig = (
  currentRaw: string | null | undefined,
  config: PackageFeaturesConfig
): string => {
  const parts = (currentRaw || '|||').split('|');
  const slots = [parts[0] || '', parts[1] || '', parts[2] || '', parts[3] || ''];
  const encoded = encodeBase64Utf8(JSON.stringify(config));
  return [...slots, encoded].join('|');
};

export const buildReservaButtonTextWithHeroSlot = (
  currentRaw: string | null | undefined,
  fallbackSlots: [string, string, string, string],
  slotIndex: 0 | 1 | 2 | 3,
  newUrl: string
): string => {
  const parts = (currentRaw || '').split('|');
  const slots: [string, string, string, string] = [
    parts[0] ?? fallbackSlots[0] ?? '',
    parts[1] ?? fallbackSlots[1] ?? '',
    parts[2] ?? fallbackSlots[2] ?? '',
    parts[3] ?? fallbackSlots[3] ?? '',
  ];
  slots[slotIndex] = newUrl;
  const extra = parts[4];
  return extra ? [...slots, extra].join('|') : slots.join('|');
};
