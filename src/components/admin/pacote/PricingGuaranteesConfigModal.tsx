import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useInvalidateCache, useSiteSettings } from '@/hooks/useOptimizedData';
import {
  buildReservaButtonTextWithGuarantees,
  DEFAULT_PRICING_GUARANTEES_CONFIG,
  GuaranteeItem,
  parsePricingGuaranteesConfig,
} from '@/lib/packageFeaturesSettings';
import { GuaranteesSelector } from './GuaranteesSelector';

const SETTINGS_ID = '00000000-0000-0000-0000-000000000001';

export const PricingGuaranteesConfigModal = () => {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { data: siteSettings } = useSiteSettings(true);
  const { invalidateAll } = useInvalidateCache();

  const [presetId, setPresetId] = useState(
    DEFAULT_PRICING_GUARANTEES_CONFIG.defaultPresetId
  );
  const [items, setItems] = useState<GuaranteeItem[]>(
    DEFAULT_PRICING_GUARANTEES_CONFIG.defaultItems
  );

  useEffect(() => {
    if (open && siteSettings) {
      const parsed = parsePricingGuaranteesConfig(siteSettings.reserva_button_text);
      setPresetId(parsed.defaultPresetId);
      setItems(parsed.defaultItems);
    }
  }, [open, siteSettings]);

  const handleSave = async () => {
    const cleaned = items
      .map((item) => ({ ...item, text: item.text.trim() }))
      .filter((item) => item.text.length > 0);

    if (cleaned.length === 0) {
      toast.error('Preencha pelo menos 1 frase de garantia.');
      return;
    }

    setSaving(true);
    try {
      const { data: latest, error: fetchError } = await supabase
        .from('site_settings')
        .select('reserva_button_text')
        .eq('id', SETTINGS_ID)
        .single();

      if (fetchError) throw fetchError;

      const currentConfig = parsePricingGuaranteesConfig(latest?.reserva_button_text);
      const nextRaw = buildReservaButtonTextWithGuarantees(
        latest?.reserva_button_text,
        {
          ...currentConfig,
          defaultPresetId: presetId,
          defaultItems: cleaned,
        }
      );

      const { error: updateError } = await supabase
        .from('site_settings')
        .update({ reserva_button_text: nextRaw })
        .eq('id', SETTINGS_ID);

      if (updateError) throw updateError;

      invalidateAll();
      toast.success('Selos de garantia padrão atualizados!');
      setOpen(false);
    } catch (error: any) {
      console.error('Erro ao salvar selos de garantia:', error);
      toast.error(error?.message || 'Erro ao salvar selos de garantia');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Selos de Garantia</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Selos de Garantia do Card de Preço (Padrão)</DialogTitle>
          <DialogDescription>
            Escolha um dos modelos ou personalize as 3 frases exibidas abaixo do botão Reservar Agora. Você também pode escolher um modelo diferente dentro de cada pacote individual.
          </DialogDescription>
        </DialogHeader>

        <div className="py-2">
          <GuaranteesSelector
            presetId={presetId}
            items={items}
            onSelectPreset={(newId, newItems) => {
              setPresetId(newId);
              setItems(newItems);
            }}
            onChangeItems={(newItems) => {
              setPresetId('custom');
              setItems(newItems);
            }}
          />
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button type="button" onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Salvar padrão
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
