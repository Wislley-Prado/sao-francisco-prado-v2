import { supabase } from '@/integrations/supabase/client';
import { getRanchoTipo } from '@/lib/ranchoCategory';
import { getCurrentLunarPhase } from '@/lib/lunarEphemeris';
import { SITE_CONFIG } from '@/lib/constants';

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

interface ModelContextApi {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  provideContext?: (ctx: { tools: WebMcpToolDefinition[] }) => void;
}

declare global {
  interface Navigator {
    modelContext?: ModelContextApi;
  }
  interface Document {
    modelContext?: ModelContextApi;
  }
}

declare module 'react' {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
  }
}

let registered = false;

const registerOnTarget = (mc: ModelContextApi | undefined, tools: WebMcpToolDefinition[]) => {
  if (!mc || typeof mc.registerTool !== 'function') return false;
  for (const tool of tools) {
    try {
      mc.registerTool(tool);
    } catch {
      // Ignora caso o agente já tenha registrado a ferramenta
    }
  }
  return true;
};

const registerAllTools = (): void => {
  if (registered) return;
  const navMc = typeof navigator !== 'undefined' ? navigator.modelContext : undefined;
  const docMc = typeof document !== 'undefined' ? document.modelContext : undefined;
  if (!navMc?.registerTool && !docMc?.registerTool) return;

  registered = true;

  const tools: WebMcpToolDefinition[] = [
    {
      name: 'buscar_hospedagens',
      description:
        'Lista ranchos e pousadas disponíveis para aluguel no Rio São Francisco e região de Três Marias/MG.',
      inputSchema: {
        type: 'object',
        properties: {
          tipo: {
            type: 'string',
            enum: ['todos', 'rancho', 'pousada'],
            description: 'Filtrar por rancho, pousada ou todos.',
          },
        },
      },
      execute: async (args) => {
        const filtro = typeof args?.tipo === 'string' ? args.tipo : 'todos';
        const { data, error } = await supabase
          .from('ranchos')
          .select('nome, slug, localizacao, preco, capacidade, quartos, caracteristicas')
          .eq('disponivel', true)
          .order('destaque', { ascending: false });

        if (error) return { error: error.message };

        return (data || [])
          .map((item) => {
            const tipo = getRanchoTipo(item);
            return {
              tipo,
              nome: item.nome,
              localizacao: item.localizacao,
              preco_diaria: Number(item.preco),
              capacidade_pessoas: item.capacidade,
              quartos: item.quartos,
              url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/${tipo}/${item.slug}`,
            };
          })
          .filter((item) => filtro === 'todos' || item.tipo === filtro);
      },
    },
    {
      name: 'listar_pacotes_pesca',
      description:
        'Lista os pacotes de pesca esportiva ativos (tudo incluso) com preços, duração e links oficiais no PradoAqui.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        const { data, error } = await supabase
          .from('pacotes')
          .select('nome, slug, duracao, pessoas, preco, inclusos')
          .eq('ativo', true)
          .order('destaque', { ascending: false });

        if (error) return { error: error.message };

        return (data || []).map((p) => ({
          nome: p.nome,
          duracao: p.duracao,
          pessoas: p.pessoas,
          preco: Number(p.preco),
          inclusos: p.inclusos || [],
          url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/pacote/${p.slug}`,
        }));
      },
    },
    {
      name: 'consultar_nivel_represa',
      description:
        'Retorna o nível atual (cota), volume útil %, afluência e defluência da Represa de Três Marias (CEMIG).',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        const { data, error } = await supabase
          .from('dam_data')
          .select('nivel_atual, volume_util_percentual, afluencia, defluencia, data_atualizacao')
          .eq('id', 1)
          .maybeSingle();

        if (error) return { error: error.message };

        return {
          ...data,
          url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/nivel-da-represa`,
        };
      },
    },
    {
      name: 'consultar_calendario_lunar',
      description:
        'Consulta a fase da lua atual, iluminação e próximas fases para planejamento de pesca no Rio São Francisco.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => {
        const lunar = getCurrentLunarPhase(new Date());
        return {
          ...(lunar || {}),
          url: `${SITE_CONFIG.PRODUCTION_DOMAIN}/calendario-de-pesca`,
        };
      },
    },
  ];

  registerOnTarget(navMc, tools);
  registerOnTarget(docMc, tools);
};

/**
 * Registra ferramentas públicas somente-leitura para agentes no navegador via WebMCP
 * imediatamente, em DOMContentLoaded e em load.
 */
export const initWebMcpTools = (): void => {
  registerAllTools();
  if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', registerAllTools);
    window.addEventListener('load', registerAllTools);
  }
};
