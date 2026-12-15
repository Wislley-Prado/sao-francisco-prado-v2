import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { RanchoStats } from '@/components/admin/rancho/RanchoStats';
import { RanchoTable } from '@/components/admin/rancho/RanchoTable';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { HospedagemTipo, getRanchoTipo } from '@/lib/ranchoCategory';

interface AdminRanchosProps {
  tipo?: HospedagemTipo;
}

const AdminRanchos = ({ tipo = 'rancho' }: AdminRanchosProps) => {
  const isPousada = tipo === 'pousada';
  const { data: allRanchos, isLoading, refetch } = useQuery({
    queryKey: ['admin-ranchos'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ranchos')
        .select(`
          *,
          rancho_imagens!rancho_imagens_rancho_id_fkey(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const filteredItems = useMemo(() => {
    if (!allRanchos) return [];
    return allRanchos.filter((item) => getRanchoTipo(item) === tipo);
  }, [allRanchos, tipo]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isPousada ? 'Pousadas' : 'Ranchos'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isPousada
              ? 'Gerencie as pousadas disponíveis para hospedagem'
              : 'Gerencie as propriedades disponíveis para hospedagem'}
          </p>
        </div>
        <Button asChild>
          <Link to={isPousada ? '/admin/pousadas/novo' : '/admin/ranchos/novo'}>
            <Plus className="w-4 h-4 mr-2" />
            {isPousada ? 'Nova Pousada' : 'Novo Rancho'}
          </Link>
        </Button>
      </div>

      <RanchoStats ranchos={filteredItems} isLoading={isLoading} />

      <Card>
        <CardHeader>
          <CardTitle>{isPousada ? 'Lista de Pousadas' : 'Lista de Ranchos'}</CardTitle>
          <CardDescription>
            {isPousada
              ? 'Visualize e gerencie todas as pousadas cadastradas'
              : 'Visualize e gerencie todas as propriedades cadastradas'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RanchoTable
            ranchos={filteredItems}
            isLoading={isLoading}
            onUpdate={refetch}
            tipo={tipo}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminRanchos;
