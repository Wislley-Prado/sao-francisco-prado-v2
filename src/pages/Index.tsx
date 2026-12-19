import React, { Suspense, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import WhatsAppButton from '@/components/WhatsAppButton';
import Footer from '@/components/Footer';
import { Skeleton } from '@/components/ui/skeleton';
import LazySection from '@/components/LazySection';

import { lazyWithRetry } from '@/utils/lazyWithRetry';
import { SITE_CONFIG } from '@/lib/constants';

class SectionErrorBoundary extends React.Component<{ children: React.ReactNode; fallback?: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: any, errorInfo: any) {
    console.error('SectionErrorBoundary caught an isolated error:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

// Lazy load all below-the-fold sections with auto-retry
const AnunciosSection = lazyWithRetry(() => import('@/components/AnunciosSection').then(m => ({ default: m.AnunciosSection })));
const DamInfo = lazyWithRetry(() => import('@/components/DamInfo'));
const LunarCalendar = lazyWithRetry(() => import('@/components/LunarCalendar'));
const WeatherDashboard = lazyWithRetry(() => import('@/components/WeatherDashboard'));
const RanchosSection = lazyWithRetry(() => import('@/components/RanchosSection'));
const PousadasSection = lazyWithRetry(() => import('@/components/PousadasSection'));
const PropriedadesVendaSection = lazyWithRetry(() => import('@/components/PropriedadesVendaSection'));
const PackagesSection = lazyWithRetry(() => import('@/components/PackagesSection'));
const BlogSection = lazyWithRetry(() => import('@/components/BlogSection'));
const TestimonialsSection = lazyWithRetry(() => import('@/components/TestimonialsSection').then(m => ({ default: m.TestimonialsSection })));


const SectionSkeleton = () => (
  <div className="py-16 container mx-auto px-4">
    <Skeleton className="h-64 w-full rounded-xl" />
  </div>
);

const Index = () => {
  const navigate = useNavigate();
  const [quickDest, setQuickDest] = useState('/pacotes');
  const [quickQuery, setQuickQuery] = useState('');
  const ogImage = SITE_CONFIG.DEFAULT_OG_IMAGE;
  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/`;

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>PradoAqui | Rio São Francisco ao Vivo - Pesca em Três Marias/MG</title>
        <meta name="description" content="Sua experiência de pesca no Rio São Francisco começa aqui! Ranchos exclusivos, pacotes personalizados e estrutura completa em Três Marias/MG." />
        <meta property="og:title" content="PradoAqui | Rio São Francisco ao Vivo" />
        <meta property="og:description" content="Sua experiência de pesca no Rio São Francisco começa aqui! Ranchos exclusivos e pacotes personalizados em Três Marias/MG." />
        <meta property="og:image" content={ogImage} />
        <meta property="og:url" content={pageUrl} />
        <meta name="twitter:title" content="PradoAqui | Rio São Francisco ao Vivo" />
        <meta name="twitter:image" content={ogImage} />
        <link rel="canonical" href={pageUrl} />
      </Helmet>
      <Header />
      <HeroSection />

      {/* Anúncios topo */}
      <LazySection fallback={null} rootMargin="50px">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <AnunciosSection posicao="topo" />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      {/* Dados em tempo real */}
      <LazySection fallback={<SectionSkeleton />} rootMargin="80px" id="represa">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={<SectionSkeleton />}>
            <DamInfo />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      <LazySection fallback={<SectionSkeleton />} rootMargin="200px" id="calendario-lunar">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={<SectionSkeleton />}>
            <LunarCalendar />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      <LazySection fallback={<SectionSkeleton />} rootMargin="200px">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={<SectionSkeleton />}>
            <WeatherDashboard />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      <LazySection fallback={null} rootMargin="200px">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <AnunciosSection posicao="meio" />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      {/* Conteúdo principal */}
      <LazySection fallback={<SectionSkeleton />} rootMargin="300px" id="ranchos">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={<SectionSkeleton />}>
            <RanchosSection />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      <LazySection fallback={<SectionSkeleton />} rootMargin="300px" id="pousadas">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={<SectionSkeleton />}>
            <PousadasSection />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      <LazySection fallback={<SectionSkeleton />} rootMargin="300px" id="venda">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={<SectionSkeleton />}>
            <PropriedadesVendaSection />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      <LazySection fallback={<SectionSkeleton />} rootMargin="200px">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={<SectionSkeleton />}>
            <PackagesSection />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      <LazySection fallback={<SectionSkeleton />} rootMargin="200px">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={<SectionSkeleton />}>
            <BlogSection />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      {/* Seções de suporte */}
      <LazySection fallback={null} rootMargin="200px">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <TestimonialsSection />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>



      <LazySection fallback={null} rootMargin="200px">
        <SectionErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <AnunciosSection posicao="rodape" />
          </Suspense>
        </SectionErrorBoundary>
      </LazySection>

      <section className="py-10 bg-gray-50 border-t border-gray-200">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            Busca Rápida no PradoAqui
          </h2>
          <form
            action={quickDest}
            method="get"
            onSubmit={(e) => {
              e.preventDefault();
              const target = quickQuery.trim()
                ? `${quickDest}?q=${encodeURIComponent(quickQuery.trim())}`
                : quickDest;
              navigate(target);
            }}
            toolname="buscar_pradoaqui"
            tooldescription="Pesquisar ranchos, pousadas, pacotes de pesca, nível da represa ou calendário lunar no PradoAqui"
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <input
              type="search"
              name="q"
              aria-label="Termo de busca"
              toolparamdescription="Termo opcional para filtrar ranchos, pousadas, pacotes ou rios"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Ex: Dourado, Paracatu, rancho..."
              className="w-full sm:w-56 h-11 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900"
            />
            <select
              name="recurso"
              aria-label="Escolher seção do PradoAqui"
              toolparamdescription="Secao do PradoAqui para abrir: pacotes, ranchos, pousadas, represa, calendario ou vendas"
              value={quickDest}
              onChange={(e) => setQuickDest(e.target.value)}
              className="w-full sm:w-72 h-11 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900"
            >
              <option value="/pacotes">Pacotes de Pesca Tudo Incluso</option>
              <option value="/ranchos">Ranchos para Aluguel</option>
              <option value="/pousadas">Pousadas Parceiras</option>
              <option value="/nivel-da-represa">Nível da Represa de Três Marias</option>
              <option value="/previsao-do-tempo">Previsão do Tempo em Três Marias</option>
              <option value="/calendario-de-pesca">Calendário Lunar de Pesca</option>
              <option value="/vendas">Imóveis e Ranchos à Venda</option>
            </select>
            <button
              type="submit"
              className="w-full sm:w-auto h-11 px-6 rounded-lg bg-rio-blue hover:bg-rio-blue/90 text-white font-semibold text-sm transition-colors"
            >
              Acessar Agora
            </button>
          </form>
        </div>
      </section>

      <WhatsAppButton />
      <Footer />
    </div>
  );
};

export default Index;
