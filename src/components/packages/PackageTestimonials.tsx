import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Star, Quote } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface PackageTestimonialsProps {
  pacoteId?: string;
  tipoPacote?: 'pescaria' | 'completo' | 'personalizado';
  maxItems?: number;
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
}

const TestimonialCard = ({ depoimento }: { depoimento: { rating: number; depoimento: string; foto_url?: string | null; nome: string; cargo?: string | null } }) => {
  return (
    <div>
      <Card
        className="relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-2xl transition-all duration-300 h-full hover:scale-[1.02]"
      >
        <CardContent className="pt-6">
          <Quote className="absolute top-4 right-4 w-12 h-12 text-primary/10" />

          {/* Rating */}
          <div className="flex gap-1 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 transition-all ${i < depoimento.rating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-muted-foreground/30'
                  }`}
              />
            ))}
          </div>

          {/* Depoimento */}
          <p className="text-muted-foreground mb-6 leading-relaxed line-clamp-4 text-base">
            "{depoimento.depoimento}"
          </p>

          {/* Autor */}
          <div className="flex items-center gap-3">
            {depoimento.foto_url ? (
              <img
                src={depoimento.foto_url}
                alt={depoimento.nome}
                className="w-14 h-14 rounded-full object-cover border-2 border-primary/20 shadow-md"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shadow-md">
                <span className="text-primary font-bold text-xl">
                  {depoimento.nome.charAt(0)}
                </span>
              </div>
            )}
            <div>
              <p className="font-bold text-foreground">{depoimento.nome}</p>
              {depoimento.cargo && (
                <p className="text-sm text-muted-foreground">{depoimento.cargo}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export const PackageTestimonials = ({
  pacoteId,
  tipoPacote,
  maxItems = 4,
  title = 'O que dizem nossos clientes',
  subtitle = 'Experiências reais de quem já viveu essa aventura',
  showHeader = true,
}: PackageTestimonialsProps) => {
  const { data: depoimentos, isLoading } = useQuery({
    queryKey: ['depoimentos-pacote', pacoteId, tipoPacote, maxItems],
    queryFn: async () => {
      let query = supabase
        .from('depoimentos')
        .select('id, nome, cargo, foto_url, depoimento, rating, tipo_pacote, ativo, ordem, pacote_id, created_at')
        .eq('ativo', true)
        .order('ordem', { ascending: true })
        .order('created_at', { ascending: false });

      if (pacoteId) {
        query = query.or(`pacote_id.eq.${pacoteId},pacote_id.is.null`);
      } else if (tipoPacote) {
        query = query.or(`tipo_pacote.eq.${tipoPacote},tipo_pacote.is.null`);
      } else {
        query = query.is('pacote_id', null).is('tipo_pacote', null);
      }

      const { data, error } = await query;

      if (error) throw error;
      const list = data || [];

      // Prioriza depoimentos específicos deste pacote antes dos gerais
      if (pacoteId) {
        list.sort((a, b) => {
          const aMatch = a.pacote_id === pacoteId ? 0 : 1;
          const bMatch = b.pacote_id === pacoteId ? 0 : 1;
          if (aMatch !== bMatch) return aMatch - bMatch;
          return (a.ordem ?? 0) - (b.ordem ?? 0);
        });
      }

      return list.slice(0, maxItems);
    },
  });

  if (isLoading) {
    return (
      <div className="py-16">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].slice(0, maxItems).map((i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!depoimentos || depoimentos.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-muted/30 rounded-2xl">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6">
        {showHeader && (
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
              {title}
            </h2>
            <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto">
              {subtitle}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {depoimentos.map((depoimento) => (
            <TestimonialCard
              key={depoimento.id}
              depoimento={depoimento}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
