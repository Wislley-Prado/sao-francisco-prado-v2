<?php
// markdown.php - Resposta em Markdown limpo para agentes de IA (Accept: text/markdown ou *.md)
header('Content-Type: text/markdown; charset=utf-8');
header('Vary: Accept');
header('Content-Signal: search=yes, ai-input=yes, ai-train=no');
header('Link: </llms.txt>; rel="alternate"; type="text/plain"; title="LLMs.txt", </.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"');

$domain = 'https://pradoaqui.com.br';
$supabaseUrl = 'https://pradoaqui.vendopro.com.br';
$supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ewogICJyb2xlIjogImFub24iLAogICJpc3MiOiAic3VwYWJhc2UiLAogICJpYXQiOiAxNzE1MDUwODAwLAogICJleHAiOiAxODcyODE3MjAwCn0.nqb_unyHxgo3J_IBedTTuIiMHgeTG0v6UMmmZTHiG8s';

function mdGet($path, $supabaseUrl, $supabaseKey) {
    $ch = curl_init($supabaseUrl . $path);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'apikey: ' . $supabaseKey,
        'Authorization: Bearer ' . $supabaseKey,
    ]);
    $res = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($code === 200 && $res) {
        $decoded = json_decode($res, true);
        return is_array($decoded) ? $decoded : [];
    }
    return [];
}

function mdText($html) {
    return trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags((string)$html), ENT_QUOTES, 'UTF-8')));
}

$rawPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = preg_replace('/\.md$/i', '', rtrim($rawPath, '/') ?: '/');
if ($path === '' || $path === '/index') $path = '/';

if ($path === '/') {
    $ranchos = mdGet('/rest/v1/ranchos?disponivel=eq.true&select=nome,slug,localizacao,preco,caracteristicas&limit=12', $supabaseUrl, $supabaseKey);
    $pacotes = mdGet('/rest/v1/pacotes?ativo=eq.true&select=nome,slug,duracao,preco&limit=12', $supabaseUrl, $supabaseKey);
    $damRows = mdGet('/rest/v1/dam_data?id=eq.1&select=nivel_atual,volume_util_percentual,afluencia,defluencia,data_atualizacao', $supabaseUrl, $supabaseKey);
    $dam = $damRows[0] ?? [];

    echo "# PradoAqui — Pesca no Rio São Francisco (Três Marias/MG)\n\n";
    echo "Ranchos exclusivos, pousadas parceiras, pacotes de pesca tudo incluso e monitoramento em tempo real do Rio São Francisco.\n\n";
    echo "- **Site oficial:** {$domain}/\n";
    echo "- **Telefone:** [+55 (38) 98832-0108](tel:+5538988320108)\n";
    echo "- **E-mail:** [contato@pradoaqui.com.br](mailto:contato@pradoaqui.com.br)\n\n";

    if (!empty($dam)) {
        echo "## Represa de Três Marias Hoje\n";
        echo "- **Volume Útil:** " . ($dam['volume_util_percentual'] ?? '--') . "%\n";
        echo "- **Cota:** " . ($dam['nivel_atual'] ?? '--') . "m\n";
        echo "- **Afluência / Defluência:** " . ($dam['afluencia'] ?? '--') . " / " . ($dam['defluencia'] ?? '--') . " m³/s\n\n";
    }

    echo "## Ranchos e Pousadas\n";
    foreach ($ranchos as $r) {
        $carac = isset($r['caracteristicas']) && is_array($r['caracteristicas']) ? $r['caracteristicas'] : [];
        $tipo = (($carac['categoria'] ?? $carac['tipo'] ?? '') === 'pousada') ? 'pousada' : 'rancho';
        echo "- [{$r['nome']}]({$domain}/{$tipo}/{$r['slug']}) — {$r['localizacao']} (R$ " . number_format((float)$r['preco'], 2, ',', '.') . ")\n";
    }
    echo "\n## Pacotes de Pesca\n";
    foreach ($pacotes as $p) {
        echo "- [{$p['nome']}]({$domain}/pacote/{$p['slug']}) — {$p['duracao']} (R$ " . number_format((float)$p['preco'], 2, ',', '.') . ")\n";
    }
    echo "\n## Páginas Principais\n";
    echo "- [Calendário Lunar de Pesca]({$domain}/calendario-de-pesca)\n";
    echo "- [Nível da Represa]({$domain}/nivel-da-represa)\n";
    echo "- [Previsão do Tempo]({$domain}/previsao-do-tempo)\n";
    echo "- [Autor (PradoAqui)]({$domain}/autor/prado-aqui) | [Sobre]({$domain}/sobre) | [Contato]({$domain}/contato) | [Privacidade]({$domain}/politica-privacidade) | [Termos]({$domain}/termos-de-uso)\n";
    exit;
}

if (preg_match('/^\/(rancho|pousada)\/([^\/]+)$/', $path, $m)) {
    $rows = mdGet('/rest/v1/ranchos?slug=eq.' . urlencode($m[2]) . '&disponivel=eq.true&select=*', $supabaseUrl, $supabaseKey);
    if (empty($rows)) {
        http_response_code(404);
        echo "# 404 — Não encontrado\n";
        exit;
    }
    $r = $rows[0];
    echo "# {$r['nome']}\n\n";
    echo "- **Localização:** {$r['localizacao']}\n";
    echo "- **Capacidade:** {$r['capacidade']} pessoas | **Quartos:** {$r['quartos']}\n";
    echo "- **Diária:** R$ " . number_format((float)$r['preco'], 2, ',', '.') . "\n\n";
    echo mdText($r['descricao'] ?? '') . "\n";
    exit;
}

