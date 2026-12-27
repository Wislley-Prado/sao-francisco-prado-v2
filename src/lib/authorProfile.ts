import { SITE_CONFIG } from '@/lib/constants';
import { SiteSettings } from '@/hooks/useOptimizedData';

export const AUTHOR_PROFILE_PATH = '/autor/prado-aqui';
export const AUTHOR_CANONICAL_URL = `${SITE_CONFIG.PRODUCTION_DOMAIN}${AUTHOR_PROFILE_PATH}`;

const DEFAULT_AUTHOR_NAME = 'PradoAqui';
const DEFAULT_AUTHOR_ROLE = 'Especialista em Pesca Esportiva & Turismo em Três Marias/MG';
const DEFAULT_AUTHOR_BIO =
  'PradoAqui (liderado por Wislley Prado em Três Marias/MG) é referência em pesca esportiva, ranchos exclusivos e pousadas na beira do rio, pacotes tudo incluso e monitoramento da Represa de Três Marias, Rio São Francisco e Rio Paracatu. Cada artigo é produzido e revisado com vivência local na beira do rio.';

export interface AuthorProfile {
  name: string;
  role: string;
  shortBio: string;
  avatarUrl: string;
  initials: string;
  profilePath: string;
  profileCanonicalUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  whatsappUrl: string;
  googleDevelopersUrl: string;
  sameAs: string[];
}

export const getAuthorProfile = (siteSettings?: Partial<SiteSettings> | null): AuthorProfile => {
  const rawAvatar = siteSettings?.autor_avatar_url?.trim();
  const avatarUrl = rawAvatar || '/icons/icon-192x192.png';

  const instagramUrl = siteSettings?.instagram_url?.trim() || 'https://www.instagram.com/pradoaqui';
  const youtubeUrl = siteSettings?.youtube_url?.trim() || 'https://www.youtube.com/@pradoaqui';
  const facebookUrl = siteSettings?.facebook_url?.trim() || 'https://www.facebook.com/pradoaqui';
  const tiktokUrl = siteSettings?.tiktok_url?.trim() || 'https://www.tiktok.com/@prado.aqui';
  const phoneDigits = (siteSettings?.telefone_contato || '5538988320108').replace(/\D/g, '');
  const whatsappNumber = phoneDigits.startsWith('55') ? phoneDigits : `55${phoneDigits}`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;
  const googleDevelopersUrl = 'https://me.developers.google.com/u/wislley';

  const sameAs = Array.from(
    new Set(
      [
        SITE_CONFIG.PRODUCTION_DOMAIN,
        'https://ranchoprado.com.br/autor/prado-aqui',
        googleDevelopersUrl,
        instagramUrl,
        youtubeUrl,
        facebookUrl,
        tiktokUrl,
      ].filter(Boolean)
    )
  );

  return {
    name: DEFAULT_AUTHOR_NAME,
    role: DEFAULT_AUTHOR_ROLE,
    shortBio: DEFAULT_AUTHOR_BIO,
    avatarUrl,
    initials: 'PA',
    profilePath: AUTHOR_PROFILE_PATH,
    profileCanonicalUrl: AUTHOR_CANONICAL_URL,
    instagramUrl,
    youtubeUrl,
    facebookUrl,
    tiktokUrl,
    whatsappUrl,
    googleDevelopersUrl,
    sameAs,
  };
};
