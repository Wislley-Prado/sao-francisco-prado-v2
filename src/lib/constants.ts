// Site configuration constants
export const SITE_CONFIG = {
  PRODUCTION_DOMAIN: 'https://pradoaqui.com.br',
  SITE_NAME: 'PradoAqui',
  DEFAULT_OG_IMAGE: 'https://pradoaqui.com.br/og-image.png',
  DEFAULT_PHONE: '+55 (38) 98832-0108',
  DEFAULT_PHONE_E164: '+5538988320108',
  DEFAULT_EMAIL: 'contato@pradoaqui.com.br',
  DEFAULT_SAME_AS: [
    'https://www.instagram.com/pradoaqui',
    'https://www.facebook.com/pradoaqui',
    'https://www.youtube.com/@pradoaqui',
    'https://x.com/pradoaqui',
  ],
  INDEXNOW_KEY: '4f9a8c2e1b7d406a9e3c5f8b2d1a7e04',
  ADDRESS: {
    locality: 'Três Marias',
    region: 'MG',
    country: 'BR',
    latitude: -18.2056,
    longitude: -45.2422,
  },
} as const;

export const getCanonicalUrl = (path = '/'): string => {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_CONFIG.PRODUCTION_DOMAIN}${normalized === '/' ? '/' : normalized}`;
};
