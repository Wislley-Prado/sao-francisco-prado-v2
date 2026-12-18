import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DamInfo from '@/components/DamInfo';
import { AnunciosSection } from '@/components/AnunciosSection';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Waves,
  TrendingUp,
  Droplets,
  HelpCircle,
  Home,
  Package,
  BedDouble,
  Moon,
  Radio,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { useDamData, DEFAULT_FALLBACK_DAM_DATA } from '@/hooks/useDamData';
import { SITE_CONFIG } from '@/lib/constants';

const WATER_GUIDE = [
  {
    title: 'Afluência Subindo (Água Entrando)',
    badge: 'Ótima para Pesca',
    badgeClass: 'bg-green-600 text-white',
    description:
      'Quando chove nas cabeceiras e entra água nova na represa, o oxigênio sobe e os peixes encostam próximo às margens e estruturas alagadas para se alimentar.',
  },
  {
    title: 'Defluência Alta (Vazão Liberada)',
    badge: 'Atenção à Correnteza',
    badgeClass: 'bg-orange-500 text-white',
    description:
      'Aumenta a correnteza abaixo da barragem no Rio São Francisco, ativando Dourados e peixes de couro em corredeiras, bocas de pedra e poços profundos.',
  },
  {
    title: 'Nível e Vazão Estáveis',
    badge: 'Consistência',
    badgeClass: 'bg-blue-600 text-white',
    description:
      'Água limpa e sem variações bruscas favorece muito a pesca esportiva com iscas artificiais (Tucunaré no pincho) e pescarias embarcadas tranquilas.',
  },
  {
    title: 'Volume Baixo / Seca',
    badge: 'Cardumes Concentrados',
    badgeClass: 'bg-amber-600 text-white',
    description:
      'Com menos área alagada, os cardumes concentram-se nas calhas principais, barrancos e poços, facilitando a leitura de pontos pelos guias locais.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Como está o nível da Represa de Três Marias hoje?',
    answer:
      'Nesta página você acompanha em tempo real a cota atual (em metros), o volume útil (%) e o balanço diário entre afluência e defluência com dados oficiais sincronizados da CEMIG.',
  },
  {
    question: 'O que significa afluência e defluência na represa?',
    answer:
      'Afluência (m³/s) é a quantidade de água que entra no reservatório pelos rios e chuvas. Defluência (m³/s) é a água liberada pelas turbinas e vertedouros para o curso do Rio São Francisco abaixo da usina.',
  },
  {
    question: 'Qual é a melhor condição da represa para pescar em Três Marias?',
    answer:
      'Dias com nível estável ou em leve subida após chuvas leves costumam ser muito produtivos. Já variações fortes de defluência exigem escolha certa de chumbada, pontos abrigados e orientação de piloteiros nativos.',
  },
  {
    question: 'Os dados de nível da represa são atualizados automaticamente?',
    answer:
      'Sim. Nosso sistema consulta os dados oficiais da CEMIG e armazena o histórico diário para exibir a evolução dos últimos dias em gráfico e tabela.',
  },
];

const NivelRepresa = () => {
  const { data: damDataRaw } = useDamData();
  const damData = damDataRaw || DEFAULT_FALLBACK_DAM_DATA;
  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/nivel-da-represa`;

  const currentYear = new Date().getFullYear();
  const levelText = damData.nivel_atual ? `${damData.nivel_atual}m` : '';
  const volumeText = damData.volume_util_percentual
    ? `${parseFloat(damData.volume_util_percentual).toFixed(1)}%`
    : '';

  const pageTitle = levelText
    ? `Nível da Represa de Três Marias Hoje (${volumeText || levelText}) | CEMIG ${currentYear} - PradoAqui`
    : `Nível da Represa de Três Marias Hoje | Dados CEMIG ${currentYear} - PradoAqui`;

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
            content="Acompanhe o nível da Represa de Três Marias hoje em tempo real: cota, volume útil %, afluência, defluência e gráfico histórico oficial da CEMIG para sua pescaria."
          />
          <meta
            property="og:title"
            content="Nível da Represa de Três Marias Hoje | Dados CEMIG - PradoAqui"
          />
          <meta
            property="og:description"
            content="Volume útil, nível em metros, afluência e defluência da Represa de Três Marias atualizados em tempo real."
          />
          <meta property="og:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
          <meta property="og:url" content={pageUrl} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta
            name="twitter:title"
            content="Nível da Represa de Três Marias Hoje | PradoAqui"
          />
          <meta name="twitter:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
          <link rel="canonical" href={pageUrl} />
          <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        </Helmet>

        <Header />

        <main className="flex-1">
          {/* Hero */}
          <section className="bg-gradient-to-r from-cyan-700 via-rio-blue to-blue-800 text-white py-14 md:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <Badge className="bg-white/15 text-white border-white/25 mb-4 px-4 py-1 text-xs md:text-sm">
                Monitoramento CEMIG • Rio São Francisco & Três Marias/MG
              </Badge>
              <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">
                Nível da Represa de Três Marias Hoje
              </h1>
              <p className="text-base md:text-xl text-blue-100 max-w-3xl mx-auto mb-6">
                Consulte o volume útil, cota atual, entrada de água (afluência), vazão liberada
                (defluência) e o histórico dos últimos dias antes de embarcar para sua pescaria.
              </p>

              <div className="flex flex-wrap justify-center gap-3 text-sm">
                {volumeText && (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm font-semibold">
                    <Droplets className="w-4 h-4" />
                    Volume Útil: {volumeText}
                  </span>
                )}
                {levelText && (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm font-semibold">
                    <Waves className="w-4 h-4" />
                    Cota Atual: {levelText}
                  </span>
                )}
                {damData.data_atualizacao && (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-sm">
                    <TrendingUp className="w-4 h-4" />
                    Atualização: {damData.data_atualizacao}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Painel e gráfico completo em tempo real */}
          <DamInfo />

          {/* Guia prático para pescadores */}
          <section className="py-12 bg-white border-y border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                  <Compass className="h-6 w-6 text-rio-blue" />
                  Como o Nível da Represa Afeta a Pescaria
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Entenda como interpretar a afluência, a defluência e o volume útil para planejar melhor seus arremessos.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {WATER_GUIDE.map((item) => (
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
                    Perguntas Frequentes sobre a Represa de Três Marias
                  </h2>
                  <p className="text-sm text-gray-600">
                    Dúvidas comuns sobre cota, volume útil e vazão do Rio São Francisco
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
                Organize sua pescaria no Rio São Francisco
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto mb-8">
                Combine os dados da represa com o calendário lunar e escolha sua hospedagem ou pacote completo em Três Marias e no Rio Paracatu.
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
                  <Link to="/calendario-de-pesca">
                    <Moon className="w-4 h-4 mr-2" />
                    Calendário Lunar de Pesca
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-white">
                  <Link to="/live">
                    <Radio className="w-4 h-4 mr-2" />
                    Câmera ao Vivo do Rio
                  </Link>
                </Button>
              </div>
            </div>
          </section>

          {/* Área Patrocinado no final da página (gerenciada em Admin -> Anúncios -> Posição: Patrocinado - Nível da Represa) */}
          <AnunciosSection posicao="represa" sectionTitle="Patrocinado" />
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
};

export default NivelRepresa;
