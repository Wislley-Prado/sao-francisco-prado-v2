import { useMemo } from 'react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Link2 } from 'lucide-react';
import { useRanchos, usePacotes, usePropriedadesVenda } from '@/hooks/useOptimizedData';
import { getRanchoTipo } from '@/lib/ranchoCategory';
import { SITE_CONFIG } from '@/lib/constants';

interface QuickLinkSelection {
  url: string;
  titulo: string;
  imagem_url?: string;
}

interface AnuncioQuickLinkPickerProps {
  onSelect: (selection: QuickLinkSelection) => void;
}

export function AnuncioQuickLinkPicker({ onSelect }: AnuncioQuickLinkPickerProps) {
  const { data: ranchos = [] } = useRanchos(true);
  const { data: pacotes = [] } = usePacotes(true);
  const { data: vendas = [] } = usePropriedadesVenda(true);

  const optionsMap = useMemo(() => {
    const map = new Map<string, QuickLinkSelection>();

    pacotes.forEach((p) => {
      const mainImg = p.imagens?.find((i) => i.principal)?.url || p.imagens?.[0]?.url;
      map.set(`pacote:${p.id}`, {
        url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/pacote/${p.slug}`,
        titulo: p.nome,
        imagem_url: mainImg,
      });
    });

    ranchos.forEach((r) => {
      const tipo = getRanchoTipo(r);
      const mainImg = r.imagens?.find((i) => i.principal)?.url || r.imagens?.[0]?.url;
      map.set(`${tipo}:${r.id}`, {
        url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/${tipo}/${r.slug}`,
        titulo: r.nome,
        imagem_url: mainImg,
      });
    });

    vendas.forEach((v) => {
      map.set(`venda:${v.id}`, {
        url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/venda/${v.slug}`,
        titulo: v.titulo,
        imagem_url: v.imagens?.[0],
      });
    });

    return map;
  }, [pacotes, ranchos, vendas]);

  const ranchosList = useMemo(
    () => ranchos.filter((r) => getRanchoTipo(r) === 'rancho'),
    [ranchos]
  );
  const pousadasList = useMemo(
    () => ranchos.filter((r) => getRanchoTipo(r) === 'pousada'),
    [ranchos]
  );

  return (
    <div className="p-3 rounded-lg border border-dashed bg-muted/30 space-y-2">
      <Label className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground">
        <Link2 className="w-3.5 h-3.5" />
        Atalho rápido (opcional): puxar link de um Pacote, Rancho, Pousada ou Imóvel do site — ou cole abaixo qualquer link de afiliado
      </Label>
      <Select
        onValueChange={(value) => {
          const picked = optionsMap.get(value);
          if (picked) onSelect(picked);
        }}
      >
        <SelectTrigger className="bg-background">
          <SelectValue placeholder="Selecionar item do site para preencher URL..." />
        </SelectTrigger>
        <SelectContent>
          {pacotes.length > 0 && (
            <SelectGroup>
              <SelectLabel>Pacotes de Pesca</SelectLabel>
              {pacotes.map((p) => (
                <SelectItem key={p.id} value={`pacote:${p.id}`}>
                  Pacote: {p.nome}
                </SelectItem>
              ))}
            </SelectGroup>
          )}
          {ranchosList.length > 0 && (
            <SelectGroup>
              <SelectLabel>Ranchos</SelectLabel>
              {ranchosList.map((r) => (
                <SelectItem key={r.id} value={`rancho:${r.id}`}>
                  Rancho: {r.nome}
                </SelectItem>
              ))}
            </SelectGroup>
          )}
          {pousadasList.length > 0 && (
            <SelectGroup>
              <SelectLabel>Pousadas</SelectLabel>
              {pousadasList.map((p) => (
                <SelectItem key={p.id} value={`pousada:${p.id}`}>
                  Pousada: {p.nome}
                </SelectItem>
              ))}
            </SelectGroup>
          )}
          {vendas.length > 0 && (
            <SelectGroup>
              <SelectLabel>Imóveis à Venda</SelectLabel>
              {vendas.map((v) => (
                <SelectItem key={v.id} value={`venda:${v.id}`}>
                  Venda: {v.titulo}
                </SelectItem>
              ))}
            </SelectGroup>
          )}
        </SelectContent>
      </Select>
    </div>
  );
}
