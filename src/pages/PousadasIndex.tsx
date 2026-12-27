import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PousadasSection from '@/components/PousadasSection';
import { AnunciosSection } from '@/components/AnunciosSection';
import ErrorBoundary from '@/components/ErrorBoundary';
import { SITE_CONFIG } from '@/lib/constants';

const PousadasIndex = () => {
  const { data: settings } = useQuery({
    queryKey: ['site-settings-og'],
    queryFn: async () => {
      try {
        const { data } = await supabase
          .from('site_settings_public')
          .select('og_image_url')
          .limit(1)
          .single();
        return data;
      } catch {
        return null;
      }
    },
    staleTime: 0,
  });

  const ogImage = (settings as { og_image_url?: string })?.og_image_url || SITE_CONFIG.DEFAULT_OG_IMAGE;
  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/pousadas`;

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Helmet>
          <title>Pousadas para Hospedagem | PradoAqui - Rio São Francisco</title>
          <meta name="description" content="Conheça nossas pousadas parceiras no Rio São Francisco. Conforto, praticidade e localização estratégica para sua pescaria em Três Marias/MG." />
          <meta property="og:title" content="Pousadas para Hospedagem | PradoAqui" />
          <meta property="og:description" content="Conforto e localização privilegiada às margens do Rio São Francisco em Três Marias/MG." />
          <meta property="og:image" content={ogImage} />
          <meta property="og:url" content={pageUrl} />
          <meta name="twitter:title" content="Pousadas para Hospedagem | PradoAqui" />
          <meta name="twitter:image" content={ogImage} />
          <link rel="canonical" href={pageUrl} />
        </Helmet>

        <Header />

        <main className="flex-1">
          <PousadasSection />
          <AnunciosSection posicao="pousadas" sectionTitle="Patrocinado" />
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
};

export default PousadasIndex;
