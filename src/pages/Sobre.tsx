import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Fish, ShieldCheck, MapPin, Users, Compass, ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants';

const Sobre = () => {
  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/sobre`;

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${pageUrl}#about`,
    url: pageUrl,
    name: 'Sobre o PradoAqui | Turismo e Pesca Esportiva no Rio São Francisco',
    mainEntity: {
      '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Sobre o PradoAqui | Turismo de Pesca no Rio São Francisco</title>
        <meta
          name="description"
          content="Conheça o PradoAqui: plataforma especializada em ranchos exclusivos, pousadas e pacotes de pesca tudo incluso no Rio São Francisco e Rio Paracatu em Três Marias/MG."
        />
        <meta property="og:title" content="Sobre o PradoAqui | Rio São Francisco" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(aboutSchema)}</script>
      </Helmet>

      <Header />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-rio-blue/10 text-rio-blue">
            <Fish className="h-8 w-8" />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground">
            Sobre o PradoAqui
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Conectamos pescadores e famílias às melhores hospedagens, pacotes tudo incluso e
            informações em tempo real do Rio São Francisco e Rio Paracatu em Três Marias/MG.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-rio-blue" />
                Nossa Missão
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground leading-relaxed space-y-3">
              <p>
                Oferecer reservas transparentes e diretas com atendimento especializado para quem
                busca pescaria esportiva ou descanso às margens do Velho Chico e da Represa de Três Marias.
              </p>
              <p>
                Selecionamos ranchos e pousadas com estrutura completa, além de expedições com guias
                nativos, barcos revisados e alimentação regional.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Compass className="h-5 w-5 text-rio-blue" />
                Dados e Tecnologia para o Pescador
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground leading-relaxed space-y-3">
              <p>
                Além de hospedagem e pacotes, disponibilizamos monitoramento do{' '}
                <Link to="/nivel-da-represa" className="text-rio-blue underline">
                  Nível da Represa de Três Marias
                </Link>
                ,{' '}
                <Link to="/calendario-de-pesca" className="text-rio-blue underline">
                  Calendário Lunar de Pesca
                </Link>{' '}
                e{' '}
                <Link to="/live" className="text-rio-blue underline">
                  Transmissão ao Vivo do Rio São Francisco
                </Link>
                .
              </p>
              <p>
                Incentivamos a pesca esportiva consciente e o Pesque e Solte de matrizes na bacia do
                Rio São Francisco.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-muted/40">
          <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <ShieldCheck className="h-5 w-5 text-green-600" />
                Atendimento Oficial PradoAqui
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-rio-blue" />
                Três Marias &amp; Região do Rio São Francisco, Minas Gerais, Brasil
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link to="/contato">Falar com a Equipe</Link>
              </Button>
              <Button asChild>
                <Link to="/pacotes">
                  Ver Pacotes de Pesca
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default Sobre;
