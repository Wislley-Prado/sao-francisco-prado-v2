import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, Users, Star, Sparkles, CheckCircle, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AnunciosSection } from '@/components/AnunciosSection';
import { supabase } from '@/integrations/supabase/client';
import { useTranslation } from 'react-i18next';
import { PackageCardImage } from '@/components/packages/PackageCardImage';
import { stripHtml } from '@/utils/textUtils';
import { SITE_CONFIG } from '@/lib/constants';

import { usePacotes, PacoteWithImages } from '@/hooks/useOptimizedData';

const PackagesIndexDynamic = () => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { data: pacotes = [], isLoading: loading } = usePacotes(true);
  const [heroImage, setHeroImage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await supabase
          .from('site_settings_public')
          .select('reserva_button_text')
          .eq('id', '00000000-0000-0000-0000-000000000001')
          .single();
        
        if (data && data.reserva_button_text) {
          const split = data.reserva_button_text.split('|');
          if (split[0]) {
            setHeroImage(split[0]);
            return;
          }
        }
        setHeroImage('https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=2000');
      } catch (err) {
        setHeroImage('https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=2000');
      }
    };
    fetchSettings();
  }, []);

  const getMainImage = (pacote: PacoteWithImages) => {
    const mainImg = pacote.imagens?.find(img => img.principal);
    return mainImg?.url || pacote.imagens?.[0]?.url || '/placeholder.svg';
  };

  const getTipoIcon = (tipo: string) => {
    return Package;
  };

  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/pacotes`;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Pacotes de Pesca Personalizados | PradoAqui - Rio São Francisco</title>
        <meta name="description" content="Escolha o pacote de pesca ideal no Rio São Francisco e Rio Paracatu. Hospedagem em rancho exclusivo, barco, guia e alimentação inclusos." />
        <meta property="og:title" content="Pacotes de Pesca Personalizados | PradoAqui" />
        <meta property="og:description" content="Pacotes completos de pesca esportiva em Três Marias/MG e Rio Paracatu." />
        <meta property="og:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
        <meta property="og:url" content={pageUrl} />
        <meta name="twitter:title" content="Pacotes de Pesca Personalizados | PradoAqui" />
        <meta name="twitter:image" content={SITE_CONFIG.DEFAULT_OG_IMAGE} />
        <link rel="canonical" href={pageUrl} />
      </Helmet>
      <Header />

      {/* Hero Section */}
      <section 
        className="relative py-28 md:py-36 bg-cover bg-center text-white" 
        style={{ backgroundImage: `url('${heroImage}')` }}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent bottom-[-1px]"></div>
        
        <div className="relative container mx-auto px-4 text-center">
          <Badge className="bg-primary/20 text-primary-foreground border-primary/30 mb-6 px-4 py-1.5 backdrop-blur-md">
            {t('labels.experiencesBadge')}
          </Badge>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tight drop-shadow-lg">
            {t('labels.packagesTitle')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-primary">{t('labels.packagesTitleHighlight')}</span>
          </h1>
          <p className="text-lg md:text-2xl max-w-3xl mx-auto text-white/90 drop-shadow flex flex-col sm:flex-row items-center justify-center gap-2">
            {t('labels.packagesSubtitle')}
          </p>
        </div>
      </section>

      {/* Pacotes Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <Card key={i}>
                  <Skeleton className="h-64 w-full rounded-t-lg" />
                  <CardContent className="p-6 space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : pacotes.length === 0 ? (
            <div className="text-center py-16">
              <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-2xl font-semibold mb-2">{t('labels.noPackages')}</h3>
              <p className="text-muted-foreground">
                {t('labels.noPackagesSub')}
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {pacotes.map((pacote) => {
                const Icon = getTipoIcon(pacote.tipo);
                const nome = (isEn && pacote.nome_en) ? pacote.nome_en : pacote.nome;
                const descricao = stripHtml((isEn && pacote.descricao_en) ? pacote.descricao_en : pacote.descricao);

                return (
                  <Card key={pacote.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group">
                    {/* Imagem completa sem cortes e sem tags por cima */}
                    <PackageCardImage src={getMainImage(pacote)} alt={nome} width={800} />

                    <CardContent className="p-6 space-y-4">
                      {/* Título, Badges e Rating */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Icon className="h-5 w-5 text-primary" />
                            <Badge variant="outline" className="capitalize">{pacote.tipo}</Badge>
                            {pacote.popular && (
                              <Badge className="gap-1">
                                <Sparkles className="h-3 w-3" />
                                {t('labels.popular')}
                              </Badge>
                            )}
                            {pacote.destaque && (
                              <Badge variant="secondary">{t('labels.featured')}</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-sm font-medium text-foreground">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span>{pacote.rating.toFixed(1)}</span>
                          </div>
                        </div>
                        <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                          <Link to={`/pacote/${pacote.slug}`} className="hover:underline">
                            {nome}
                          </Link>
                        </h3>
                      </div>

                      {/* Descrição */}
                      <p className="text-muted-foreground line-clamp-2">
                        {descricao}
                      </p>

                      {/* Info */}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {pacote.duracao}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {t('labels.peopleCount', { count: pacote.pessoas })}
                        </div>
                      </div>

                      {/* Features Highlight */}
                      {pacote.inclusos.length > 0 && (
                        <div className="space-y-2">
                          {pacote.inclusos.slice(0, 3).map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                              <span className="text-muted-foreground">{item}</span>
                            </div>
                          ))}
                          {pacote.inclusos.length > 3 && (
                            <p className="text-xs text-muted-foreground">
                              {t('labels.itemsIncludedCount', { count: pacote.inclusos.length - 3 })}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Preço e CTA */}
                      <div className="pt-4 border-t space-y-3">
                        <div>
                          <p className="text-sm text-muted-foreground">{t('labels.fromPrice')}</p>
                          <p className="text-3xl font-bold text-foreground">
                            R$ {pacote.preco.toFixed(2)}
                          </p>
                          <p className="text-xs text-muted-foreground">{t('labels.perPerson')}</p>
                        </div>

                        <Button asChild className="w-full" size="lg">
                          <Link to={`/pacote/${pacote.slug}`} aria-label={`Ver detalhes do pacote ${nome}`}>
                            {t('buttons.seeDetails')}
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">{t('labels.customPackageTitle')}</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t('labels.customPackageSub')}
          </p>
          <Button size="lg" asChild>
            <Link to="/#contato">
              {t('labels.requestCustomPackage')}
            </Link>
          </Button>
        </div>
      </section>

      <AnunciosSection posicao="pacotes" sectionTitle="Patrocinado" />

      <Footer />
    </div>
  );
};

export default PackagesIndexDynamic;
