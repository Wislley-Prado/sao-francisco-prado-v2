import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, ArrowLeft, Tag, BadgeCheck, ArrowRight, ExternalLink, MessageCircle } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { AnunciosSection } from '@/components/AnunciosSection';
import { SidebarAnuncios } from '@/components/SidebarAnuncios';
import { useSiteSettings, useAnuncios } from '@/hooks/useOptimizedData';
import { getAuthorProfile } from '@/lib/authorProfile';
import { Skeleton } from '@/components/ui/skeleton';
import DOMPurify from 'dompurify';
import { SocialShareButtons } from '@/components/blog/SocialShareButtons';
import { AutoShareButtons } from '@/components/blog/AutoShareButtons';
import { PaidMediaBannerDisplay } from '@/components/blog/PaidMediaBannerDisplay';
import RelatedPosts from '@/components/blog/RelatedPosts';
import { SITE_CONFIG } from '@/lib/constants';
import { useTranslation } from 'react-i18next';
import { getOptimizedUrl } from '@/lib/imageUtils';

const BlogPost = () => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { slug } = useParams<{ slug: string }>();
  const { data: siteSettings } = useSiteSettings();
  const { data: sidebarAds = [] } = useAnuncios('sidebar');
  const hasSidebarAds = sidebarAds.length > 0;
  const author = React.useMemo(() => getAuthorProfile(siteSettings), [siteSettings]);

  const { data: post, isLoading } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('id, titulo, titulo_en, slug, resumo, resumo_en, conteudo, conteudo_en, categoria, categoria_en, tags, imagem_destaque, publicado, data_publicacao, visualizacoes, redes_sociais, banner_midia_paga, created_at, updated_at')
        .eq('slug', slug)
        .eq('publicado', true)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const postTitle = (isEn && post?.titulo_en) ? post.titulo_en : post?.titulo || '';
  const postExcerpt = (isEn && post?.resumo_en) ? post.resumo_en : post?.resumo || '';
  const postContent = (isEn && post?.conteudo_en) ? post.conteudo_en : post?.conteudo || '';
  const postCategory = (isEn && post?.categoria_en) ? post.categoria_en : post?.categoria || '';

  // Sanitize HTML content
  const sanitizedContent = React.useMemo(() => {
    if (!postContent) return '';
    return DOMPurify.sanitize(postContent, {
      ADD_TAGS: ['iframe'],
      ADD_ATTR: ['src', 'width', 'height', 'frameborder', 'allow', 'allowfullscreen', 'class', 'style'],
      ALLOW_DATA_ATTR: true,
    });
  }, [postContent]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-background">
          <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Skeleton className="h-12 w-3/4 mb-4" />
            <Skeleton className="h-6 w-1/2 mb-8" />
            <Skeleton className="h-96 w-full mb-8 rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </article>
        </main>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center bg-background">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">{t('labels.postNotFound')}</h1>
            <p className="text-muted-foreground mb-8">{t('labels.postNotFoundSub')}</p>
            <Button asChild>
              <Link to="/blog">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('buttons.backToBlog')}
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Always use production domain for sharing URLs
  const pageUrl = `${SITE_CONFIG.PRODUCTION_DOMAIN}/blog/${post.slug}`;
  const avatarOptimized = author.avatarUrl.startsWith('http')
    ? getOptimizedUrl(author.avatarUrl, 160, 85)
    : author.avatarUrl;
  const fullAvatarUrl = author.avatarUrl.startsWith('http')
    ? author.avatarUrl
    : `${SITE_CONFIG.PRODUCTION_DOMAIN}${author.avatarUrl}`;
  const blogPostingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: postTitle,
    description: postExcerpt || postTitle,
    image: post.imagem_destaque || SITE_CONFIG.DEFAULT_OG_IMAGE,
    datePublished: post.data_publicacao || post.created_at,
    dateModified: post.updated_at || post.data_publicacao || post.created_at,
    mainEntityOfPage: pageUrl,
    author: {
      '@type': 'Person',
      '@id': `${author.profileCanonicalUrl}#person`,
      name: author.name,
      url: author.profileCanonicalUrl,
      image: fullAvatarUrl,
      sameAs: author.sameAs,
    },
    publisher: {
      '@id': `${SITE_CONFIG.PRODUCTION_DOMAIN}/#organization`,
    },
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>{isEn ? `${postTitle} | PradoAqui Blog` : `${postTitle} | Blog PradoAqui`}</title>
        <meta name="description" content={postExcerpt || postTitle} />
        <meta property="og:title" content={postTitle} />
        <meta property="og:description" content={postExcerpt || postTitle} />
        <meta property="og:image" content={post.imagem_destaque || '/og-image.png'} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={postTitle} />
        <meta name="twitter:description" content={postExcerpt || postTitle} />
        <meta name="twitter:image" content={post.imagem_destaque || '/og-image.png'} />
        <link rel="canonical" href={pageUrl} />
        <script type="application/ld+json">{JSON.stringify(blogPostingSchema)}</script>
      </Helmet>

      <Header />

      <main className="flex-1 bg-background">
        {/* Back Button */}
        <div className={`${hasSidebarAds ? 'max-w-7xl' : 'max-w-4xl'} mx-auto px-4 sm:px-6 lg:px-8 pt-8`}>
          <Button variant="ghost" asChild>
            <Link to="/blog">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('buttons.backToBlog')}
            </Link>
          </Button>
        </div>

        <div className={`${hasSidebarAds ? 'max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' : 'max-w-4xl'} mx-auto px-4 sm:px-6 lg:px-8 py-8`}>
        <article className={hasSidebarAds ? 'lg:col-span-8 min-w-0' : ''}>
          {/* Category Badge */}
          {postCategory && (
            <Badge className="mb-4">{postCategory}</Badge>
          )}

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
            {postTitle}
          </h1>

          {/* Meta Information */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <time>
                {new Date(post.data_publicacao || post.created_at).toLocaleDateString(isEn ? 'en-US' : 'pt-BR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </time>
            </div>
            <Link
              to={author.profilePath}
              className="flex items-center gap-2 hover:text-primary transition-colors group"
            >
              <Avatar className="h-8 w-8 border border-border">
                <AvatarImage src={avatarOptimized} alt={author.name} className="object-cover" />
                <AvatarFallback className="text-xs">{author.initials}</AvatarFallback>
              </Avatar>
              <span className="font-medium text-foreground group-hover:text-primary">{author.name}</span>
              <BadgeCheck className="h-4 w-4 text-rio-blue" />
            </Link>
          </div>

          {/* Featured Image */}
          {post.imagem_destaque && (
            <div className="aspect-video mb-8 rounded-lg overflow-hidden">
              <img
                src={getOptimizedUrl(post.imagem_destaque, 1200)}
                alt={postTitle}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const original = post.imagem_destaque;
                  if (e.currentTarget.src !== original) {
                    e.currentTarget.src = original;
                  }
                }}
              />
            </div>
          )}

          {/* Excerpt */}
          {postExcerpt && (
            <div className="bg-muted/50 border-l-4 border-primary p-6 rounded-r-lg mb-8">
              <p className="text-lg leading-relaxed">{postExcerpt}</p>
            </div>
          )}

          <Separator className="my-8" />

          {/* Content */}
          <div
            className="prose prose-lg max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground prose-a:text-primary hover:prose-a:text-primary/80"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />

          {/* Paid Media Banner */}
          <PaidMediaBannerDisplay
            postId={post.id}
            banner_midia_paga={post.banner_midia_paga as { imagem_url: string; link_url: string; data_inicio: string; data_fim: string } | undefined}
          />

          {/* Bloco Patrocinado de alta conversão logo após o artigo */}
          <div className="my-8 -mx-4 sm:mx-0">
            <AnunciosSection posicao="blog_artigo" sectionTitle="Patrocinado" />
          </div>

          {/* Auto Share Buttons - Always visible */}
          <AutoShareButtons
            postId={post.id}
            titulo={postTitle}
            url={pageUrl}
            resumo={postExcerpt || undefined}
          />

          {/* Manual Social Media Links - Only if configured */}
          {post.redes_sociais && (
            <SocialShareButtons
              postId={post.id}
              redes_sociais={post.redes_sociais as Record<string, string>}
            />
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <>
              <Separator className="my-8" />
              <div className="flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-muted-foreground" />
                {post.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </>
          )}

          {/* Author Bio Card */}
          <Separator className="my-8" />
          <Card className="bg-muted/30 border">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <Link to={author.profilePath} className="shrink-0">
                <Avatar className="h-20 w-20 border-2 border-rio-blue/30 shadow-sm">
                  <AvatarImage src={avatarOptimized} alt={author.name} className="object-cover" />
                  <AvatarFallback className="text-lg font-bold">{author.initials}</AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1 text-center sm:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <Link
                    to={author.profilePath}
                    className="text-lg font-bold text-foreground hover:text-rio-blue transition-colors inline-flex items-center gap-1.5"
                  >
                    {author.name}
                    <BadgeCheck className="h-5 w-5 text-rio-blue" />
                  </Link>
                  <Badge variant="secondary" className="text-xs">
                    Autor Verificado
                  </Badge>
                </div>
                <p className="text-xs font-medium text-muted-foreground">{author.role}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{author.shortBio}</p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
                  <Button asChild size="sm" variant="default" className="bg-rio-blue hover:bg-rio-blue/90">
                    <Link to={author.profilePath}>
                      Ver perfil e todos os artigos
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a href={author.whatsappUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="w-4 h-4 mr-1.5" />
                      WhatsApp
                    </a>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <a href={author.instagramUrl} target="_blank" rel="noopener noreferrer">
                      Instagram
                      <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

        </article>

        {hasSidebarAds && (
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <SidebarAnuncios limit={4} />
          </aside>
        )}
        </div>

        {/* Related Posts Section */}
        <RelatedPosts
          currentPostId={post.id}
          categoria={post.categoria}
          tags={post.tags}
        />
      </main>

      <Footer />
    </div>
  );
};

export default BlogPost;
