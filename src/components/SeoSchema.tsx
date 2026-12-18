import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSiteSettings } from '@/hooks/useOptimizedData';
import { SITE_CONFIG } from '@/lib/constants';

/**
 * Injeta o schema JSON-LD LocalBusiness global com sameAs dinâmico
 * a partir das redes sociais cadastradas em site_settings_public.
 */
export const SeoSchema: React.FC = () => {
  const { pathname } = useLocation();
  const { data: settings } = useSiteSettings();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const sameAs = [
    settings?.instagram_url,
    settings?.facebook_url,
    settings?.youtube_url,
    settings?.tiktok_url,
    settings?.twitter_url,
  ]
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter((u) => u.startsWith('http://') || u.startsWith('https://'));

  const localBusinessSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'LodgingBusiness'],
    '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
    name: SITE_CONFIG.SITE_NAME,
    alternateName: 'PradoAqui Rio São Francisco',
    url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/`,
    logo: `${SITE_CONFIG.PRODUCTION_DOMAIN}/icons/icon-512x512.png`,
    image: SITE_CONFIG.DEFAULT_OG_IMAGE,
    description:
      'Ranchos exclusivos, pousadas e pacotes de pesca esportiva personalizados no Rio São Francisco em Três Marias/MG.',
    telephone: settings?.telefone_contato || SITE_CONFIG.DEFAULT_PHONE,
    email: settings?.email_contato || SITE_CONFIG.DEFAULT_EMAIL,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE_CONFIG.ADDRESS.locality,
      addressRegion: SITE_CONFIG.ADDRESS.region,
      addressCountry: SITE_CONFIG.ADDRESS.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE_CONFIG.ADDRESS.latitude,
      longitude: SITE_CONFIG.ADDRESS.longitude,
    },
    areaServed: [
      'Três Marias - MG',
      'Rio São Francisco',
      'Rio Paracatu',
    ],
  };

  if (sameAs.length > 0) {
    localBusinessSchema.sameAs = sameAs;
  }

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(localBusinessSchema)}
      </script>
    </Helmet>
  );
};
