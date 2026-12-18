import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSiteSettings } from '@/hooks/useOptimizedData';
import { SITE_CONFIG } from '@/lib/constants';

/**
 * Injeta o schema JSON-LD multi-tipo (@graph: Organization, LocalBusiness/LodgingBusiness, WebSite)
 * com sameAs, telephone e email dinâmicos a partir de site_settings_public.
 */
export const SeoSchema: React.FC = () => {
  const { pathname } = useLocation();
  const { data: settings } = useSiteSettings();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const configuredSocials = [
    settings?.instagram_url,
    settings?.facebook_url,
    settings?.youtube_url,
    settings?.tiktok_url,
    settings?.twitter_url,
  ]
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter((u) => u.startsWith('http://') || u.startsWith('https://'));

  const sameAs =
    configuredSocials.length > 0
      ? configuredSocials
      : [...SITE_CONFIG.DEFAULT_SAME_AS];

  const telephone = settings?.telefone_contato || SITE_CONFIG.DEFAULT_PHONE;
  const email = settings?.email_contato || SITE_CONFIG.DEFAULT_EMAIL;

  const graphSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
        name: SITE_CONFIG.SITE_NAME,
        url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/icons/icon-512x512.png`,
        },
        email,
        telephone,
        sameAs,
        contactPoint: {
          '@type': 'ContactPoint',
          telephone,
          email,
          contactType: 'customer service',
          areaServed: 'BR',
          availableLanguage: ['Portuguese', 'English'],
        },
      },
      {
        '@type': ['LocalBusiness', 'LodgingBusiness'],
        '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#localbusiness`,
        name: SITE_CONFIG.SITE_NAME,
        alternateName: 'PradoAqui Rio São Francisco',
        url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/`,
        logo: `${SITE_CONFIG.PRODUCTION_DOMAIN}/icons/icon-512x512.png`,
        image: SITE_CONFIG.DEFAULT_OG_IMAGE,
        description:
          'Ranchos exclusivos, pousadas e pacotes de pesca esportiva personalizados no Rio São Francisco em Três Marias/MG.',
        telephone,
        email,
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
        sameAs,
        parentOrganization: {
          '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#website`,
        url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/`,
        name: `${SITE_CONFIG.SITE_NAME} — Rio São Francisco`,
        inLanguage: 'pt-BR',
        publisher: {
          '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
        },
      },
    ],
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(graphSchema)}
      </script>
    </Helmet>
  );
};
