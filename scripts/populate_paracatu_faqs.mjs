import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('VITE_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não definidos no .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const PARACATU_FAQS = [
  {
    ordem: 1,
    pergunta: 'O que realmente está incluído no pacote "Tudo Incluso"? Tem alguma taxa surpresa?',
    resposta:
      'O pacote fecha o essencial da sua viagem sem cobranças ocultas no final: hospedagem em rancho exclusivo, alimentação completa (café da manhã, almoço ribeirinho e jantar/churrasco), barco, motor abastecido, piloteiro experiente, gelo e iscas previstas no roteiro. Qualquer item opcional ou bebida fora do combinado é informado por escrito antes da reserva.',
  },
  {
    ordem: 2,
    pergunta: 'Quantos pescadores vão por barco? O barco é exclusivo do nosso grupo?',
    resposta:
      'Trabalhamos preferencialmente com duplas por barco (2 pescadores + 1 piloteiro) para garantir conforto, segurança nos arremessos e espaço para a tralha. Não misturamos estranhos no mesmo barco nem no mesmo rancho sem o consentimento prévio do seu grupo.',
  },
  {
    ordem: 3,
    pergunta: 'Os piloteiros são apenas condutores de barco ou realmente conhecem os pontos de pesca?',
    resposta:
      'Nossos piloteiros são nativos da região e especialistas nos rios São Francisco e Paracatu. Eles conhecem a leitura do rio, os poços ativos de acordo com o nível da água e sabem posicionar o barco corretamente tanto para pesca de rodada/espera quanto para pincho com isca artificial.',
  },
  {
    ordem: 4,
    pergunta: 'O rancho fica longe dos pontos de pesca? Perdemos muito tempo navegando?',
    resposta:
      'O rancho fica pé na água, estrategicamente posicionado próximo aos principais poços e estruturas produtivas. Você sai do pier já dentro da área de pesca, aproveitando muito mais tempo com a isca na água e menos tempo deslocando.',
  },
  {
    ordem: 5,
    pergunta: 'Como é a estrutura do rancho, a higiene da cozinha e a conservação dos alimentos?',
    resposta:
      'O rancho passa por vistoria e higienização completa antes de cada entrada. Contamos com suítes climatizadas com ar-condicionado, freezers revisados, cozinha equipada e preparo rigoroso das refeições com água tratada e gelo de procedência controlada.',
  },
  {
    ordem: 6,
    pergunta: 'E se o tempo virar, chover ou o rio repicar durante os dias do pacote?',
    resposta:
      'A pesca esportiva depende da natureza, por isso trabalhamos com transparência: nossos guias conhecem trechos abrigados, afluentes e remansos que continuam produtivos mesmo com mudança climática. Além disso, o rancho oferece área gourmet completa e lazer para o grupo aproveitar com conforto.',
  },
  {
    ordem: 7,
    pergunta: 'Como tenho segurança de que a reserva é real e não corro risco de golpe?',
    resposta:
      'Toda negociação é feita diretamente pelos canais oficiais do PradoAqui (pradoaqui.com.br), com emissão de contrato/comprovante de reserva, histórico público de clientes atendidos e disponibilidade para chamada de vídeo mostrando a estrutura antes do pagamento.',
  },
  {
    ordem: 8,
    pergunta: 'Preciso levar meu próprio barco, tralha pesada ou roupa de cama?',
    resposta:
      'Não precisa rebocar barco nem trazer utensílios de cozinha. Nos pacotes de expedição entregamos roupa de cama e banho limpas e toda a estrutura náutica pronta. Assim que confirmar a reserva, enviamos um checklist enxuto com a recomendação exata de varas, linhas e iscas ideais para a época da sua viagem.',
  },
  {
    ordem: 9,
    pergunta: 'Quais são os protocolos de segurança no rio e no rancho?',
    resposta:
      'Todos os barcos operam com motores revisados, coletes salva-vidas homologados para todos os ocupantes, kit de primeiros socorros e comunicação direta com a base do rancho para qualquer eventualidade.',
  },
  {
    ordem: 10,
    pergunta: 'Preciso de licença de pesca? Vocês praticam o Pesque e Solte?',
    resposta:
      'Sim, a carteira de pesca amadora embarcada é obrigatória por lei e emitida facilmente pela internet antes da viagem. Incentivamos e praticamos o Pesque e Solte das matrizes (especialmente Dourados e grandes Surubins), respeitando rigorosamente a legislação ambiental vigente em Minas Gerais.',
  },
];

