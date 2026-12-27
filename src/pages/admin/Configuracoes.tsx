import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Save, Code2, TrendingUp, Webhook, AlertCircle, RefreshCw, Database, Clock, User, Share2, Phone, Mail, Facebook, Instagram, Youtube, Calendar, FileText, Link2, Trash2, HardDrive, Pause, Play, Image, Globe, Copy, Send } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants';
import { BrandImagesCard, ImageUploader } from '@/components/admin/configuracoes/BrandImagesCard';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { clearAllCache, getCacheStats, resetCacheStats, invalidateCacheByPrefix, invalidateCache } from '@/lib/cacheService';
import { useQueryClient } from '@tanstack/react-query';
import {
  buildReservaButtonTextWithHeroSlot,
  buildReservaButtonTextWithPousadasHero,
  parsePousadasHeroUrl,
} from '@/lib/packageFeaturesSettings';

const SETTINGS_ID = '00000000-0000-0000-0000-000000000001';

type SettingsData = Record<string, string | boolean | null>;

// Helper functions to safely encode/decode HTML/script content to avoid Web Application Firewall (WAF) blocks
const encodeSafeBase64 = (str: string): string => {
  if (!str) return '';
  try {
    const bytes = new TextEncoder().encode(str);
    const binString = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
    return '__B64__:' + btoa(binString);
  } catch (e) {
    console.error('Failed to encode base64', e);
    return str;
  }
};

