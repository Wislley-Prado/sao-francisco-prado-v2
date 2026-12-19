import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WeatherDashboard from '@/components/WeatherDashboard';
import { AnunciosSection } from '@/components/AnunciosSection';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  CloudSun,
  Wind,
  Thermometer,
  HelpCircle,
  Home,
  Package,
  BedDouble,
  Moon,
  Waves,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { useWeatherData } from '@/hooks/useWeatherData';
import { SITE_CONFIG } from '@/lib/constants';

const WEATHER_GUIDE = [
  {
    title: 'Pressão Atmosférica Estável (1013–1020 hPa)',
    badge: 'Ótima para Pesca',
    badgeClass: 'bg-green-600 text-white',
    description:
      'Pressão estável ou em leve queda mantém os peixes ativos na coluna d’água, favorecendo capturas de Tucunaré no pincho e Dourado na rodada.',
  },
  {
    title: 'Vento Calmo a Moderado (até 15 km/h)',
    badge: 'Navegação Tranquila',
    badgeClass: 'bg-blue-600 text-white',
    description:
      'Água pouco mexida facilita o controle do barco pelo piloteiro, arremessos precisos nas estruturas e segurança nos trechos abertos da represa.',
  },
  {
    title: 'Tempo Nublado ou Chuva Leve',
    badge: 'Peixe na Superfície',
    badgeClass: 'bg-emerald-600 text-white',
    description:
      'Menor incidência solar direta deixa os predadores mais confiantes para caçar nas margens, galhadas e bocas de grota mesmo fora do amanhecer.',
  },
  {
    title: 'Frentes Frias e Vento Forte (+25 km/h)',
    badge: 'Atenção no Rio',
    badgeClass: 'bg-amber-600 text-white',
    description:
      'Mudanças bruscas de temperatura e ventania exigem atenção redobrada em áreas abertas da represa e escolha de pontos abrigados ou pesca mais profunda.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Como está a previsão do tempo em Três Marias e no Rio São Francisco hoje?',
    answer:
      'Nesta página você confere em tempo real a temperatura atual, sensação térmica, velocidade do vento, umidade, pressão atmosférica, previsão hora a hora e tendência para os próximos 7 dias na região de Três Marias/MG.',
  },
  {
    question: 'Qual é o melhor clima para pescar no Rio São Francisco e na Represa de Três Marias?',
    answer:
      'Dias com temperatura entre 20°C e 28°C, vento fraco (abaixo de 15 km/h), céu parcialmente nublado e pressão atmosférica estável costumam gerar as melhores janelas de atividade para Tucunaré, Dourado e Surubim.',
  },
  {
    question: 'A previsão desta página ajuda quem vai pescar no Rio Paracatu também?',
    answer:
      'Sim. A consulta climática considera a bacia do Alto São Francisco em Três Marias/MG e serve como referência prática de tendência de chuvas, vento e pressão atmosférica para programar pescarias na região.',
  },
  {
    question: 'Como combinar a previsão do tempo com outros dados antes de viajar?',
    answer:
      'Para acertar a melhor data de pescaria, avalie em conjunto a previsão de ventos e chuvas aqui da página, o Nível da Represa de Três Marias (CEMIG) e o Calendário Lunar de Pesca.',
  },
];

