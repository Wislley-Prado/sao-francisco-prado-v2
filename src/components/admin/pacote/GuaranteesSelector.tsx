import { Check, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  GUARANTEE_PRESETS,
  GuaranteeIconKey,
  GuaranteeItem,
} from '@/lib/packageFeaturesSettings';
import { cn } from '@/lib/utils';

interface GuaranteesSelectorProps {
  presetId: string;
  items: GuaranteeItem[];
  allowGlobalMode?: boolean;
  isGlobalMode?: boolean;
  onSelectGlobal?: () => void;
  onSelectPreset: (presetId: string, items: GuaranteeItem[]) => void;
  onChangeItems: (items: GuaranteeItem[]) => void;
}

export const GuaranteesSelector = ({
  presetId,
  items,
  allowGlobalMode = false,
  isGlobalMode = false,
  onSelectGlobal,
  onSelectPreset,
  onChangeItems,
}: GuaranteesSelectorProps) => {
  const handleItemChange = (idx: number, patch: Partial<GuaranteeItem>) => {
    const next = items.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChangeItems(next);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Label className="text-sm font-semibold">
            Modelos prontos (clique para preencher sem emojis):
          </Label>
          {allowGlobalMode && onSelectGlobal && (
            <Button
              type="button"
              size="sm"
              variant={isGlobalMode ? 'default' : 'outline'}
              onClick={onSelectGlobal}
            >
              Usar padrão geral do site
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {GUARANTEE_PRESETS.map((preset) => {
            const isSelected = !isGlobalMode && presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onSelectPreset(
                    preset.id,
                    preset.items.map((item) => ({ ...item }))
                  )
                }
                className={cn(
                  'text-left rounded-lg border p-3.5 transition-all hover:border-emerald-500/70',
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 ring-1 ring-emerald-600'
                    : 'bg-card'
                )}
              >
                <p className="text-xs font-bold text-foreground mb-1">{preset.label}</p>
                <div className="space-y-1.5 mt-2">
                  {preset.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground">
                      {item.icon === 'shield' ? (
                        <span className="p-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 shrink-0">
                          <Shield className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                        </span>
                      ) : (
                        <span className="p-0.5 rounded-full bg-green-100 dark:bg-green-900/30 shrink-0">
                          <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
                        </span>
                      )}
                      <span className="line-clamp-1">{item.text}</span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {!isGlobalMode && (
        <div className="space-y-3 rounded-lg border p-3.5 bg-muted/20">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Personalizar frases exibidas abaixo do botão (ícones da biblioteca)
          </Label>

          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-2 items-center">
              <Select
                value={item.icon}
                onValueChange={(value) =>
                  handleItemChange(idx, { icon: value as GuaranteeIconKey })
                }
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="check">
                    <span className="inline-flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-green-600" />
                      Check verde
                    </span>
                  </SelectItem>
                  <SelectItem value="shield">
                    <span className="inline-flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5 text-blue-600" />
                      Escudo azul
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>

              <Input
                value={item.text}
                onChange={(e) => handleItemChange(idx, { text: e.target.value })}
                placeholder={`Frase #${idx + 1} (sem emoji)`}
                className="h-9"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
