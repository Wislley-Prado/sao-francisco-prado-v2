import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { RanchoForm } from '@/components/admin/rancho/RanchoForm';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { HospedagemTipo, getRanchoTipo } from '@/lib/ranchoCategory';

interface RanchoEditarProps {
  defaultTipo?: HospedagemTipo;
}

const RanchoEditar = ({ defaultTipo = 'rancho' }: RanchoEditarProps) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: rancho, isLoading } = useQuery({
    queryKey: ['rancho', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ranchos')
        .select(`
          *,
          rancho_imagens!rancho_imagens_rancho_id_fkey(*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const currentTipo = rancho ? getRanchoTipo(rancho) : defaultTipo;
  const isPousada = currentTipo === 'pousada';
  const backPath = isPousada ? '/admin/pousadas' : '/admin/ranchos';

  const handleSuccess = (savedTipo?: HospedagemTipo) => {
    const finalTipo = savedTipo || currentTipo;
    toast.success(
      finalTipo === 'pousada'
        ? 'Pousada atualizada com sucesso!'
        : 'Rancho atualizado com sucesso!'
    );
    queryClient.invalidateQueries({ queryKey: ['rancho', id] });
    queryClient.invalidateQueries({ queryKey: ['admin-ranchos'] });
    queryClient.invalidateQueries({ queryKey: ['ranchos'] });
    navigate(finalTipo === 'pousada' ? '/admin/pousadas' : '/admin/ranchos');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!rancho) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          {isPousada ? 'Pousada não encontrada' : 'Rancho não encontrado'}
        </p>
        <Button onClick={() => navigate(backPath)} className="mt-4">
          Voltar para listagem
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(backPath)}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {isPousada ? 'Editar Pousada' : 'Editar Rancho'}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isPousada
                ? 'Atualize as informações da pousada'
                : 'Atualize as informações do rancho'}
            </p>
          </div>
        </div>
        <Button variant="outline" asChild>
          <a href={`/${isPousada ? 'pousada' : 'rancho'}/${rancho.slug}`} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="w-4 h-4 mr-2" />
            Visualizar no site
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {isPousada ? 'Informações da Pousada' : 'Informações do Rancho'}
          </CardTitle>
          <CardDescription>
            Edite os campos desejados e salve as alterações
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RanchoForm rancho={rancho} defaultTipo={defaultTipo} onSuccess={handleSuccess} />
        </CardContent>
      </Card>
    </div>
  );
};

export default RanchoEditar;
