import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BadgeCheck,
  Fish,
  Droplets,
  Compass,
  BookOpen,
  ArrowLeft,
  MessageCircle,
  ExternalLink,
  Home,
  Package,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BlogCard from '@/components/BlogCard';
import { AnunciosSection } from '@/components/AnunciosSection';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useSiteSettings } from '@/hooks/useOptimizedData';
import { getAuthorProfile } from '@/lib/authorProfile';
import { getOptimizedUrl } from '@/lib/imageUtils';
import { SITE_CONFIG } from '@/lib/constants';
import { useTranslation } from 'react-i18next';

const SPECIALTIES = [
  {
    icon: Fish,
    title: 'Pesca Esportiva no Velho Chico',
    description:
      'Técnicas práticas, épocas ideais, iscas e pontos produtivos para Dourado, Tucunaré, Piapara, Curimba, Traíra e Surubim em Três Marias e no Rio Paracatu.',
  },
  {
    icon: Droplets,
    title: 'Monitoramento da Represa e Clima',
    description:
      'Acompanhamento constante do volume útil da Represa de Três Marias (CEMIG), vazão, previsão do tempo e fases da lua para planejar pescarias com precisão.',
  },
  {
    icon: Home,
    title: 'Ranchos, Pousadas e Expedições',
    description:
      'Curadoria real de hospedagens pé na água e pacotes tudo incluso com barcos revisados, guias nativos e estrutura completa na região de Três Marias/MG.',
  },
  {
    icon: Compass,
    title: 'Legislação, Piracema e Pesque e Solte',
    description:
      'Guias atualizados sobre Carteira de Pesca Amadora no Gov.br, calendário da Piracema em Minas Gerais e preservação das matrizes do Rio São Francisco.',
  },
];

