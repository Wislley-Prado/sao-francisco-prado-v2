-- Script SQL completo para o Pacote do Rio Paracatu:
-- 1) Remove quaisquer outras FAQs antigas vinculadas a este pacote que não estejam na lista abaixo
-- 2) Garante que apenas as 10 FAQs aprovadas fiquem ativas e ordenadas (1 a 10)
-- 3) Insere 4 provas sociais (depoimentos) vinculadas diretamente ao pacote
-- Executar no SQL Editor do Supabase Dashboard (https://pradoaqui.vendopro.com.br)

DO $$
DECLARE
  v_pacote_id UUID;
BEGIN
  -- Localiza o pacote pelo slug exato ou pelo nome contendo "Paracatu"
  SELECT id INTO v_pacote_id
  FROM public.pacotes
  WHERE slug = 'pacote-paracatu-tudo-incluso'
     OR nome ILIKE '%paracatu%'
  ORDER BY (slug = 'pacote-paracatu-tudo-incluso') DESC, created_at DESC
  LIMIT 1;

  IF v_pacote_id IS NULL THEN
    RAISE EXCEPTION 'Pacote do Rio Paracatu não encontrado na tabela public.pacotes.';
  END IF;

  -- =========================================================
  -- 1. LIMPAR OUTRAS FAQs DO PACOTE QUE NÃO SÃO AS 10 ENVIADAS
  -- =========================================================
  CREATE TEMP TABLE tmp_paracatu_faqs (
    ordem INTEGER,
    pergunta TEXT,
    resposta TEXT
  ) ON COMMIT DROP;

  INSERT INTO tmp_paracatu_faqs (ordem, pergunta, resposta) VALUES
    (
      1,
      'O que realmente está incluído no pacote "Tudo Incluso"? Tem alguma taxa surpresa?',
      'O pacote fecha o essencial da sua viagem sem cobranças ocultas no final: hospedagem em rancho exclusivo, alimentação completa (café da manhã, almoço ribeirinho e jantar/churrasco), barco, motor abastecido, piloteiro experiente, gelo e iscas previstas no roteiro. Qualquer item opcional ou bebida fora do combinado é informado por escrito antes da reserva.'
    ),
    (
      2,
      'Quantos pescadores vão por barco? O barco é exclusivo do nosso grupo?',
      'Trabalhamos preferencialmente com duplas por barco (2 pescadores + 1 piloteiro) para garantir conforto, segurança nos arremessos e espaço para a tralha. Não misturamos estranhos no mesmo barco nem no mesmo rancho sem o consentimento prévio do seu grupo.'
    ),
    (
      3,
      'Os piloteiros são apenas condutores de barco ou realmente conhecem os pontos de pesca?',
      'Nossos piloteiros são nativos da região e especialistas nos rios São Francisco e Paracatu. Eles conhecem a leitura do rio, os poços ativos de acordo com o nível da água e sabem posicionar o barco corretamente tanto para pesca de rodada/espera quanto para pincho com isca artificial.'
    ),
    (
      4,
      'O rancho fica longe dos pontos de pesca? Perdemos muito tempo navegando?',
      'O rancho fica pé na água, estrategicamente posicionado próximo aos principais poços e estruturas produtivas. Você sai do pier já dentro da área de pesca, aproveitando muito mais tempo com a isca na água e menos tempo deslocando.'
    ),
    (
      5,
      'Como é a estrutura do rancho, a higiene da cozinha e a conservação dos alimentos?',
      'O rancho passa por vistoria e higienização completa antes de cada entrada. Contamos com suítes climatizadas com ar-condicionado, freezers revisados, cozinha equipada e preparo rigoroso das refeições com água tratada e gelo de procedência controlada.'
    ),
    (
      6,
      'E se o tempo virar, chover ou o rio repicar durante os dias do pacote?',
      'A pesca esportiva depende da natureza, por isso trabalhamos com transparência: nossos guias conhecem trechos abrigados, afluentes e remansos que continuam produtivos mesmo com mudança climática. Além disso, o rancho oferece área gourmet completa e lazer para o grupo aproveitar com conforto.'
    ),
    (
      7,
      'Como tenho segurança de que a reserva é real e não corro risco de golpe?',
      'Toda negociação é feita diretamente pelos canais oficiais do PradoAqui (pradoaqui.com.br), com emissão de contrato/comprovante de reserva, histórico público de clientes atendidos e disponibilidade para chamada de vídeo mostrando a estrutura antes do pagamento.'
    ),
    (
      8,
      'Preciso levar meu próprio barco, tralha pesada ou roupa de cama?',
      'Não precisa rebocar barco nem trazer utensílios de cozinha. Nos pacotes de expedição entregamos roupa de cama e banho limpas e toda a estrutura náutica pronta. Assim que confirmar a reserva, enviamos um checklist enxuto com a recomendação exata de varas, linhas e iscas ideais para a época da sua viagem.'
    ),
    (
      9,
      'Quais são os protocolos de segurança no rio e no rancho?',
      'Todos os barcos operam com motores revisados, coletes salva-vidas homologados para todos os ocupantes, kit de primeiros socorros e comunicação direta com a base do rancho para qualquer eventualidade.'
    ),
    (
      10,
      'Preciso de licença de pesca? Vocês praticam o Pesque e Solte?',
      'Sim, a carteira de pesca amadora embarcada é obrigatória por lei e emitida facilmente pela internet antes da viagem. Incentivamos e praticamos o Pesque e Solte das matrizes (especialmente Dourados e grandes Surubins), respeitando rigorosamente a legislação ambiental vigente em Minas Gerais.'
    );

  -- Remove votos ligados às FAQs antigas deste pacote para evitar erro de chave estrangeira
  DELETE FROM public.faq_votes
  WHERE faq_id IN (
    SELECT id
    FROM public.faqs
    WHERE pacote_id = v_pacote_id
      AND pergunta NOT IN (SELECT pergunta FROM tmp_paracatu_faqs)
  );

  -- Remove qualquer outra FAQ que estava vinculada a este pacote
  DELETE FROM public.faqs
  WHERE pacote_id = v_pacote_id
    AND pergunta NOT IN (SELECT pergunta FROM tmp_paracatu_faqs);

  -- Atualiza ordem/resposta/ativo se já existirem
  UPDATE public.faqs f
  SET
    resposta = t.resposta,
    ordem = t.ordem,
    ativo = true,
    updated_at = now()
  FROM tmp_paracatu_faqs t
  WHERE f.pacote_id = v_pacote_id
    AND f.pergunta = t.pergunta;

  -- Insere as que ainda não existem
  INSERT INTO public.faqs (pergunta, resposta, pacote_id, rancho_id, ativo, ordem)
  SELECT t.pergunta, t.resposta, v_pacote_id, NULL, true, t.ordem
  FROM tmp_paracatu_faqs t
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.faqs f
    WHERE f.pacote_id = v_pacote_id
      AND f.pergunta = t.pergunta
  );

  -- =========================================================
  -- 2. INSERIR PROVAS SOCIAIS (DEPOIMENTOS) PARA O PACOTE
  -- =========================================================
  INSERT INTO public.depoimentos (nome, cargo, depoimento, rating, tipo_pacote, pacote_id, ativo, ordem)
  SELECT d.nome, d.cargo, d.depoimento, d.rating, d.tipo_pacote, v_pacote_id, true, d.ordem
  FROM (
    VALUES
      (
        1,
        'Carlos Eduardo Mendes',
        'Grupo de 4 pescadores • Belo Horizonte/MG',
        'Estrutura impecável no Rio Paracatu! Já saíamos do píer praticamente em cima dos pontos de pesca. Nosso piloteiro conhecia cada poço e acertamos ótimos dourados e surubins. Comida caseira sensacional e tudo cumprido exatamente como combinado.',
        5,
        'completo'
      ),
      (
        2,
        'Rodrigo Oliveira & Pai',
        'Pescaria em família • Uberlândia/MG',
        'Fui com meu pai e fechamos o pacote Tudo Incluso sem dor de cabeça. Rancho super limpo, suítes climatizadas, churrasco na beira do rio e barco exclusivo só para nós dois com piloteiro muito atencioso. Segurança total na reserva do início ao fim.',
        5,
        'completo'
      ),
      (
        3,
        'Marcelo Teixeira',
        'Pescador esportivo • Goiânia/GO',
        'O que mais me impressionou foi a transparência e o suporte. Antes mesmo da viagem recebemos o checklist certinho de varas e iscas para a época, e no rio o guia posicionava o barco com perfeição tanto no pincho quanto na rodada. Voltaremos na próxima temporada!',
        5,
        'completo'
      ),
      (
        4,
        'Rafael & Juliana Costa',
        'Casal • Brasília/DF',
        'Primeira vez que pescamos no Rio Paracatu com pacote fechado e superou todas as expectativas. Não precisamos nos preocupar com nada: roupa de cama limpa, cozinha bem cuidada, gelo à vontade e atendimento nota 10 pelo WhatsApp do PradoAqui.',
        5,
        'completo'
      )
  ) AS d(ordem, nome, cargo, depoimento, rating, tipo_pacote)
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.depoimentos dep
    WHERE dep.pacote_id = v_pacote_id
      AND dep.nome = d.nome
  );

  RAISE NOTICE 'FAQs exclusivas e provas sociais do pacote % atualizadas com sucesso.', v_pacote_id;
END $$;
