import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LunarCalendar from '@/components/LunarCalendar';
import { AnunciosSection } from '@/components/AnunciosSection';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Moon,
  CalendarDays,
  Fish,
  HelpCircle,
  Home,
  Package,
  BedDouble,
  ArrowRight,
} from 'lucide-react';
import { LUNAR_EPHEMERIS, PHASE_NAMES, PhaseType } from '@/lib/lunarEphemeris';
import { SITE_CONFIG } from '@/lib/constants';

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const YEARS = [2025, 2026, 2027, 2028];

const PHASE_GUIDE: Record<
  PhaseType,
  {
    quality: string;
    badgeClass: string;
    summary: string;
    speciesTip: string;
  }
> = {
  new_moon: {
    quality: 'Excelente',
    badgeClass: 'bg-green-600 text-white',
    summary:
      'Noites mais escuras reduzem a desconfiança dos predadores e concentram a alimentação no amanhecer e entardecer.',
    speciesTip: 'Ótima para Tucunaré no pincho, Dourado na rodada e grandes Surubins.',
  },
  first_quarter: {
    quality: 'Boa',
    badgeClass: 'bg-blue-500 text-white',
    summary:
      'Aumento gradual de luminosidade mantém os peixes ativos em estruturas de margem, galhadas e bocas de grota.',
    speciesTip: 'Boa resposta para Tucunaré, Matrinxã e Curimba com ceva.',
  },
  full_moon: {
    quality: 'Fraca / Noturna',
    badgeClass: 'bg-orange-500 text-white',
    summary:
      'Com a noite muito clara, os peixes costumam caçar durante a madrugada e ficam mais manhosos ao longo do dia.',
    speciesTip: 'Foque nas primeiras horas da manhã, pôr do sol e pesca noturna de espera.',
  },
  last_quarter: {
    quality: 'Boa / Excelente',
    badgeClass: 'bg-emerald-600 text-white',
    summary:
      'Transição para noites mais escuras estimula os predadores a buscar alimento antes da virada da Lua Nova.',
    speciesTip: 'Excelente para Dourado, Pintado/Surubim e pescarias embarcadas no Rio Paracatu.',
  },
};

const FAQ_ITEMS = [
  {
    question: 'Qual é a melhor fase da lua para pescar no Rio São Francisco?',
    answer:
      'De forma geral, a Lua Nova e a Lua Minguante (especialmente na transição para a Nova) oferecem as melhores janelas diurnas para espécies esportivas como Tucunaré e Dourado, pois noites mais escuras concentram o apetite dos peixes nas trocas de luz do dia.',
  },
  {
    question: 'Dá para pescar bem na Lua Cheia?',
    answer:
      'Sim. Na Lua Cheia os peixes enxergam melhor à noite e costumam se alimentar durante a madrugada. Por isso, vale concentrar o esforço entre 05:30 e 07:30, no final da tarde ou na pesca de espera noturna.',
  },
  {
    question: 'Quais são os melhores horários do dia para pescar?',
    answer:
      'Os picos clássicos acontecem no nascer do sol (05:30 às 07:30) e no entardecer (17:00 às 19:00), quando a temperatura da água e a luminosidade estimulam a caça de predadores.',
  },
  {
    question: 'Além da lua, o que mais influencia a pescaria em Três Marias e Rio Paracatu?',
    answer:
      'O nível e a variação da Represa de Três Marias, a transparência da água, a pressão atmosférica estável e o vento. Você pode acompanhar esses indicadores em tempo real na página inicial e na transmissão ao vivo do PradoAqui.',
  },
];