const PARACATU_TESTIMONIALS = [
  {
    ordem: 1,
    nome: 'Carlos Eduardo Mendes',
    cargo: 'Grupo de 4 pescadores • Belo Horizonte/MG',
    depoimento:
      'Estrutura impecável no Rio Paracatu! Já saíamos do píer praticamente em cima dos pontos de pesca. Nosso piloteiro conhecia cada poço e acertamos ótimos dourados e surubins. Comida caseira sensacional e tudo cumprido exatamente como combinado.',
    rating: 5,
    tipo_pacote: 'completo',
  },
  {
    ordem: 2,
    nome: 'Rodrigo Oliveira & Pai',
    cargo: 'Pescaria em família • Uberlândia/MG',
    depoimento:
      'Fui com meu pai e fechamos o pacote Tudo Incluso sem dor de cabeça. Rancho super limpo, suítes climatizadas, churrasco na beira do rio e barco exclusivo só para nós dois com piloteiro muito atencioso. Segurança total na reserva do início ao fim.',
    rating: 5,
    tipo_pacote: 'completo',
  },
  {
    ordem: 3,
    nome: 'Marcelo Teixeira',
    cargo: 'Pescador esportivo • Goiânia/GO',
    depoimento:
      'O que mais me impressionou foi a transparência e o suporte. Antes mesmo da viagem recebemos o checklist certinho de varas e iscas para a época, e no rio o guia posicionava o barco com perfeição tanto no pincho quanto na rodada. Voltaremos na próxima temporada!',
    rating: 5,
    tipo_pacote: 'completo',
  },
  {
    ordem: 4,
    nome: 'Rafael & Juliana Costa',
    cargo: 'Casal • Brasília/DF',
    depoimento:
      'Primeira vez que pescamos no Rio Paracatu com pacote fechado e superou todas as expectativas. Não precisamos nos preocupar com nada: roupa de cama limpa, cozinha bem cuidada, gelo à vontade e atendimento nota 10 pelo WhatsApp do PradoAqui.',
    rating: 5,
    tipo_pacote: 'completo',
  },
];

async function main() {
  const { data: pacotes, error: pacoteErr } = await supabase
    .from('pacotes')
    .select('id, nome, slug')
    .or('slug.eq.pacote-paracatu-tudo-incluso,nome.ilike.%paracatu%');

  if (pacoteErr) {
    throw new Error(`Erro ao buscar pacote: ${pacoteErr.message}`);
  }

  const pacote =
    pacotes?.find((p) => p.slug === 'pacote-paracatu-tudo-incluso') || pacotes?.[0];

  if (!pacote) {
    throw new Error('Pacote do Rio Paracatu não encontrado na tabela pacotes.');
  }

  console.log(`Pacote encontrado: ${pacote.nome} (${pacote.id})`);

  const allowedQuestions = new Set(PARACATU_FAQS.map((f) => f.pergunta.trim()));

  const { data: existingFaqs, error: existingErr } = await supabase
    .from('faqs')
    .select('id, pergunta')
    .eq('pacote_id', pacote.id);

  if (existingErr) {
    throw new Error(`Erro ao consultar FAQs existentes: ${existingErr.message}`);
  }

  const extraIds = (existingFaqs || [])
    .filter((f) => !allowedQuestions.has(f.pergunta.trim()))
    .map((f) => f.id);

  if (extraIds.length > 0) {
    await supabase.from('faq_votes').delete().in('faq_id', extraIds);
    const { error: deleteErr } = await supabase.from('faqs').delete().in('id', extraIds);
    if (deleteErr) {
      throw new Error(`Erro ao remover FAQs extras: ${deleteErr.message}`);
    }
    console.log(`Removida(s) ${extraIds.length} FAQ(s) extra(s) deste pacote.`);
  }

  const existingByQuestion = new Map(
    (existingFaqs || []).map((f) => [f.pergunta.trim(), f.id])
  );

  for (const faq of PARACATU_FAQS) {
    const existingId = existingByQuestion.get(faq.pergunta.trim());
    if (existingId) {
      await supabase
        .from('faqs')
        .update({ resposta: faq.resposta, ordem: faq.ordem, ativo: true })
        .eq('id', existingId);
    } else {
      await supabase.from('faqs').insert({
        pergunta: faq.pergunta,
        resposta: faq.resposta,
        pacote_id: pacote.id,
        rancho_id: null,
        ativo: true,
        ordem: faq.ordem,
      });
    }
  }

  const { data: existingDepoimentos } = await supabase
    .from('depoimentos')
    .select('id, nome')
    .eq('pacote_id', pacote.id);

  const existingNames = new Set((existingDepoimentos || []).map((d) => d.nome.trim()));

  for (const dep of PARACATU_TESTIMONIALS) {
    if (existingNames.has(dep.nome.trim())) continue;
    await supabase.from('depoimentos').insert({
      nome: dep.nome,
      cargo: dep.cargo,
      depoimento: dep.depoimento,
      rating: dep.rating,
      tipo_pacote: dep.tipo_pacote,
      pacote_id: pacote.id,
      ativo: true,
      ordem: dep.ordem,
    });
  }

  console.log(`Concluído para ${pacote.nome}.`);
}

main().catch((err) => {
  console.error('Falha ao executar script:', err);
  process.exit(1);
});
