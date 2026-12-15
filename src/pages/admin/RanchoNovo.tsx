import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { RanchoForm } from '@/components/admin/rancho/RanchoForm';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { HospedagemTipo } from '@/lib/ranchoCategory';

interface RanchoNovoProps {
  defaultTipo?: HospedagemTipo;
}

const RanchoNovo = ({ defaultTipo = 'rancho' }: RanchoNovoProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isPousada = defaultTipo === 'pousada';
  const backPath = isPousada ? '/admin/pousadas' : '/admin/ranchos';

  const handleSuccess = (savedTipo?: HospedagemTipo) => {
    const finalTipo = savedTipo || defaultTipo;
    toast.success(
      finalTipo === 'pousada'
        ? 'Pousada criada com sucesso!'
        : 'Rancho criado com sucesso!'
    );
    queryClient.invalidateQueries({ queryKey: ['admin-ranchos'] });
    queryClient.invalidateQueries({ queryKey: ['ranchos'] });
    navigate(finalTipo === 'pousada' ? '/admin/pousadas' : '/admin/ranchos');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(backPath)}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {isPousada ? 'Nova Pousada' : 'Novo Rancho'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isPousada
              ? 'Cadastre uma nova pousada para hospedagem'
              : 'Cadastre uma nova propriedade para hospedagem'}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {isPousada ? 'Informações da Pousada' : 'Informações do Rancho'}
          </CardTitle>
          <CardDescription>
            {isPousada
              ? 'Preencha todos os campos obrigatórios para cadastrar a pousada'
              : 'Preencha todos os campos obrigatórios para cadastrar o rancho'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RanchoForm defaultTipo={defaultTipo} onSuccess={handleSuccess} />
        </CardContent>
      </Card>
    </div>
  );
};

export default RanchoNovo;
