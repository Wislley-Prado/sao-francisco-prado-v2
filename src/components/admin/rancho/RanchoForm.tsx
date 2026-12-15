import { useState, useMemo, useCallback, memo } from 'react';
import { useForm, useWatch, Control, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { ImageUploader, ImageFile } from './ImageUploader';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2, X, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CoordenadasHelper } from '@/components/admin/shared/CoordenadasHelper';
import { invalidateCacheByPrefix } from '@/lib/cacheService';
import { isValidYouTubeUrl } from '@/hooks/useVideoSettings';
import {
  HospedagemTipo,
  getRanchoTipo,
  mergeRanchoTipoInCaracteristicas,
} from '@/lib/ranchoCategory';

const COMODIDADES_PADRAO = [
  'WiFi',
  'Ar Condicionado',
  'Cozinha Completa',
  'Churrasqueira',
  'Barco',
  'Equipamentos de Pesca',
  'Piscina',
  'Área de Lazer',
  'Isca Viva',
  'Guia de Pesca',
];

const ranchoSchema = z.object({
  tipo: z.enum(['rancho', 'pousada']).default('rancho'),
  nome: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  nome_en: z.string().optional().nullable(),
  slug: z.string().min(3, 'Slug deve ter no mínimo 3 caracteres'),
  descricao: z.string().optional(),
  descricao_en: z.string().optional().nullable(),
  localizacao: z.string().min(3, 'Localização é obrigatória'),
  localizacao_en: z.string().optional().nullable(),
  capacidade: z.number().min(1, 'Capacidade mínima é 1'),
  quartos: z.number().min(0, 'Número de quartos inválido'),
  banheiros: z.number().min(0, 'Número de banheiros inválido'),
  area: z.number().optional(),
  preco: z.number().min(0.01, 'Preço deve ser maior que zero'),
  rating: z.number().min(0).max(5),
  disponivel: z.boolean(),
  destaque: z.boolean(),
  comodidades: z.array(z.string()),
  comodidadeCustom: z.string().optional(),
  telefone_whatsapp: z.string().regex(/^\d+$/, 'Apenas números').min(10, 'Mínimo 10 dígitos').optional().or(z.literal('')),
  mensagem_whatsapp: z.string().optional(),
  typebot_url: z.string().optional().or(z.literal('')),
  texto_botao_whatsapp: z.string().optional().or(z.literal('')),
  video_youtube: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => isValidYouTubeUrl(val),
      {
        message: 'URL inválida. Use um link válido do YouTube (Shorts, vídeo normal ou youtu.be)',
      }
    ),
  google_calendar_url: z.string().optional().or(z.literal('')).transform(val => {
    if (!val) return val;
    // Se for um iframe, tenta extrair o src
    const srcMatch = val.match(/src=["']([^"']+)["']/);
    if (srcMatch && srcMatch[1]) {
      return srcMatch[1];
    }
    return val;
  }).refine(
    (val) => {
      if (!val || val === '') return true;
      try {
        new URL(val);
        return true;
      } catch {
        return false;
      }
    },
    { message: 'URL inválida ou código de iframe incorreto' }
  ),
  tracking_code: z.string().optional(),
  latitude: z.string().optional().or(z.literal('')),
  longitude: z.string().optional().or(z.literal('')),
  endereco_completo: z.string().optional(),
});

type RanchoFormData = z.infer<typeof ranchoSchema>;

export interface RanchoData {
  id: string;
  nome?: string;
  nome_en?: string | null;
  slug?: string;
  descricao?: string;
  descricao_en?: string | null;
  localizacao?: string;
  localizacao_en?: string | null;
  capacidade?: number;
  quartos?: number;
  banheiros?: number;
  area?: number;
  preco?: number;
  rating?: number;
  disponivel?: boolean;
  destaque?: boolean;
  comodidades?: string[];
  caracteristicas?: unknown;
  telefone_whatsapp?: string;
  mensagem_whatsapp?: string;
  typebot_url?: string;
  texto_botao_whatsapp?: string;
  video_youtube?: string;
  google_calendar_url?: string;
  tracking_code?: string;
  latitude?: string | number;
  longitude?: string | number;
  endereco_completo?: string;
  rancho_imagens?: Array<{
    id: string;
    url: string;
    principal: boolean;
    alt_text?: string;
    ordem?: number;
  }>;
}

