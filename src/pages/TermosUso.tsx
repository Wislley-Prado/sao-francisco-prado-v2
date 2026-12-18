import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants';

const TermosUso = () => {
  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/termos-de-uso`;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Termos de Uso | PradoAqui</title>
        <meta
          name="description"
          content="Termos e condições gerais de uso da plataforma PradoAqui para consulta e reservas de ranchos, pousadas e pacotes de pesca."
        />
        <meta property="og:url" content={pageUrl} />
        <link rel="canonical" href={pageUrl} />
      </Helmet>

      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-rio-blue/10 text-rio-blue">
            <FileText className="h-8 w-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            Termos de Uso
          </h1>
          <p className="text-muted-foreground">
            Condições gerais de navegação, reservas e utilização dos serviços do PradoAqui.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>1. Finalidade da Plataforma</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground leading-relaxed">
            O portal PradoAqui divulga informações turísticas, dados hidrológicos públicos da
            Represa de Três Marias, calendário lunar de pesca, além de ranchos, pousadas, pacotes de
            pescaria e imóveis disponíveis na região do Rio São Francisco e Rio Paracatu.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Reservas, Disponibilidade e Pagamentos</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground leading-relaxed">
            A confirmação de datas, valores finais, regras de remarcação e condições específicas de
            cada rancho, pousada ou pacote é formalizada diretamente com a equipe oficial do
            PradoAqui pelos canais de atendimento informados no site.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>3. Legislação Ambiental e Segurança</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground leading-relaxed">
            Todos os visitantes devem respeitar a legislação ambiental vigente em Minas Gerais,
            portar licença de pesca amadora embarcada quando aplicável e seguir as orientações de
            segurança náutica dos piloteiros e responsáveis locais.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-rio-blue" />
              4. Privacidade e Contato
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground leading-relaxed space-y-2">
            <p>
              O tratamento de dados pessoais segue nossa{' '}
              <Link to="/politica-privacidade" className="text-rio-blue underline">
                Política de Privacidade
              </Link>
              .
            </p>
            <p>
              Em caso de dúvidas, acesse a página de{' '}
              <Link to="/contato" className="text-rio-blue underline">
                Contato
              </Link>{' '}
              ou escreva para{' '}
              <a
                href={`mailto:${SITE_CONFIG.DEFAULT_EMAIL}`}
                className="text-rio-blue underline"
              >
                {SITE_CONFIG.DEFAULT_EMAIL}
              </a>
              .
            </p>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default TermosUso;