if (preg_match('/^\/pacote\/([^\/]+)$/', $path, $m)) {
    $rows = mdGet('/rest/v1/pacotes?slug=eq.' . urlencode($m[1]) . '&ativo=eq.true&select=*', $supabaseUrl, $supabaseKey);
    if (empty($rows)) {
        http_response_code(404);
        echo "# 404 — Pacote não encontrado\n";
        exit;
    }
    $p = $rows[0];
    echo "# {$p['nome']}\n\n";
    echo "- **Duração:** {$p['duracao']} | **Pessoas:** {$p['pessoas']}\n";
    echo "- **Valor:** R$ " . number_format((float)$p['preco'], 2, ',', '.') . "\n\n";
    echo mdText($p['descricao'] ?? '') . "\n";
    exit;
}

if (preg_match('/^\/blog\/([^\/]+)$/', $path, $m)) {
    $rows = mdGet('/rest/v1/blog_posts?slug=eq.' . urlencode($m[1]) . '&publicado=eq.true&select=titulo,resumo,conteudo', $supabaseUrl, $supabaseKey);
    if (empty($rows)) {
        http_response_code(404);
        echo "# 404 — Artigo não encontrado\n";
        exit;
    }
    $post = $rows[0];
    echo "# {$post['titulo']}\n\n";
    if (!empty($post['resumo'])) echo "> " . mdText($post['resumo']) . "\n\n";
    echo mdText($post['conteudo'] ?? '') . "\n";
    exit;
}

$staticDocs = [
    '/ranchos' => "# Ranchos para Aluguel no Rio São Francisco\n\nExplore todos os ranchos em {$domain}/ranchos.\n",
    '/pousadas' => "# Pousadas no Rio São Francisco\n\nExplore nossas pousadas parceiras em {$domain}/pousadas.\n",
    '/pacotes' => "# Pacotes de Pesca Personalizados\n\nVeja os pacotes tudo incluso em {$domain}/pacotes.\n",
    '/vendas' => "# Imóveis, Lotes e Ranchos à Venda\n\nConfira as oportunidades em {$domain}/vendas.\n",
    '/blog' => "# Blog PradoAqui\n\nDicas e guias de pesca em {$domain}/blog.\n",
    '/autor/prado-aqui' => "# PradoAqui — Autor e Especialista em Pesca Esportiva\n\nPerfil oficial, bio, especialidades e todos os artigos do blog em {$domain}/autor/prado-aqui.\n",
    '/calendario-de-pesca' => "# Calendário Lunar de Pesca\n\nFases da lua (2025–2028) e melhores horários em {$domain}/calendario-de-pesca.\n",
    '/nivel-da-represa' => "# Nível da Represa de Três Marias Hoje\n\nCota, volume útil %, afluência e defluência CEMIG em {$domain}/nivel-da-represa.\n",
    '/previsao-do-tempo' => "# Previsão do Tempo em Três Marias Hoje\n\nTemperatura, vento, pressão atmosférica, índice para pesca e previsão de 7 dias em {$domain}/previsao-do-tempo.\n",
    '/live' => "# Transmissão ao Vivo do Rio São Francisco\n\nAssista ao vivo em {$domain}/live.\n",
    '/sobre' => "# Sobre o PradoAqui\n\nPlataforma de hospedagem, pacotes de pesca e dados em tempo real em Três Marias/MG ({$domain}/sobre).\n",
    '/about' => "# Sobre o PradoAqui\n\nPlataforma de hospedagem, pacotes de pesca e dados em tempo real em Três Marias/MG ({$domain}/sobre).\n",
    '/contato' => "# Contato PradoAqui\n\nTelefone: [+55 (38) 98832-0108](tel:+5538988320108) | E-mail: [contato@pradoaqui.com.br](mailto:contato@pradoaqui.com.br)\n",
    '/contact' => "# Contato PradoAqui\n\nTelefone: [+55 (38) 98832-0108](tel:+5538988320108) | E-mail: [contato@pradoaqui.com.br](mailto:contato@pradoaqui.com.br)\n",
    '/politica-privacidade' => "# Política de Privacidade\n\nConsulte nossas regras de privacidade e LGPD em {$domain}/politica-privacidade.\n",
    '/privacy' => "# Política de Privacidade\n\nConsulte nossas regras de privacidade e LGPD em {$domain}/politica-privacidade.\n",
    '/termos-de-uso' => "# Termos de Uso\n\nConsulte os termos gerais de uso em {$domain}/termos-de-uso.\n",
    '/terms' => "# Termos de Uso\n\nConsulte os termos gerais de uso em {$domain}/termos-de-uso.\n",
];

if (isset($staticDocs[$path])) {
    echo $staticDocs[$path];
    exit;
}

http_response_code(404);
echo "# 404 — Página não encontrada\n";