const PrevisaoTempo = () => {
  const { data: weatherData } = useWeatherData();
  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/previsao-do-tempo`;

  const currentYear = new Date().getFullYear();
  const currentTemp = weatherData?.current?.temperature
    ? `${Math.round(weatherData.current.temperature)}°C`
    : '';
  const currentWind = weatherData?.current?.wind_speed
    ? `${Math.round(weatherData.current.wind_speed)} km/h`
    : '';
  const currentDesc = weatherData?.current?.weather_description || '';

  const pageTitle = currentTemp
    ? `Previsão do Tempo em Três Marias Hoje (${currentTemp}) | Pesca Rio São Francisco ${currentYear} - PradoAqui`
    : `Previsão do Tempo em Três Marias Hoje | Pesca Rio São Francisco ${currentYear} - PradoAqui`;

  const faqSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    }),
    []
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Helmet>
          <title>{pageTitle}</title>
          <meta
            name="description"
            content="Previsão do tempo em Três Marias/MG e Rio São Francisco para pesca: temperatura hoje, vento, chuva, pressão atmosférica, índice para pesca e previsão de 7 dias."
          />
          <meta
            property="og:title"
            content="Previsão do Tempo em Três Marias Hoje | Pesca - PradoAqui"
          />
          <meta
            property="og:description"
            content="Consulte vento, temperatura, pressão atmosférica, previsão de 7 dias e condições ideais para pesca em Três Marias/MG."
          />
          <meta property="og:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
          <meta property="og:url" content={pageUrl} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta
            name="twitter:title"
            content="Previsão do Tempo em Três Marias Hoje | PradoAqui"
          />
          <meta name="twitter:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
          <link rel="canonical" href={pageUrl} />
          <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        </Helmet>

        <Header />

        <main className="flex-1">
          {/* Hero */}
          <section className="bg-gradient-to-r from-sky-700 via-rio-blue to-emerald-600 text-white py-14 md:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <Badge className="bg-white/15 text-white border-white/25 mb-4 px-4 py-1 text-xs md:text-sm">
                Boletim Climático • Três Marias/MG & Rio São Francisco
              </Badge>
              <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">
                Previsão do Tempo em Três Marias para Pesca
              </h1>
              <p className="text-base md:text-xl text-blue-100 max-w-3xl mx-auto mb-6">
                Acompanhe temperatura, vento, pressão atmosférica, chance de chuva e o índice de
                condições para pesca nos próximos 7 dias antes de cair na água.
              </p>

              <div className="flex flex-wrap justify-center gap-3 text-sm">
                {currentTemp && (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm font-semibold">
                    <Thermometer className="w-4 h-4" />
                    Agora: {currentTemp}
                  </span>
                )}
                {currentWind && (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm font-semibold">
                    <Wind className="w-4 h-4" />
                    Vento: {currentWind}
                  </span>
                )}
                {currentDesc && (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm capitalize">
                    <CloudSun className="w-4 h-4" />
                    {currentDesc}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Painel completo do tempo */}
          <WeatherDashboard />

          {/* Guia prático para pescadores */}
          <section className="py-12 bg-white border-y border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                  <Compass className="h-6 w-6 text-rio-blue" />
                  Como o Clima Afeta a Pescaria em Três Marias
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Veja como interpretar vento, pressão atmosférica e nebulosidade no Rio São Francisco.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {WEATHER_GUIDE.map((item) => (
                  <Card key={item.title} className="bg-gray-50/70 border border-gray-200 shadow-sm">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <CardTitle className="text-lg">{item.title}</CardTitle>
                        <Badge className={item.badgeClass}>{item.badge}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="text-sm text-gray-600 leading-relaxed">
                      {item.description}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-12 bg-gray-50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2.5 rounded-xl bg-rio-blue/10 text-rio-blue">
                  <HelpCircle className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                    Perguntas Frequentes sobre o Tempo em Três Marias
                  </h2>
                  <p className="text-sm text-gray-600">
                    Dúvidas práticas sobre vento, chuva e condições para pescar no São Francisco
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {FAQ_ITEMS.map((faq) => (
                  <Card key={faq.question} className="border border-gray-200 bg-white">
                    <CardContent className="p-5 space-y-1.5">
                      <h3 className="font-bold text-gray-900">{faq.question}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* Links internos úteis */}
          <section className="py-12 bg-gradient-to-br from-blue-50 to-emerald-50 border-t border-blue-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                Planeje sua viagem de pesca no Rio São Francisco
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto mb-8">
                Confira o nível da represa, as fases da lua e garanta sua hospedagem ou pacote tudo incluso em Três Marias e Rio Paracatu.
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild size="lg" className="bg-rio-blue hover:bg-rio-blue/90 text-white">
                  <Link to="/pacotes">
                    <Package className="w-4 h-4 mr-2" />
                    Ver Pacotes de Pesca Tudo Incluso
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-white">
                  <Link to="/ranchos">
                    <Home className="w-4 h-4 mr-2" />
                    Explorar Ranchos para Aluguel
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-white">
                  <Link to="/pousadas">
                    <BedDouble className="w-4 h-4 mr-2" />
                    Ver Pousadas Parceiras
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-white">
                  <Link to="/nivel-da-represa">
                    <Waves className="w-4 h-4 mr-2" />
                    Nível da Represa Hoje
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-white">
                  <Link to="/calendario-de-pesca">
                    <Moon className="w-4 h-4 mr-2" />
                    Calendário Lunar de Pesca
                  </Link>
                </Button>
              </div>
            </div>
          </section>

          {/* Área Patrocinado no final da página (gerenciada em Admin -> Anúncios -> Posição: Patrocinado - Previsão do Tempo) */}
          <AnunciosSection posicao="tempo" sectionTitle="Patrocinado" />
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
};

export default PrevisaoTempo;