interface RanchoFormProps {
  rancho?: RanchoData | null;
  defaultTipo?: HospedagemTipo;
  onSuccess: (savedTipo?: HospedagemTipo) => void;
}

// Componente otimizado para campo de localização com tags
const LocationFieldWithTags = memo(({ control }: { control: Control<RanchoFormData> }) => {
  const localizacao = useWatch({ control, name: 'localizacao' }) || '';
  const destaque = useWatch({ control, name: 'destaque' });

  const tags = useMemo(() => {
    const loc = localizacao.toLowerCase();
    return {
      isRepresa: loc.includes('represa'),
      isRio: loc.includes('rio'),
      isDestaque: destaque,
    };
  }, [localizacao, destaque]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FormField
        control={control}
        name="localizacao"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Localização (Português) *</FormLabel>
            <FormControl>
              <Input {...field} placeholder="Ex: Rio São Francisco, Prado, MG" />
            </FormControl>
            <FormDescription>
              Use "Rio" ou "Represa" para exibir tags automáticas
            </FormDescription>
            {(tags.isRio || tags.isRepresa || tags.isDestaque) && (
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="text-xs text-muted-foreground">Tags:</span>
                {tags.isDestaque && (
                  <Badge className="bg-amber-500 text-white text-xs">Destaque</Badge>
                )}
                {tags.isRepresa && (
                  <Badge className="bg-blue-500 text-white text-xs">Represa</Badge>
                )}
                {tags.isRio && (
                  <Badge className="bg-green-500 text-white text-xs">Rio</Badge>
                )}
              </div>
            )}
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="localizacao_en"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Localização (Inglês) - Opcional</FormLabel>
            <FormControl>
              <Input {...field} value={field.value || ''} placeholder="Ex: São Francisco River, Prado, MG" />
            </FormControl>
            <FormDescription>
              English localization for the maps cards and listings
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
});
LocationFieldWithTags.displayName = 'LocationFieldWithTags';

// Componente otimizado para comodidades personalizadas
const ComodidadesPersonalizadasSection = memo(({ form }: { form: UseFormReturn<RanchoFormData> }) => {
  const comodidades = useWatch({ control: form.control, name: 'comodidades' }) || [];

  const personalizadas = useMemo(() =>
    comodidades.filter((c: string) => !COMODIDADES_PADRAO.includes(c)),
    [comodidades]
  );

  if (personalizadas.length === 0) return null;

  return (
    <div className="space-y-2">
      <Label>Comodidades Personalizadas</Label>
      <div className="flex flex-wrap gap-2">
        {personalizadas.map((comodidade: string) => (
          <Badge key={comodidade} variant="secondary" className="flex items-center gap-1 pr-1">
            {comodidade}
            <button
              type="button"
              onClick={() => {
                const current = form.getValues('comodidades') || [];
                form.setValue('comodidades', current.filter((c: string) => c !== comodidade));
              }}
              className="ml-1 rounded-full p-0.5 hover:bg-destructive/20 transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
});
ComodidadesPersonalizadasSection.displayName = 'ComodidadesPersonalizadasSection';

export const RanchoForm = ({ rancho, defaultTipo = 'rancho', onSuccess }: RanchoFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<ImageFile[]>(
    rancho?.rancho_imagens?.map((img: { id: string; url: string; principal: boolean; alt_text?: string; ordem?: number }, index: number) => ({
      id: img.id,
      url: img.url,
      principal: img.principal,
      alt_text: img.alt_text || '',
      ordem: img.ordem || index,
    })) || []
  );

  const form = useForm<RanchoFormData>({
    resolver: zodResolver(ranchoSchema),
    defaultValues: {
      tipo: rancho ? getRanchoTipo(rancho) : defaultTipo,
      nome: rancho?.nome || '',
      nome_en: rancho?.nome_en || '',
      slug: rancho?.slug || '',
      descricao: rancho?.descricao || '',
      descricao_en: rancho?.descricao_en || '',
      localizacao: rancho?.localizacao || '',
      localizacao_en: rancho?.localizacao_en || '',
      capacidade: rancho?.capacidade || 2,
      quartos: rancho?.quartos || 0,
      banheiros: rancho?.banheiros || 0,
      area: rancho?.area || undefined,
      preco: rancho?.preco ? Number(rancho.preco) : 0,
      rating: rancho?.rating ? Number(rancho.rating) : 5.0,
      disponivel: rancho?.disponivel ?? true,
      destaque: rancho?.destaque ?? false,
      comodidades: rancho?.comodidades || [],
      comodidadeCustom: '',
      telefone_whatsapp: rancho?.telefone_whatsapp || '',
      mensagem_whatsapp: rancho?.mensagem_whatsapp || '',
      typebot_url: rancho?.typebot_url || '',
      texto_botao_whatsapp: rancho?.texto_botao_whatsapp || '',
      video_youtube: rancho?.video_youtube || '',
      google_calendar_url: rancho?.google_calendar_url || '',
      tracking_code: rancho?.tracking_code || '',
      latitude: rancho?.latitude?.toString() || '',
      longitude: rancho?.longitude?.toString() || '',
      endereco_completo: rancho?.endereco_completo || '',
    },
  });

  const generateSlug = (nome: string) => {
    return nome
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const onSubmit = async (data: RanchoFormData) => {
    if (images.length === 0) {
      toast.error('Adicione pelo menos uma imagem');
      return;
    }

    setIsSubmitting(true);

    try {
      // Adicionar comodidade customizada se existir (e não estiver duplicada)
      const comodidadesFinal = [...data.comodidades];
      if (data.comodidadeCustom?.trim() && !comodidadesFinal.includes(data.comodidadeCustom.trim())) {
        comodidadesFinal.push(data.comodidadeCustom.trim());
      }

      const ranchoData = {
        nome: data.nome,
        nome_en: data.nome_en || null,
        slug: data.slug,
        descricao: data.descricao || null,
        descricao_en: data.descricao_en || null,
        localizacao: data.localizacao,
        localizacao_en: data.localizacao_en || null,
        capacidade: data.capacidade,
        quartos: data.quartos,
        banheiros: data.banheiros,
        area: data.area || null,
        preco: data.preco,
        rating: data.rating,
        disponivel: data.disponivel,
        destaque: data.destaque,
        comodidades: comodidadesFinal,
        caracteristicas: mergeRanchoTipoInCaracteristicas(rancho?.caracteristicas, data.tipo),
        telefone_whatsapp: data.telefone_whatsapp || null,
        mensagem_whatsapp: data.mensagem_whatsapp || null,
        typebot_url: data.typebot_url || null,
        texto_botao_whatsapp: data.texto_botao_whatsapp || null,
        video_youtube: data.video_youtube || null,
        google_calendar_url: data.google_calendar_url || null,
        tracking_code: data.tracking_code || null,
        latitude: data.latitude && data.latitude.trim() !== '' ? parseFloat(data.latitude) : null,
        longitude: data.longitude && data.longitude.trim() !== '' ? parseFloat(data.longitude) : null,
        endereco_completo: data.endereco_completo || null,
      };

      let ranchoId = rancho?.id;

      if (rancho) {
        // Update
        const { error } = await supabase
          .from('ranchos')
          .update(ranchoData)
          .eq('id', rancho.id);

        if (error) throw error;
      } else {
        // Create
        const { data: newRancho, error } = await supabase
          .from('ranchos')
          .insert(ranchoData)
          .select()
          .single();

        if (error) throw error;
        ranchoId = newRancho.id;
      }

      // Handle images
      const imagesToUpload = images.filter((img) => img.file);
      const existingImages = images.filter((img) => !img.file);

      // Upload new images
      for (const image of imagesToUpload) {
        const fileExt = image.file!.name.split('.').pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        const filePath = `${ranchoId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('ranchos')
          .upload(filePath, image.file!, { cacheControl: '31536000', upsert: true });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('ranchos')
          .getPublicUrl(filePath);

        const { error: insertError } = await supabase
          .from('rancho_imagens')
          .insert({
            rancho_id: ranchoId,
            url: publicUrl,
            principal: image.principal,
            alt_text: image.alt_text || null,
            ordem: image.ordem,
          });

        if (insertError) throw insertError;
      }

      // Update existing images
      for (const image of existingImages) {
        const { error: updateError } = await supabase
          .from('rancho_imagens')
          .update({
            principal: image.principal,
            alt_text: image.alt_text || null,
            ordem: image.ordem,
          })
          .eq('id', image.id);

        if (updateError) throw updateError;
      }

      // Delete removed images
      if (rancho) {
        const existingImageIds = existingImages.map((img) => img.id);
        const originalImageIds = rancho.rancho_imagens?.map((img: { id: string }) => img.id) || [];
        const deletedImageIds = originalImageIds.filter(
          (id: string) => !existingImageIds.includes(id)
        );

        if (deletedImageIds.length > 0) {
          const imagesToDelete = rancho.rancho_imagens?.filter((img: { id: string; url: string }) =>
            deletedImageIds.includes(img.id)
          ) || [];

          for (const img of imagesToDelete) {
            const urlParts = img.url.split('/');
            const path = `${urlParts[urlParts.length - 2]}/${urlParts[urlParts.length - 1]}`;
            await supabase.storage.from('ranchos').remove([path]);
          }

          await supabase
            .from('rancho_imagens')
            .delete()
            .in('id', deletedImageIds);
        }
      }

      // Invalida cache para refletir as mudanças imediatamente
      invalidateCacheByPrefix('rancho');
      invalidateCacheByPrefix('ranchos');

      onSuccess(data.tipo);
    } catch (error) {
      console.error('Error saving rancho:', error);
      toast.error('Erro ao salvar rancho');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Tabs defaultValue="basico" className="w-full">
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-5 h-auto gap-1">
            <TabsTrigger value="basico" className="text-xs sm:text-sm">Básico</TabsTrigger>
            <TabsTrigger value="estrutura" className="text-xs sm:text-sm">Estrutura</TabsTrigger>
            <TabsTrigger value="comodidades" className="text-xs sm:text-sm">Comodidades</TabsTrigger>
            <TabsTrigger value="midia" className="text-xs sm:text-sm">Mídia</TabsTrigger>
            <TabsTrigger value="imagens" className="text-xs sm:text-sm">Imagens</TabsTrigger>
          </TabsList>

          <TabsContent value="basico" className="space-y-4 mt-6">
            <FormField
              control={form.control}
              name="tipo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Hospedagem *</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-2 gap-3 max-w-md">
                      <button
                        type="button"
                        onClick={() => field.onChange('rancho')}
                        className={`rounded-lg border px-4 py-2.5 text-sm font-medium text-left transition-colors ${
                          field.value === 'rancho'
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border bg-background text-muted-foreground hover:bg-muted'
                        }`}
                      >
                        Rancho
                        <span className="block text-xs font-normal opacity-80">
                          Exibe na seção Ranchos
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => field.onChange('pousada')}
                        className={`rounded-lg border px-4 py-2.5 text-sm font-medium text-left transition-colors ${
                          field.value === 'pousada'
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border bg-background text-muted-foreground hover:bg-muted'
                        }`}
                      >
                        Pousada
                        <span className="block text-xs font-normal opacity-80">
                          Exibe na seção Pousadas
                        </span>
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="nome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome (Português) *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          if (!rancho) {
                            form.setValue('slug', generateSlug(e.target.value));
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nome_en"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome (Inglês) - Opcional</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ''} placeholder="Rancho Name in English" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug *</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormDescription>URL amigável (gerado automaticamente)</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="descricao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição (Português)</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={4} placeholder="Descreva o rancho em português" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="descricao_en"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição (Inglês) - Opcional</FormLabel>
                    <FormControl>
                      <Textarea {...field} value={field.value || ''} rows={4} placeholder="Describe the rancho in English" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <LocationFieldWithTags control={form.control} />
          </TabsContent>

          <TabsContent value="estrutura" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="capacidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacidade (pessoas) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="quartos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quartos *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="banheiros"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Banheiros *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="area"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Área (m²)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        value={field.value || ''}
                        onChange={(e) =>
                          field.onChange(e.target.value ? Number(e.target.value) : undefined)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="preco"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço por Diária (R$) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rating (0-5)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-6 pt-4">
              <FormField
                control={form.control}
                name="disponivel"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">Disponível</FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="destaque"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">Destaque</FormLabel>
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>

          <TabsContent value="comodidades" className="space-y-4 mt-6">
            <FormField
              control={form.control}
              name="comodidades"
              render={() => (
                <FormItem>
                  <FormLabel>Comodidades Disponíveis</FormLabel>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                    {COMODIDADES_PADRAO.map((comodidade) => (
                      <FormField
                        key={comodidade}
                        control={form.control}
                        name="comodidades"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(comodidade)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  field.onChange(
                                    checked
                                      ? [...current, comodidade]
                                      : current.filter((val) => val !== comodidade)
                                  );
                                }}
                              />
                            </FormControl>
                            <Label className="!mt-0 font-normal cursor-pointer">
                              {comodidade}
                            </Label>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <ComodidadesPersonalizadasSection form={form} />

            <FormField
              control={form.control}
              name="comodidadeCustom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adicionar Nova Comodidade</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input {...field} placeholder="Ex: Freezer para iscas" />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        const value = field.value?.trim();
                        if (value) {
                          const current = form.getValues('comodidades') || [];
                          if (!current.includes(value)) {
                            form.setValue('comodidades', [...current, value]);
                          }
                          form.setValue('comodidadeCustom', '');
                        }
                      }}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <FormDescription>Digite e clique no + para adicionar</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="midia" className="space-y-4 mt-6">
            <FormField
              control={form.control}
              name="telefone_whatsapp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Telefone WhatsApp</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="5531999999999" />
                  </FormControl>
                  <FormDescription>
                    Apenas números, com DDI e DDD (Ex: 5531999999999)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mensagem_whatsapp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mensagem Personalizada do WhatsApp</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder="Olá! Gostaria de fazer uma reserva no {nome} ({localizacao})."
                    />
                  </FormControl>
                  <FormDescription>
                    Use <code className="bg-muted px-1 rounded">{'{nome}'}</code> e <code className="bg-muted px-1 rounded">{'{localizacao}'}</code> como variáveis dinâmicas.
                    Se vazio, usa mensagem padrão.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="typebot_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL do Typebot</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://typebot.co/seu-bot" />
                  </FormControl>
                  <FormDescription>
                    Se preenchido, os usuários serão redirecionados para o Typebot ao invés do WhatsApp direto.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="texto_botao_whatsapp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Texto do Botão de Reserva</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Ex: Reservar via WhatsApp" />
                  </FormControl>
                  <FormDescription>
                    Personalize o texto do botão de reserva na página do rancho (Deixe vazio para usar o padrão).
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="video_youtube"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vídeo YouTube (Shorts)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://youtube.com/shorts/..." />
                  </FormControl>
                  <FormDescription>
                    Cole o link completo do YouTube Shorts
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="google_calendar_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Google Calendar (URL Pública)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://calendar.google.com/calendar/embed?src=..." />
                  </FormControl>
                  <FormDescription>
                    Cole a URL pública do Google Calendar para exibir disponibilidade
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <CoordenadasHelper
              onCoordenadasExtraidas={(latitude, longitude) => {
                form.setValue('latitude', latitude.toString());
                form.setValue('longitude', longitude.toString());
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="-16.12345" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="longitude"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Longitude</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="-45.67890" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="endereco_completo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço Completo</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} placeholder="Endereço completo para exibição" />
                  </FormControl>
                  <FormDescription>
                    Obtenha as coordenadas em: <a href="https://www.google.com.br/maps" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google Maps</a> (clique com botão direito no mapa)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="tracking_code"
              render={({ field }) => (
                <FormItem>
                  <Label>Código de Tracking (Pixel/Analytics)</Label>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Cole o código de tracking específico para este rancho"
                      rows={6}
                      className="font-mono text-sm"
                    />
                  </FormControl>
                  <FormDescription>
                    Código específico de tracking apenas para a página deste rancho (opcional)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="imagens" className="space-y-4 mt-6">
            <ImageUploader images={images} onChange={setImages} />
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-4 pt-6 border-t">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {rancho
              ? form.watch('tipo') === 'pousada'
                ? 'Atualizar Pousada'
                : 'Atualizar Rancho'
              : form.watch('tipo') === 'pousada'
                ? 'Criar Pousada'
                : 'Criar Rancho'}
          </Button>
        </div>
      </form>
    </Form>
  );
};
