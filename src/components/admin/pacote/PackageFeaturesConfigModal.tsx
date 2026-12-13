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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Plus, Settings2, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useInvalidateCache, useSiteSettings } from '@/hooks/useOptimizedData';
import {
  buildReservaButtonTextWithConfig,
  DEFAULT_PACKAGE_FEATURES_CONFIG,
  PACKAGE_FEATURE_ICON_OPTIONS,
  PackageFeatureIconKey,
  PackageFeatureItem,
  PackageFeaturesConfig,
  parsePackageFeaturesConfig,
} from '@/lib/packageFeaturesSettings';

const SETTINGS_ID = '00000000-0000-0000-0000-000000000001';

export const PackageFeaturesConfigModal = () => {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { data: siteSettings } = useSiteSettings(true);
  const { invalidateAll } = useInvalidateCache();

  const [config, setConfig] = useState<PackageFeaturesConfig>(
    DEFAULT_PACKAGE_FEATURES_CONFIG
  );

  useEffect(() => {
    if (open && siteSettings) {
      setConfig(parsePackageFeaturesConfig(siteSettings.reserva_button_text));
    }
  }, [open, siteSettings]);

  const savedStatus = parsePackageFeaturesConfig(siteSettings?.reserva_button_text);

  const handleAddItem = () => {
    setConfig((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}`,
          icon: 'fish',
          title: '',
          description: '',
        },
      ],
    }));
  };

  const handleUpdateItem = (
    id: string,
    patch: Partial<PackageFeatureItem>
  ) => {
    setConfig((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleRemoveItem = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleSave = async () => {
    const cleanedItems = config.items
      .map((item) => ({
        ...item,
        title: item.title.trim(),
        description: item.description.trim(),
      }))
      .filter((item) => item.title.length > 0);

    if (config.enabled && cleanedItems.length === 0) {
      toast.error(
        'Adicione pelo menos 1 item ou desative a exibição do bloco na página inicial.'
      );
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

      const payload: PackageFeaturesConfig = {
        enabled: config.enabled,
        heading: config.heading.trim() || DEFAULT_PACKAGE_FEATURES_CONFIG.heading,
        items: cleanedItems,
      };

      const nextReservaButtonText = buildReservaButtonTextWithConfig(
        latest?.reserva_button_text,
        payload
      );

      const { error: updateError } = await supabase
        .from('site_settings')
        .update({ reserva_button_text: nextReservaButtonText })
        .eq('id', SETTINGS_ID);

      if (updateError) throw updateError;

      invalidateAll();
      toast.success(
        payload.enabled
          ? 'Bloco "Todos os pacotes incluem" atualizado na Home!'
          : 'Bloco ocultado da página inicial!'
      );
      setOpen(false);
    } catch (error: any) {
      console.error('Erro ao salvar destaques gerais dos pacotes:', error);
      toast.error(error?.message || 'Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Settings2 className="w-4 h-4" />
          <span>Todos os pacotes incluem</span>
          <Badge variant={savedStatus.enabled && savedStatus.items.length > 0 ? 'default' : 'secondary'}>
            {savedStatus.enabled && savedStatus.items.length > 0 ? 'Ativo' : 'Oculto'}
          </Badge>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bloco "Todos os pacotes incluem" (Página Inicial)</DialogTitle>
          <DialogDescription>
            Controle se esse quadro aparece abaixo dos pacotes na Home e escolha exatamente quais itens deseja mostrar.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div className="flex items-center justify-between rounded-lg border p-4 bg-muted/30">
            <div className="space-y-0.5">
              <Label htmlFor="toggle-package-features" className="text-base font-medium">
                Exibir na página inicial
              </Label>
              <p className="text-xs text-muted-foreground">
                Se desligado, o bloco desaparece totalmente da Home.
              </p>
            </div>
            <Switch
              id="toggle-package-features"
              checked={config.enabled}
              onCheckedChange={(checked) =>
                setConfig((prev) => ({ ...prev, enabled: checked }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="package-features-heading">Título do bloco</Label>
            <Input
              id="package-features-heading"
              value={config.heading}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, heading: e.target.value }))
              }
              placeholder="Ex: Todos os pacotes incluem"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">
                Itens exibidos ({config.items.length})
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddItem}
                className="gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Adicionar item
              </Button>
            </div>

            {config.items.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                Nenhum item configurado. Adicione itens ou deixe o bloco oculto.
              </div>
            ) : (
              <div className="space-y-3">
                {config.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-lg border p-3.5 space-y-3 bg-card"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        Item #{idx + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveItem(item.id)}
                        className="h-8 px-2 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Ícone</Label>
                        <Select
                          value={item.icon}
                          onValueChange={(value) =>
                            handleUpdateItem(item.id, {
                              icon: value as PackageFeatureIconKey,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PACKAGE_FEATURE_ICON_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs">Título</Label>
                        <Input
                          value={item.title}
                          onChange={(e) =>
                            handleUpdateItem(item.id, { title: e.target.value })
                          }
                          placeholder="Ex: Equipamentos"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs">Subtítulo (opcional)</Label>
                        <Input
                          value={item.description}
                          onChange={(e) =>
                            handleUpdateItem(item.id, {
                              description: e.target.value,
                            })
                          }
                          placeholder="Ex: Varas e acessórios"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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
            Salvar alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