const CalendarioPesca = () => {
  const now = new Date();
  const initialYear = YEARS.includes(now.getFullYear()) ? now.getFullYear() : 2026;
  const [selectedYear, setSelectedYear] = useState<number>(initialYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());

  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/calendario-de-pesca`;

  const monthPhases = useMemo(() => {
    return LUNAR_EPHEMERIS.filter((entry) => {
      const d = new Date(entry.date);
      return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
    }).map((entry) => {
      const d = new Date(entry.date);
      const guide = PHASE_GUIDE[entry.phase];
      return {
        ...entry,
        phaseName: PHASE_NAMES[entry.phase],
        dateFormatted: d.toLocaleDateString('pt-BR', {
          weekday: 'short',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }),
        timeFormatted: d.toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        ...guide,
      };
    });
  }, [selectedYear, selectedMonth]);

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
          <title>
            Calendário Lunar de Pesca {selectedYear} | Melhores Dias e Horários - PradoAqui
          </title>
          <meta
            name="description"
            content="Confira o Calendário Lunar de Pesca atualizado para o Rio São Francisco, Rio Paracatu e Três Marias/MG. Veja a lua de hoje, melhores horários e fases do mês."
          />
          <meta
            property="og:title"
            content="Calendário Lunar de Pesca | Melhores Luas e Horários - PradoAqui"
          />
          <meta
            property="og:description"
            content="Lua de hoje, próximas fases lunares, melhores horários para pescar e guia prático para o Rio São Francisco."
          />
          <meta property="og:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
          <meta property="og:url" content={pageUrl} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta
            name="twitter:title"
            content="Calendário Lunar de Pesca | PradoAqui"
          />
          <meta name="twitter:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
          <link rel="canonical" href={pageUrl} />
          <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        </Helmet>

        <Header />

        <main className="flex-1">
          {/* Hero */}
          <section className="bg-gradient-to-r from-rio-blue via-blue-700 to-indigo-800 text-white py-14 md:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <Badge className="bg-white/15 text-white border-white/25 mb-4 px-4 py-1 text-xs md:text-sm">
                Efemérides Lunares 2025 – 2028 • Rio São Francisco & Três Marias
              </Badge>
              <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">
                Calendário Lunar de Pesca
              </h1>
              <p className="text-base md:text-xl text-blue-100 max-w-3xl mx-auto">
                Descubra a fase da lua de hoje, os melhores horários do dia e planeje sua pescaria
                no Rio São Francisco e Rio Paracatu nos dias mais produtivos do mês.
              </p>
            </div>
          </section>

          {/* Lua de hoje + Próximas fases + Horários */}
          <LunarCalendar />

          {/* Visão Mensal (2025-2028) */}
          <section className="py-12 bg-white border-y border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                    <CalendarDays className="h-6 w-6 text-rio-blue" />
                    Fases da Lua por Mês
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Consulte as mudanças lunares de qualquer mês entre 2025 e 2028 para agendar sua viagem.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Select
                    value={String(selectedMonth)}
                    onValueChange={(v) => setSelectedMonth(Number(v))}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MONTH_NAMES.map((name, idx) => (
                        <SelectItem key={name} value={String(idx)}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={String(selectedYear)}
                    onValueChange={(v) => setSelectedYear(Number(v))}
                  >
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {YEARS.map((yr) => (
                        <SelectItem key={yr} value={String(yr)}>
                          {yr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {monthPhases.map((item) => (
                  <Card key={item.date} className="border border-gray-200 shadow-sm">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Moon className="h-4 w-4 text-rio-blue" />
                          Lua {item.phaseName}
                        </CardTitle>
                        <Badge className={item.badgeClass}>{item.quality}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm text-gray-600">
                      <p className="font-semibold text-gray-900 capitalize">
                        {item.dateFormatted} • {item.timeFormatted}
                      </p>
                      <p className="text-xs leading-relaxed">{item.speciesTip}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* Guia Prático por Fase da Lua */}
          <section className="py-12 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                  <Fish className="h-6 w-6 text-rio-blue" />
                  Como a Lua Influencia a Pesca no Rio São Francisco
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Entenda o comportamento dos peixes em cada fase para escolher iscas e horários.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {(['new_moon', 'first_quarter', 'full_moon', 'last_quarter'] as PhaseType[]).map(
                  (phaseKey) => {
                    const info = PHASE_GUIDE[phaseKey];
                    return (
                      <Card key={phaseKey} className="bg-white shadow-sm border border-gray-100">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-xl">
                              Lua {PHASE_NAMES[phaseKey]}
                            </CardTitle>
                            <Badge className={info.badgeClass}>{info.quality}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm text-gray-600">
                          <p>{info.summary}</p>
                          <p className="font-medium text-gray-800">{info.speciesTip}</p>
                        </CardContent>
                      </Card>
                    );
                  }
                )}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-12 bg-white border-t border-gray-100">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2.5 rounded-xl bg-rio-blue/10 text-rio-blue">
                  <HelpCircle className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                    Dúvidas Frequentes sobre o Calendário de Pesca
                  </h2>
                  <p className="text-sm text-gray-600">
                    Perguntas comuns de quem planeja pescar em Três Marias e no Rio Paracatu
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {FAQ_ITEMS.map((faq) => (
                  <Card key={faq.question} className="border border-gray-200">
                    <CardContent className="p-5 space-y-1.5">
                      <h3 className="font-bold text-gray-900">{faq.question}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* Links internos para planejamento da viagem */}
          <section className="py-12 bg-gradient-to-br from-blue-50 to-indigo-50 border-t border-blue-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                Já escolheu a melhor lua? Garanta sua estadia
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto mb-8">
                Reserve seu rancho exclusivo, pousada ou pacote tudo incluso com guias locais no Rio São Francisco e Rio Paracatu.
              </p>

              <div className="flex flex-wrap justify-center gap-4">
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
              </div>
            </div>
          </section>

          {/* Área Patrocinado no final da página (gerenciada em Admin -> Anúncios -> Posição: Patrocinado - Calendário de Pesca) */}
          <AnunciosSection posicao="calendario" sectionTitle="Patrocinado" />
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
};

export default CalendarioPesca;