const AutorPradoAqui = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { data: siteSettings } = useSiteSettings();
  const author = useMemo(() => getAuthorProfile(siteSettings), [siteSettings]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['author-posts-pradoaqui'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('id, titulo, titulo_en, slug, resumo, resumo_en, imagem_destaque, categoria, categoria_en, data_publicacao, created_at')
        .eq('publicado', true)
        .order('data_publicacao', { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      const cat = isEn && p.categoria_en ? p.categoria_en : p.categoria;
      if (cat) set.add(cat);
    });
    return Array.from(set).sort();
  }, [posts, isEn]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'all') return posts;
    return posts.filter((p) => {
      const cat = isEn && p.categoria_en ? p.categoria_en : p.categoria;
      return cat === selectedCategory;
    });
  }, [posts, selectedCategory, isEn]);

  const pageTitle = `${author.name} | Autor e Guia de Pesca no Rio São Francisco — PradoAqui`;
  const pageDescription = `Conheça ${author.name}, autor dos artigos do PradoAqui. Dicas de pesca esportiva no Rio São Francisco, Represa de Três Marias, ranchos, pousadas e pacotes em MG.`;

  const optimizedAvatar = author.avatarUrl.startsWith('http')
    ? getOptimizedUrl(author.avatarUrl, 240, 85)
    : author.avatarUrl;

  const fullAvatarUrl = author.avatarUrl.startsWith('http')
    ? author.avatarUrl
    : `${SITE_CONFIG.PRODUCTION_DOMAIN}${author.avatarUrl}`;

  const profileSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: author.profileCanonicalUrl,
      name: pageTitle,
      description: pageDescription,
      inLanguage: 'pt-BR',
      mainEntity: {
        '@type': 'Person',
        '@id': `${author.profileCanonicalUrl}#person`,
        name: author.name,
        alternateName: ['Prado Aqui', 'Wislley Prado'],
        jobTitle: author.role,
        description: author.shortBio,
        image: fullAvatarUrl,
        url: author.profileCanonicalUrl,
        sameAs: author.sameAs,
        homeLocation: {
          '@type': 'Place',
          name: 'Três Marias, Minas Gerais, Brasil',
        },
        knowsAbout: [
          'Pesca Esportiva no Rio São Francisco',
          'Represa de Três Marias',
          'Pesca de Dourado',
          'Pesca de Tucunaré',
          'Pesca no Rio Paracatu',
          'Ranchos para Aluguel em Três Marias',
          'Pousadas e Pacotes de Pesca em Minas Gerais',
        ],
        worksFor: {
          '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
        },
      },
    }),
    [author, fullAvatarUrl, pageTitle, pageDescription]
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-background">
        <Helmet>
          <title>{pageTitle}</title>
          <meta name="description" content={pageDescription} />
          <meta property="og:title" content={pageTitle} />
          <meta property="og:description" content={pageDescription} />
          <meta property="og:type" content="profile" />
          <meta property="og:url" content={author.profileCanonicalUrl} />
          <meta property="og:image" content={fullAvatarUrl} />
          <meta name="twitter:card" content="summary" />
          <meta name="twitter:title" content={pageTitle} />
          <meta name="twitter:description" content={pageDescription} />
          <meta name="twitter:image" content={fullAvatarUrl} />
          <link rel="canonical" href={author.profileCanonicalUrl} />
          <script type="application/ld+json">{JSON.stringify(profileSchema)}</script>
        </Helmet>

        <Header />

        <main className="flex-1">
          {/* Hero / Perfil do Autor */}
          <section className="bg-gradient-to-br from-sky-800 via-rio-blue to-emerald-700 text-white py-12 md:py-16">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <Button variant="ghost" size="sm" asChild className="text-white/90 hover:text-white hover:bg-white/10 mb-6">
                <Link to="/blog">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar ao Blog
                </Link>
              </Button>

              <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
                <Avatar className="w-28 h-28 md:w-32 md:h-32 border-4 border-white/40 shadow-xl shrink-0">
                  <AvatarImage src={optimizedAvatar} alt={author.name} className="object-cover" />
                  <AvatarFallback className="bg-white text-rio-blue text-2xl font-bold">
                    {author.initials}
                  </AvatarFallback>
                </Avatar>

                <div className="text-center md:text-left space-y-3 flex-1">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                    <Badge className="bg-white/20 text-white border-white/30">
                      Autor Oficial PradoAqui
                    </Badge>
                    <Badge className="bg-emerald-500/30 text-white border-emerald-200/40 inline-flex items-center gap-1">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      Especialista Local • Três Marias/MG
                    </Badge>
                  </div>

                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight flex items-center justify-center md:justify-start gap-2">
                    {author.name}
                    <BadgeCheck className="w-7 h-7 text-sand-beige shrink-0" />
                  </h1>

                  <p className="text-sm md:text-base font-medium text-blue-100">
                    {author.role}
                  </p>

                  <p className="text-sm md:text-base text-white/90 leading-relaxed max-w-3xl">
                    {author.shortBio}
                  </p>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-2">
                    <Button asChild size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                      <a href={author.whatsappUrl} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="w-4 h-4 mr-1.5" />
                        Falar com {author.name}
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white">
                      <a href={author.instagramUrl} target="_blank" rel="noopener noreferrer">
                        Instagram
                        <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white">
                      <a href={author.youtubeUrl} target="_blank" rel="noopener noreferrer">
                        YouTube
                        <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white">
                      <a href={author.googleDevelopersUrl} target="_blank" rel="noopener noreferrer">
                        Google Developers
                        <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white">
                      <Link to="/pacotes">
                        <Package className="w-3.5 h-3.5 mr-1.5" />
                        Pacotes de Pesca
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Especialidades */}
          <section className="py-12 bg-muted/30 border-b">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">
                Especialidades e Vivência na Região
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {SPECIALTIES.map((item) => (
                  <Card key={item.title} className="bg-card border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <item.icon className="w-5 h-5 text-rio-blue shrink-0" />
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* Artigos publicados pelo autor */}
          <section className="py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-rio-blue" />
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                    Artigos publicados por {author.name} ({posts.length})
                  </h2>
                </div>

                {categories.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={selectedCategory === 'all' ? 'default' : 'outline'}
                      onClick={() => setSelectedCategory('all')}
                    >
                      Todos ({posts.length})
                    </Button>
                    {categories.map((cat) => (
                      <Button
                        key={cat}
                        size="sm"
                        variant={selectedCategory === cat ? 'default' : 'outline'}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-80 w-full rounded-xl" />
                  ))}
                </div>
              ) : filteredPosts.length === 0 ? (
                <p className="text-muted-foreground text-center py-12">
                  Nenhum artigo encontrado nesta categoria.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPosts.map((post) => {
                    const postTitle = isEn && post.titulo_en ? post.titulo_en : post.titulo;
                    const postExcerpt = isEn && post.resumo_en ? post.resumo_en : (post.resumo || '');
                    const postCategory = isEn && post.categoria_en ? post.categoria_en : (post.categoria || 'Geral');

                    return (
                      <Link key={post.id} to={`/blog/${post.slug}`}>
                        <BlogCard
                          post={{
                            id: post.id,
                            title: postTitle,
                            excerpt: postExcerpt,
                            author: author.name,
                            authorAvatar: author.avatarUrl,
                            date: new Date(post.data_publicacao || post.created_at).toLocaleDateString(
                              isEn ? 'en-US' : 'pt-BR',
                              {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }
                            ),
                            image: post.imagem_destaque || '/placeholder.svg',
                            category: postCategory,
                          }}
                        />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <AnunciosSection posicao="autor" sectionTitle="Patrocinado" />
        </main>

        <Footer />
      </div>
    </ErrorBoundary>
  );
};

export default AutorPradoAqui;
