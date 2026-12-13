import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Sparkles, Star, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePacotes } from '@/hooks/useOptimizedData';
import { PackageCardImage } from '@/components/packages/PackageCardImage';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { stripHtml } from '@/utils/textUtils';

interface SuggestedPackagesSectionProps {
  currentPacoteId: string;
}

export const SuggestedPackagesSection = ({ currentPacoteId }: SuggestedPackagesSectionProps) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language.startsWith('en');
  const { data: activePacotes } = usePacotes(true);

  const otherPackages = useMemo(() => {
    if (!activePacotes || !Array.isArray(activePacotes)) return [];

    return activePacotes
      .filter((p) => p && p.id !== currentPacoteId && p.slug)
      .sort((a, b) => {
        const aScore = (a.popular ? 2 : 0) + (a.destaque ? 1 : 0);
        const bScore = (b.popular ? 2 : 0) + (b.destaque ? 1 : 0);
        if (aScore !== bScore) return bScore - aScore;
        return a.preco - b.preco;
      })
      .slice(0, 3);
  }, [activePacotes, currentPacoteId]);

  if (otherPackages.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 pt-12 border-t border-border">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            {t('labels.suggestedPackages', 'Outras Ofertas de Pacotes')}
          </h2>
          <p className="text-sm md:text-base text-muted-foreground mt-1">
            {t(
              'labels.suggestedPackagesSub',
              'Veja outras opções disponíveis no Rio São Francisco e região'
            )}
          </p>
        </div>

        <Button
          variant="outline"
          asChild
          className="hidden sm:inline-flex border-rio-blue text-rio-blue hover:bg-rio-blue hover:text-white rounded-xl"
        >
          <Link to="/pacotes">
            {t('buttons.viewAllPackages', 'Ver todos os pacotes')}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {otherPackages.map((pkg) => {
          const nome = isEn && pkg.nome_en ? pkg.nome_en : pkg.nome;
          const descricao = stripHtml(isEn && pkg.descricao_en ? pkg.descricao_en : pkg.descricao);
          const mainImage =
            pkg.imagens.find((img) => img.principal)?.url || pkg.imagens[0]?.url || '';
          const parcelasQtd = pkg.parcelas_quantidade || 10;
          const parcelaValor = pkg.parcela_valor || pkg.preco / parcelasQtd;

          return (
            <Link key={pkg.id} to={`/pacote/${pkg.slug}`} className="group block h-full">
              <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                <PackageCardImage src={mainImage} alt={nome} width={700} />

                <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        {pkg.tipo && (
                          <Badge variant="outline" className="capitalize">
                            {pkg.tipo}
                          </Badge>
                        )}
                        {pkg.popular && (
                          <Badge className="gap-1 bg-sunset-orange text-white">
                            <Sparkles className="h-3 w-3" />
                            {t('labels.popular', 'Popular')}
                          </Badge>
                        )}
                        {pkg.destaque && !pkg.popular && (
                          <Badge variant="secondary">
                            {t('labels.featured', 'Destaque')}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-sm font-medium text-foreground">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{pkg.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {nome}
                    </h3>

                    {descricao && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{descricao}</p>
                    )}

                    <div className="flex items-center gap-4 text-xs sm:text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {pkg.duracao}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {pkg.pessoas} {pkg.pessoas === 1 ? 'pessoa' : 'pessoas'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {parcelasQtd}x sem juros
                      </p>
                      <p className="text-lg font-extrabold text-foreground">
                        R$ {parcelaValor.toFixed(2).replace('.', ',')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ou R$ {pkg.preco.toFixed(2).replace('.', ',')}
                      </p>
                    </div>

                    <span className="inline-flex items-center justify-center h-9 px-3.5 text-sm font-medium bg-rio-blue group-hover:bg-blue-600 text-white rounded-xl transition-colors shrink-0">
                      Ver Oferta
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 sm:hidden">
        <Button
          variant="outline"
          asChild
          className="w-full border-rio-blue text-rio-blue hover:bg-rio-blue hover:text-white rounded-xl"
        >
          <Link to="/pacotes">
            {t('buttons.viewAllPackages', 'Ver todos os pacotes')}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
};
