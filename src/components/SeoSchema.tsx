import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSiteSettings } from '@/hooks/useOptimizedData';
import { SITE_CONFIG } from '@/lib/constants';

/**
 * Injeta o schema JSON-LD multi-tipo (@graph: Organization, LocalBusiness/LodgingBusiness, WebSite)
 * com todos os campos recomendados preenchidos (address, geo, openingHoursSpecification, sameAs, contato).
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

  const postalAddress = {
    '@type': 'PostalAddress',
    streetAddress: 'Av. Beira Rio, s/n - Região da Represa',
    addressLocality: SITE_CONFIG.ADDRESS.locality,
    addressRegion: SITE_CONFIG.ADDRESS.region,
    postalCode: '39205-000',
    addressCountry: SITE_CONFIG.ADDRESS.country,
  };

  const openingHoursSpecification = [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '08:00',
      closes: '20:00',
    },
  ];

  const description =
    'Ranchos exclusivos para aluguel, pousadas parceiras e pacotes de pesca esportiva tudo incluso no Rio São Francisco e Rio Paracatu em Três Marias/MG.';

  const graphSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
        name: SITE_CONFIG.SITE_NAME,
        alternateName: 'PradoAqui Rio São Francisco',
        description,
        url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/icons/icon-512x512.png`,
        },
        image: SITE_CONFIG.DEFAULT_OG_IMAGE,
        email,
        telephone,
        address: postalAddress,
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
        description,
        telephone,
        email,
        priceRange: '$$',
        address: postalAddress,
        geo: {
          '@type': 'GeoCoordinates',
          latitude: SITE_CONFIG.ADDRESS.latitude,
          longitude: SITE_CONFIG.ADDRESS.longitude,
        },
        openingHoursSpecification,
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