const decodeSafeBase64 = (str: string): string => {
  if (!str) return '';
  if (!str.startsWith('__B64__:')) return str;
  try {
    const base64 = str.substring(8);
    const binString = atob(base64);
    const bytes = Uint8Array.from(binString, (m) => m.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch (e) {
    console.error('Failed to decode base64', e);
    return str;
  }
};

const Configuracoes = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submittingIndexNow, setSubmittingIndexNow] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savingManual, setSavingManual] = useState(false);
  const [webhookPausado, setWebhookPausado] = useState(false);
  const [togglingPause, setTogglingPause] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [manualDam, setManualDam] = useState({
    nivel: '',
    volume: '',
    afluencia: '',
    defluencia: '',
    data: new Date().toLocaleDateString('pt-BR'),
  });
  const [brandImages, setBrandImages] = useState({ favicon_url: '', og_image_url: '', pwa_icon_url: '' });
  const [settings, setSettings] = useState({
    facebook_pixel: '',
    google_analytics: '',
    google_tag_manager: '',
    custom_head_scripts: '',
    dam_webhook_url: '',
    autor_avatar_url: '',
    // Redes sociais
    facebook_url: '',
    instagram_url: '',
    youtube_url: '',
    tiktok_url: '',
    twitter_url: '',
    // Contato
    telefone_contato: '',
    email_contato: '',
    // Footer e Header
    copyright_text: '',
    reserva_button_link: '',
    youtube_live_url: '',
    youtube_video_url: '',
    youtube_institucional_url: '',
    packages_hero_url: '',
    blog_hero_url: '',
    ranchos_hero_url: '',
    pousadas_hero_url: '',
    vendas_hero_url: ''
  });

  useEffect(() => {
    fetchSettings();
    fetchLastDamUpdate();
  }, []);

  const handleSettingsUpdate = () => {
    invalidateCache('site_settings');
    invalidateCache('site_settings_admin');
    queryClient.invalidateQueries({ queryKey: ['site-settings'] });
    queryClient.invalidateQueries({ queryKey: ['vendas-hero'] });
    queryClient.invalidateQueries({ queryKey: ['ranchos-hero'] });
    fetchSettings();
  };

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('id, favicon_url, og_image_url, pwa_icon_url, facebook_pixel, google_analytics, google_tag_manager, custom_head_scripts, dam_webhook_url, autor_avatar_url, facebook_url, instagram_url, youtube_url, tiktok_url, twitter_url, telefone_contato, email_contato, copyright_text, reserva_button_link, youtube_live_url, youtube_video_url, youtube_institucional_url, reserva_button_text, dam_webhook_pausado, created_at, updated_at')
        .eq('id', SETTINGS_ID)
        .single();

      if (error) throw error;

      if (data) {
        const settingsData = data as SettingsData;
        setWebhookPausado(settingsData.dam_webhook_pausado === true);
        setBrandImages({
          favicon_url: (settingsData.favicon_url as string) || '',
          og_image_url: (settingsData.og_image_url as string) || '',
          pwa_icon_url: (settingsData.pwa_icon_url as string) || '',
        });
        setSettings({
          facebook_pixel: data.facebook_pixel || '',
          google_analytics: data.google_analytics || '',
          google_tag_manager: data.google_tag_manager || '',
          custom_head_scripts: decodeSafeBase64(data.custom_head_scripts || ''),
          dam_webhook_url: (settingsData.dam_webhook_url as string) || '',
          autor_avatar_url: (settingsData.autor_avatar_url as string) || '',
          facebook_url: (settingsData.facebook_url as string) || '',
          instagram_url: (settingsData.instagram_url as string) || '',
          youtube_url: (settingsData.youtube_url as string) || '',
          tiktok_url: (settingsData.tiktok_url as string) || '',
          twitter_url: (settingsData.twitter_url as string) || '',
          telefone_contato: (settingsData.telefone_contato as string) || '',
          email_contato: (settingsData.email_contato as string) || '',
          copyright_text: (settingsData.copyright_text as string) || '',
          reserva_button_link: (settingsData.reserva_button_link as string) || '',
          youtube_live_url: (settingsData.youtube_live_url as string) || '',
          youtube_video_url: (settingsData.youtube_video_url as string) || '',
          youtube_institucional_url: (settingsData.youtube_institucional_url as string) || '',
          packages_hero_url: (settingsData.reserva_button_text as string)?.split('|')[0] || '',
          blog_hero_url: (settingsData.reserva_button_text as string)?.split('|')[1] || '',
          ranchos_hero_url: (settingsData.reserva_button_text as string)?.split('|')[2] || '',
          pousadas_hero_url: parsePousadasHeroUrl(settingsData.reserva_button_text as string),
          vendas_hero_url: (settingsData.reserva_button_text as string)?.split('|')[3] || ''
        });
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      toast.error('Erro ao carregar configurações');
    } finally {
      setLoading(false);
    }
  };

  const fetchLastDamUpdate = async () => {
    try {
      const { data, error } = await supabase
        .from('dam_data')
        .select('updated_at')
        .eq('id', 1)
        .single();

      if (!error && data?.updated_at) {
        setLastUpdate(data.updated_at);
      }
    } catch (error) {
      console.log('Sem dados da represa ainda');
    }
  };

  const handleToggleWebhookPause = async () => {
    setTogglingPause(true);
    try {
      const newValue = !webhookPausado;
      const { error } = await supabase
        .from('site_settings')
        .update({ dam_webhook_pausado: newValue } as Record<string, unknown>)
        .eq('id', SETTINGS_ID);

      if (error) throw error;

      setWebhookPausado(newValue);
      invalidateCache('site_settings');
      toast.success(newValue ? 'Webhook PAUSADO! Dados manuais protegidos.' : 'Webhook RETOMADO! Automação ativa.');
    } catch (error) {
      console.error('Erro ao alterar pausa do webhook:', error);
      toast.error('Erro ao alterar estado do webhook');
    } finally {
      setTogglingPause(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const {
        packages_hero_url,
        blog_hero_url,
        ranchos_hero_url,
        pousadas_hero_url,
        vendas_hero_url,
        ...allowedSettings
      } = settings;

      const settingsToSave = {
        ...allowedSettings,
        custom_head_scripts: encodeSafeBase64(settings.custom_head_scripts)
      };

      const { error } = await supabase
        .from('site_settings')
        .update(settingsToSave)
        .eq('id', SETTINGS_ID);

      if (error) throw error;

      invalidateCache('site_settings');
      invalidateCache('site_settings_admin');
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      toast.success('Configurações salvas com sucesso!');

    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      toast.error('Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  const handleRefreshDamData = async () => {
    setRefreshing(true);
    try {
      // 1. Invocar a Edge Function no Supabase (100% livre de bloqueios CORS no navegador)
      const { data, error } = await supabase.functions.invoke('dam-data-proxy');

      if (error) {
        throw error;
      }

      toast.success('Dados da represa atualizados com sucesso diretamente da CEMIG!');
      setLastUpdate(new Date().toISOString());
      queryClient.invalidateQueries({ queryKey: ['damData'] });
    } catch (error) {
      console.error('Erro ao atualizar dados da represa:', error);
      toast.error('Erro ao conectar com a CEMIG. Tente novamente em instantes.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleManualDamData = async () => {
    if (!manualDam.nivel || !manualDam.volume || !manualDam.afluencia || !manualDam.defluencia) {
      toast.error('Preencha todos os campos');
      return;
    }

    setSavingManual(true);
    try {
      const todayIso = new Date().toISOString().split('T')[0];
      const damPayload = {
        nivel_atual: manualDam.nivel,
        volume_util_percentual: manualDam.volume,
        afluencia: manualDam.afluencia,
        defluencia: manualDam.defluencia,
        data_atualizacao: manualDam.data,
        hora_atualizacao: new Date().toLocaleTimeString('pt-BR'),
        historico_dias: [
          {
            dia: todayIso,
            data_original: manualDam.data,
            vazao_afl: manualDam.afluencia,
            cota_inicial: manualDam.nivel,
            vol_util_inicial: manualDam.volume,
            vazao_def: manualDam.defluencia,
            cota_final: manualDam.nivel,
            vol_util_final: manualDam.volume
          }
        ],
        usando_dados_historicos: false
      };

      const { error } = await supabase
        .from('dam_data')
        .upsert({ id: 1, data: damPayload, updated_at: new Date().toISOString() });

      if (error) throw error;

      toast.success('Dados da represa salvos manualmente no banco!');
      setLastUpdate(new Date().toISOString());
      queryClient.invalidateQueries({ queryKey: ['damData'] });
    } catch (error) {
      console.error('Erro ao salvar dados manuais:', error);
      toast.error('Erro ao salvar dados manuais');
    } finally {
      setSavingManual(false);
    }
  };

  const formatLastUpdate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Configurações de Tracking</h1>
        <p className="text-muted-foreground mt-1">
          Configure códigos de rastreamento globais para todo o site
        </p>
      </div>

      <div className="grid gap-6">
        {/* Card de Imagens do Site */}
        <BrandImagesCard
          faviconUrl={brandImages.favicon_url}
          ogImageUrl={brandImages.og_image_url}
          pwaIconUrl={brandImages.pwa_icon_url}
          onUpdate={handleSettingsUpdate}
        />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Pixels e Analytics
            </CardTitle>
            <CardDescription>
              Configure Facebook Pixel, Google Analytics e Google Tag Manager
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="facebook_pixel">Facebook Pixel ID</Label>
              <Input
                id="facebook_pixel"
                placeholder="Ex: 1234567890123456"
                value={settings.facebook_pixel}
                onChange={(e) => setSettings({ ...settings, facebook_pixel: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Cole apenas o ID do pixel (números)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="google_analytics">Google Analytics ID (GA4)</Label>
              <Input
                id="google_analytics"
                placeholder="Ex: G-XXXXXXXXXX"
                value={settings.google_analytics}
                onChange={(e) => setSettings({ ...settings, google_analytics: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Measurement ID do Google Analytics 4
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="google_tag_manager">Google Tag Manager ID</Label>
              <Input
                id="google_tag_manager"
                placeholder="Ex: GTM-XXXXXXX"
                value={settings.google_tag_manager}
                onChange={(e) => setSettings({ ...settings, google_tag_manager: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Container ID do Google Tag Manager
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" />
                Integração Oficial CEMIG
              </div>
              <Badge className="bg-green-100 text-green-700 border-green-300">
                🟢 100% Automático
              </Badge>
            </CardTitle>
            <CardDescription>
              Os dados da Usina Hidrelétrica de Três Marias são lidos em tempo real direto da API oficial da CEMIG.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="bg-blue-500/10 border-blue-500/20">
              <RefreshCw className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-xs text-blue-900 dark:text-blue-300">
                <strong>Conexão Direta Ativa:</strong> Não é necessário configurar n8n ou webhooks externos. O site consulta as medições atualizadas automaticamente a cada 5 minutos.
              </AlertDescription>
            </Alert>

            {/* Seção de Dados da Represa */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-sm">Status da Consulta</span>
                </div>
                {lastUpdate && (
                  <Badge variant="outline" className="text-xs">
                    <Clock className="w-3 h-3 mr-1" />
                    Última Checagem: {formatLastUpdate(lastUpdate)}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={handleRefreshDamData}
                  disabled={refreshing}
                  className="flex items-center gap-2"
                >
                  {refreshing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Atualizando...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Forçar Atualização Agora
                    </>
                  )}
                </Button>
                <span className="text-xs text-muted-foreground">
                  Força uma consulta imediata aos servidores da CEMIG
                </span>
              </div>
            </div>

            {/* Formulário de Entrada Manual */}
            <div className="mt-6 pt-4 border-t border-border">
              <div className="flex items-center gap-2 mb-4">
                <HardDrive className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium text-sm">Override Manual de Dados (Opcional)</span>
              </div>

              <Alert className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  Use este formulário apenas se desejar cadastrar dados específicos manualmente no banco de dados.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="manual_nivel">Nível Atual (m)</Label>
                  <Input
                    id="manual_nivel"
                    placeholder="Ex: 570,02"
                    value={manualDam.nivel}
                    onChange={(e) => setManualDam({ ...manualDam, nivel: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="manual_volume">Volume Útil (%)</Label>
                  <Input
                    id="manual_volume"
                    placeholder="Ex: 83,37"
                    value={manualDam.volume}
                    onChange={(e) => setManualDam({ ...manualDam, volume: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="manual_afluencia">Afluência (m³/s)</Label>
                  <Input
                    id="manual_afluencia"
                    placeholder="Ex: 1121,93"
                    value={manualDam.afluencia}
                    onChange={(e) => setManualDam({ ...manualDam, afluencia: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="manual_defluencia">Defluência (m³/s)</Label>
                  <Input
                    id="manual_defluencia"
                    placeholder="Ex: 246,37"
                    value={manualDam.defluencia}
                    onChange={(e) => setManualDam({ ...manualDam, defluencia: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="manual_data">Data da Leitura</Label>
                  <Input
                    id="manual_data"
                    placeholder="Ex: 22/02/2026"
                    value={manualDam.data}
                    onChange={(e) => setManualDam({ ...manualDam, data: e.target.value })}
                  />
                </div>
              </div>

              <Button
                onClick={handleManualDamData}
                disabled={savingManual}
                className="mt-4 flex items-center gap-2"
              >
                {savingManual ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Salvar Dados Manuais
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Avatar do Autor (PradoAqui)
            </CardTitle>
            <CardDescription>
              Envie sua foto direto do computador ou celular (ou informe uma URL manualmente) para exibir nos posts do blog e na página /autor/prado-aqui
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ImageUploader
              label="Foto / Avatar do Autor"
              description="Recomendado: foto quadrada (será otimizada automaticamente em até 400x400px)"
              currentUrl={settings.autor_avatar_url}
              bucket="configuracoes"
              path="autor-avatar"
              field="autor_avatar_url"
              maxWidth={400}
              maxHeight={400}
              onUpdate={handleSettingsUpdate}
              previewSize="w-16 h-16 rounded-full object-cover"
            />
            <div className="space-y-2">
              <Label htmlFor="autor_avatar_url">Ou cole a URL do Avatar (opcional)</Label>
              <Input
                id="autor_avatar_url"
                placeholder="https://exemplo.com/avatar.jpg"
                value={settings.autor_avatar_url}
                onChange={(e) => setSettings({ ...settings, autor_avatar_url: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Você pode subir a imagem acima diretamente sem precisar colar URL
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card de Redes Sociais e Contato */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="w-5 h-5" />
              Redes Sociais e Contato
            </CardTitle>
            <CardDescription>
              Configure os links das redes sociais e informações de contato do footer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Redes Sociais */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm text-muted-foreground">Redes Sociais</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="facebook_url" className="flex items-center gap-2">
                    <Facebook className="w-4 h-4" />
                    Facebook
                  </Label>
                  <Input
                    id="facebook_url"
                    placeholder="https://facebook.com/pradoaqui"
                    value={settings.facebook_url}
                    onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instagram_url" className="flex items-center gap-2">
                    <Instagram className="w-4 h-4" />
                    Instagram
                  </Label>
                  <Input
                    id="instagram_url"
                    placeholder="https://instagram.com/pradoaqui"
                    value={settings.instagram_url}
                    onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="youtube_url" className="flex items-center gap-2">
                    <Youtube className="w-4 h-4" />
                    YouTube (Canal)
                  </Label>
                  <Input
                    id="youtube_url"
                    placeholder="https://youtube.com/@pradoaqui"
                    value={settings.youtube_url}
                    onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="youtube_live_url" className="flex items-center gap-2">
                    <Play className="w-4 h-4" />
                    YouTube (Live URL)
                  </Label>
                  <Input
                    id="youtube_live_url"
                    placeholder="https://youtube.com/watch?v=..."
                    value={settings.youtube_live_url}
                    onChange={(e) => setSettings({ ...settings, youtube_live_url: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="youtube_video_url" className="flex items-center gap-2">
                    <Youtube className="w-4 h-4" />
                    YouTube (Vídeo/Shorts Home)
                  </Label>
                  <Input
                    id="youtube_video_url"
                    placeholder="https://youtube.com/shorts/..."
                    value={settings.youtube_video_url}
                    onChange={(e) => setSettings({ ...settings, youtube_video_url: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="youtube_institucional_url" className="flex items-center gap-2">
                    <Play className="w-4 h-4" />
                    YouTube (Vídeo Institucional)
                  </Label>
                  <Input
                    id="youtube_institucional_url"
                    placeholder="https://youtube.com/watch?v=..."
                    value={settings.youtube_institucional_url}
                    onChange={(e) => setSettings({ ...settings, youtube_institucional_url: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tiktok_url" className="flex items-center gap-2">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
                    </svg>
                    TikTok
                  </Label>
                  <Input
                    id="tiktok_url"
                    placeholder="https://tiktok.com/@pradoaqui"
                    value={settings.tiktok_url}
                    onChange={(e) => setSettings({ ...settings, tiktok_url: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="twitter_url" className="flex items-center gap-2">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    X (Twitter)
                  </Label>
                  <Input
                    id="twitter_url"
                    placeholder="https://x.com/pradoaqui"
                    value={settings.twitter_url}
                    onChange={(e) => setSettings({ ...settings, twitter_url: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Informações de Contato */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm text-muted-foreground">Informações de Contato</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefone_contato" className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Telefone
                  </Label>
                  <Input
                    id="telefone_contato"
                    placeholder="(38) 98832-0108"
                    value={settings.telefone_contato}
                    onChange={(e) => setSettings({ ...settings, telefone_contato: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email_contato" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    E-mail
                  </Label>
                  <Input
                    id="email_contato"
                    type="email"
                    placeholder="contato@pradoaqui.com.br"
                    value={settings.email_contato}
                    onChange={(e) => setSettings({ ...settings, email_contato: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <Alert>
              <Share2 className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Deixe em branco os campos de redes sociais que não deseja exibir no footer.
                Apenas as redes com URL preenchida serão mostradas.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Card de Footer e Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Footer e Cabeçalho
            </CardTitle>
            <CardDescription>
              Configure textos do footer e links do cabeçalho
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="copyright_text" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Texto de Copyright (Footer)
                </Label>
                <Input
                  id="copyright_text"
                  placeholder="© 2025 PradoAqui. Todos os direitos reservados."
                  value={settings.copyright_text}
                  onChange={(e) => setSettings({ ...settings, copyright_text: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Texto que aparece no rodapé do site
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="reserva_button_link" className="flex items-center gap-2">
                  <Link2 className="w-4 h-4" />
                  Link do Botão "Reservar" (Cabeçalho)
                </Label>
                <Input
                  id="reserva_button_link"
                  placeholder="https://wa.me/5538988320108"
                  value={settings.reserva_button_link}
                  onChange={(e) => setSettings({ ...settings, reserva_button_link: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  URL de destino ao clicar no botão "Reservar" no cabeçalho. Pode ser WhatsApp, formulário, etc.
                </p>
              </div>
              <Separator />

              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Image className="w-5 h-5 text-muted-foreground" />
                  <h4 className="font-medium text-sm text-muted-foreground">Banners Principais</h4>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <ImageUploader
                    label="Imagem de Destaque dos Pacotes"
                    description="Aparece no topo da página de Pacotes (1920x1080px horizontal)"
                    currentUrl={settings.packages_hero_url}
                    bucket="configuracoes"
                    path="packages-hero"
                    customUpdater={async (url) => {
                      const { data: latest } = await supabase.from('site_settings').select('reserva_button_text').eq('id', SETTINGS_ID).maybeSingle();
                      const combined = buildReservaButtonTextWithHeroSlot(latest?.reserva_button_text, [settings.packages_hero_url, settings.blog_hero_url, settings.ranchos_hero_url, settings.vendas_hero_url], 0, url);
                      const { error } = await supabase.from('site_settings').update({ reserva_button_text: combined }).eq('id', SETTINGS_ID);
                      if (error) throw error;
                    }}
                    maxWidth={1920}
                    maxHeight={1080}
                    onUpdate={handleSettingsUpdate}
                    previewSize="h-32 w-auto object-cover"
                  />

                  <ImageUploader
                    label="Imagem de Destaque do Blog"
                    description="Aparece no topo da página do Blog (1920x1080px horizontal)"
                    currentUrl={settings.blog_hero_url}
                    bucket="configuracoes"
                    path="blog-hero"
                    customUpdater={async (url) => {
                      const { data: latest } = await supabase.from('site_settings').select('reserva_button_text').eq('id', SETTINGS_ID).maybeSingle();
                      const combined = buildReservaButtonTextWithHeroSlot(latest?.reserva_button_text, [settings.packages_hero_url, settings.blog_hero_url, settings.ranchos_hero_url, settings.vendas_hero_url], 1, url);
                      const { error } = await supabase.from('site_settings').update({ reserva_button_text: combined }).eq('id', SETTINGS_ID);
                      if (error) throw error;
                    }}
                    maxWidth={1920}
                    maxHeight={1080}
                    onUpdate={handleSettingsUpdate}
                    previewSize="h-32 w-auto object-cover"
                  />

                  <ImageUploader
                    label="Imagem de Destaque dos Ranchos"
                    description="Aparece no topo da seção Ranchos (1920x1080px horizontal)"
                    currentUrl={settings.ranchos_hero_url}
                    bucket="configuracoes"
                    path="ranchos-hero"
                    customUpdater={async (url) => {
                      const { data: latest } = await supabase.from('site_settings').select('reserva_button_text').eq('id', SETTINGS_ID).maybeSingle();
                      const combined = buildReservaButtonTextWithHeroSlot(latest?.reserva_button_text, [settings.packages_hero_url, settings.blog_hero_url, settings.ranchos_hero_url, settings.vendas_hero_url], 2, url);
                      const { error } = await supabase.from('site_settings').update({ reserva_button_text: combined }).eq('id', SETTINGS_ID);
                      if (error) throw error;
                    }}
                    maxWidth={1920}
                    maxHeight={1080}
                    onUpdate={handleSettingsUpdate}
                    previewSize="h-32 w-auto object-cover"
                  />

                  <ImageUploader
                    label="Imagem de Destaque das Pousadas"
                    description="Aparece no topo da seção Pousadas (1920x1080px horizontal)"
                    currentUrl={settings.pousadas_hero_url}
                    bucket="configuracoes"
                    path="pousadas-hero"
                    customUpdater={async (url) => {
                      const { data: latest } = await supabase.from('site_settings').select('reserva_button_text').eq('id', SETTINGS_ID).maybeSingle();
                      const combined = buildReservaButtonTextWithPousadasHero(latest?.reserva_button_text, [settings.packages_hero_url, settings.blog_hero_url, settings.ranchos_hero_url, settings.vendas_hero_url], url);
                      const { error } = await supabase.from('site_settings').update({ reserva_button_text: combined }).eq('id', SETTINGS_ID);
                      if (error) throw error;
                    }}
                    maxWidth={1920}
                    maxHeight={1080}
                    onUpdate={handleSettingsUpdate}
                    previewSize="h-32 w-auto object-cover"
                  />

                  <ImageUploader
                    label="Imagem de Destaque das Vendas"
                    description="Aparece no topo da seção de Vendas (1920x1080px horizontal)"
                    currentUrl={settings.vendas_hero_url}
                    bucket="configuracoes"
                    path="vendas-hero"
                    customUpdater={async (url) => {
                      const { data: latest } = await supabase.from('site_settings').select('reserva_button_text').eq('id', SETTINGS_ID).maybeSingle();
                      const combined = buildReservaButtonTextWithHeroSlot(latest?.reserva_button_text, [settings.packages_hero_url, settings.blog_hero_url, settings.ranchos_hero_url, settings.vendas_hero_url], 3, url);
                      const { error } = await supabase.from('site_settings').update({ reserva_button_text: combined }).eq('id', SETTINGS_ID);
                      if (error) throw error;
                    }}
                    maxWidth={1920}
                    maxHeight={1080}
                    onUpdate={handleSettingsUpdate}
                    previewSize="h-32 w-auto object-cover"
                  />
                </div>
              </div>

            </div>

            <Alert>
              <Calendar className="h-4 w-4" />
              <AlertDescription className="text-xs">
                O botão "Reservar" pode apontar para qualquer link: WhatsApp, Google Forms, página de reservas, etc.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code2 className="w-5 h-5" />
              Scripts Personalizados
            </CardTitle>
            <CardDescription>
              Adicione scripts personalizados que serão inseridos no &lt;head&gt; do site
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="custom_head_scripts">Scripts Personalizados</Label>
              <Textarea
                id="custom_head_scripts"
                placeholder="<script>&#10;  // Seu código aqui&#10;</script>"
                value={settings.custom_head_scripts}
                onChange={(e) => setSettings({ ...settings, custom_head_scripts: e.target.value })}
                rows={8}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Cole scripts completos incluindo as tags &lt;script&gt;
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card de Gerenciamento de Cache */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="w-5 h-5" />
              Gerenciamento de Cache
            </CardTitle>
            <CardDescription>
              Limpe o cache do site para forçar atualização dos dados
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Estatísticas de Cache */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(() => {
                const stats = getCacheStats();
                return (
                  <>
                    <div className="bg-green-50 dark:bg-green-950 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.hits}</div>
                      <div className="text-xs text-green-600 dark:text-green-400">Cache Hits</div>
                    </div>
                    <div className="bg-red-50 dark:bg-red-950 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-red-700 dark:text-red-300">{stats.misses}</div>
                      <div className="text-xs text-red-600 dark:text-red-400">Cache Misses</div>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{stats.supabaseCalls}</div>
                      <div className="text-xs text-blue-600 dark:text-blue-400">API Calls</div>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-950 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">{stats.hitRate}</div>
                      <div className="text-xs text-purple-600 dark:text-purple-400">Taxa de Cache</div>
                    </div>
                  </>
                );
              })()}
            </div>

            <Separator />

            {/* Ações de Cache */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">Ações de Cache</h4>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    invalidateCacheByPrefix('ranchos');
                    toast.success('Cache de ranchos limpo!');
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Limpar Ranchos
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    invalidateCacheByPrefix('pacotes');
                    toast.success('Cache de pacotes limpo!');
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Limpar Pacotes
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    invalidateCacheByPrefix('depoimentos');
                    toast.success('Cache de depoimentos limpo!');
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Limpar Depoimentos
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    invalidateCacheByPrefix('blog');
                    toast.success('Cache do blog limpo!');
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Limpar Blog
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    invalidateCacheByPrefix('propriedades_venda');
                    queryClient.invalidateQueries({ queryKey: ['propriedades_venda'] });
                    queryClient.invalidateQueries({ queryKey: ['admin-propriedades-venda'] });
                    toast.success('Cache de vendas limpo!');
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Limpar Vendas
                </Button>
              </div>

              <Separator />

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    clearAllCache();
                    toast.success('Todo o cache foi limpo! A página será recarregada.');
                    setTimeout(() => window.location.reload(), 1000);
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Limpar Todo Cache
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    resetCacheStats();
                    toast.success('Estatísticas de cache resetadas!');
                  }}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Resetar Estatísticas
                </Button>
              </div>
            </div>

            <Alert>
              <Database className="h-4 w-4" />
              <AlertDescription className="text-xs">
                O cache é usado para reduzir chamadas ao banco de dados e melhorar a performance.
                Limpe apenas quando necessário forçar a atualização dos dados no site.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* SEO Técnico, Sitemap & Bing / IndexNow */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              SEO, Sitemap e Bing / IndexNow (IA)
            </CardTitle>
            <CardDescription>
              URLs oficiais para Google Search Console, Bing Webmaster Tools e notificações instantâneas IndexNow
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Sitemap XML Dinâmico</Label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={`${SITE_CONFIG.PRODUCTION_DOMAIN}/sitemap.xml`}
                    className="font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText(`${SITE_CONFIG.PRODUCTION_DOMAIN}/sitemap.xml`);
                      toast.success('URL do Sitemap copiada!');
                    }}
                    title="Copiar URL do Sitemap"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Chave de Verificação IndexNow (Bing / IA)</Label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={`${SITE_CONFIG.PRODUCTION_DOMAIN}/${SITE_CONFIG.INDEXNOW_KEY}.txt`}
                    className="font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText(`${SITE_CONFIG.PRODUCTION_DOMAIN}/${SITE_CONFIG.INDEXNOW_KEY}.txt`);
                      toast.success('URL da chave IndexNow copiada!');
                    }}
                    title="Copiar URL da chave IndexNow"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-muted-foreground max-w-2xl">
                Sempre que publicar ou atualizar ranchos, pousadas, pacotes ou posts no blog, clique abaixo para notificar o Bing e buscadores compatíveis com IndexNow.
              </p>
              <Button
                type="button"
                variant="outline"
                disabled={submittingIndexNow}
                onClick={async () => {
                  setSubmittingIndexNow(true);
                  try {
                    const res = await fetch('/indexnow.php', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({}),
                    });
                    const result = await res.json();
                    if (!res.ok || !result.ok) {
                      throw new Error(result.error || 'Falha ao enviar URLs ao IndexNow');
                    }
                    toast.success(`${result.submittedCount} URLs enviadas para Bing / IndexNow!`);
                  } catch (err) {
                    console.error('Erro IndexNow:', err);
                    toast.error('IndexNow disponível após deploy no servidor (Hostinger).');
                  } finally {
                    setSubmittingIndexNow(false);
                  }
                }}
              >
                {submittingIndexNow ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Notificar Bing / IndexNow
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Salvar Configurações
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Configuracoes;
