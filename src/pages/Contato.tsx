import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Phone, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useOptimizedData';
import { SITE_CONFIG } from '@/lib/constants';
import { toast } from 'sonner';

const Contato = () => {
  const { data: settings } = useSiteSettings();
  const [nome, setNome] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [mensagem, setMensagem] = useState('');

  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/contato`;
  const phoneDisplay = settings?.telefone_contato || '(38) 98832-0108';
  const phoneHref = `tel:${phoneDisplay.replace(/[^\d+]/g, '') || SITE_CONFIG.DEFAULT_PHONE_E164}`;
  const emailDisplay = settings?.email_contato || SITE_CONFIG.DEFAULT_EMAIL;
  const whatsappNumber = (settings?.whatsapp_numero || '5538988320108').replace(/\D/g, '');

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${pageUrl}#contact`,
    url: pageUrl,
    name: 'Contato | PradoAqui - Rio São Francisco',
    mainEntity: {
      '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
    },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !mensagem.trim()) {
      toast.error('Preencha seu nome e sua mensagem.');
      return;
    }

    const texto = `Olá PradoAqui! Meu nome é ${nome}${emailInput ? ` (${emailInput})` : ''}. ${mensagem}`;
    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(texto)}`,
      '_blank',
      'noopener,noreferrer'
    );
    toast.success('Abrindo WhatsApp oficial do PradoAqui...');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Contato e Reservas | PradoAqui - Três Marias/MG</title>
        <meta
          name="description"
          content="Entre em contato com a equipe PradoAqui por telefone, e-mail ou WhatsApp para reservar ranchos, pousadas e pacotes de pesca no Rio São Francisco."
        />
        <meta property="og:title" content="Contato e Reservas | PradoAqui" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(contactSchema)}</script>
      </Helmet>

      <Header />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="text-center space-y-3">
          <h1 className="text-3xl md:text-5xl font-bold text-foreground">
            Contato PradoAqui
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Fale diretamente com nossa equipe para tirar dúvidas, consultar datas ou solicitar um pacote personalizado no Rio São Francisco e Rio Paracatu.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Canais Oficiais</CardTitle>
              <CardDescription>
                Atendimento direto em Três Marias/MG e região do Rio São Francisco
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-rio-blue mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Telefone / WhatsApp</p>
                  <a
                    href={phoneHref}
                    className="text-rio-blue hover:underline font-semibold"
                  >
                    {phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-rio-blue mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">E-mail</p>
                  <a
                    href={`mailto:${emailDisplay}`}
                    className="text-rio-blue hover:underline font-semibold"
                  >
                    {emailDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-rio-blue mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Localização</p>
                  <p className="text-sm text-muted-foreground">
                    Três Marias &amp; Rio São Francisco, Minas Gerais, Brasil
                  </p>
                </div>
              </div>

              <Button asChild className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Chamar direto no WhatsApp
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Enviar Mensagem</CardTitle>
              <CardDescription>
                Preencha os dados para iniciar o atendimento imediato
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit}
                className="space-y-4"
                toolname="enviar_contato_pradoaqui"
                tooldescription="Envia uma mensagem ou pedido de orçamento de pesca e hospedagem para a equipe PradoAqui"
              >
                <div className="space-y-2">
                  <Label htmlFor="contato-nome">Seu Nome *</Label>
                  <Input
                    id="contato-nome"
                    name="nome"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: João Silva"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contato-email">Seu E-mail</Label>
                  <Input
                    id="contato-email"
                    name="email"
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="voce@exemplo.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contato-mensagem">Mensagem *</Label>
                  <Textarea
                    id="contato-mensagem"
                    name="mensagem"
                    required
                    rows={4}
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    placeholder="Informe datas desejadas, quantidade de pescadores ou dúvidas..."
                  />
                </div>

                <Button type="submit" className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Enviar Solicitação
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Contato;
