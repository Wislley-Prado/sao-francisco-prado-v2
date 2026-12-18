<?php
// mcp.php - Endpoint público MCP (Streamable HTTP / JSON-RPC 2.0) somente leitura para agentes de IA
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$domain = 'https://pradoaqui.com.br';
$supabaseUrl = 'https://pradoaqui.vendopro.com.br';
$supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ewogICJyb2xlIjogImFub24iLAogICJpc3MiOiAic3VwYWJhc2UiLAogICJpYXQiOiAxNzE1MDUwODAwLAogICJleHAiOiAxODcyODE3MjAwCn0.nqb_unyHxgo3J_IBedTTuIiMHgeTG0v6UMmmZTHiG8s';

function mcpSupabaseGet($path, $supabaseUrl, $supabaseKey) {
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

$tools = [
    [
        'name' => 'buscar_hospedagens',
        'description' => 'Lista ranchos e pousadas disponíveis para aluguel no Rio São Francisco e Três Marias/MG.',
        'inputSchema' => [
            'type' => 'object',
            'properties' => [
                'tipo' => [
                    'type' => 'string',
                    'enum' => ['todos', 'rancho', 'pousada'],
                    'description' => 'Filtrar por rancho, pousada ou todos.',
                ],
            ],
        ],
    ],
    [
        'name' => 'listar_pacotes_pesca',
        'description' => 'Lista os pacotes de pesca esportiva ativos com duração, preço e itens inclusos.',
        'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
    ],
    [
        'name' => 'consultar_nivel_represa',
        'description' => 'Retorna o nível atual (cota), volume útil %, afluência e defluência da Represa de Três Marias (CEMIG).',
        'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
    ],
    [
        'name' => 'listar_posts_blog',
        'description' => 'Lista artigos publicados no Blog PradoAqui sobre pesca no Rio São Francisco.',
        'inputSchema' => [
            'type' => 'object',
            'properties' => [
                'limite' => ['type' => 'number', 'description' => 'Máximo de posts (padrão 10)'],
            ],
        ],
    ],
];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode([
        'name' => 'pradoaqui-mcp',
        'title' => 'PradoAqui — Rio São Francisco',
        'version' => '1.0.0',
        'protocolVersion' => '2025-03-26',
        'serverCard' => $domain . '/.well-known/mcp/server-card.json',
        'tools' => $tools,
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$raw = file_get_contents('php://input');
$req = json_decode($raw ?: '{}', true);
$id = $req['id'] ?? null;
$method = $req['method'] ?? '';
$params = $req['params'] ?? [];

if ($method === 'initialize') {
    echo json_encode([
        'jsonrpc' => '2.0',
        'id' => $id,
        'result' => [
            'protocolVersion' => '2025-03-26',
            'capabilities' => ['tools' => ['listChanged' => false]],
            'serverInfo' => ['name' => 'pradoaqui-mcp', 'version' => '1.0.0'],
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($method === 'notifications/initialized') {
    http_response_code(202);
    exit;
}

if ($method === 'ping') {
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'result' => new stdClass()]);
    exit;
}

if ($method === 'tools/list') {
    echo json_encode([
        'jsonrpc' => '2.0',
        'id' => $id,
        'result' => ['tools' => $tools],
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($method === 'tools/call') {
    $name = $params['name'] ?? '';
    $args = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];
    $payload = null;

    if ($name === 'buscar_hospedagens') {
        $filtro = $args['tipo'] ?? 'todos';
        $rows = mcpSupabaseGet('/rest/v1/ranchos?disponivel=eq.true&select=nome,slug,localizacao,preco,capacidade,quartos,caracteristicas', $supabaseUrl, $supabaseKey);
        $list = [];
        foreach ($rows as $r) {
            $carac = isset($r['caracteristicas']) && is_array($r['caracteristicas']) ? $r['caracteristicas'] : [];
            $tipo = (($carac['categoria'] ?? $carac['tipo'] ?? '') === 'pousada') ? 'pousada' : 'rancho';
            if ($filtro !== 'todos' && $tipo !== $filtro) continue;
            $list[] = [
                'tipo' => $tipo,
                'nome' => $r['nome'],
                'localizacao' => $r['localizacao'],
                'preco_diaria' => (float)$r['preco'],
                'capacidade' => (int)$r['capacidade'],
                'quartos' => (int)$r['quartos'],
                'url' => $domain . '/' . $tipo . '/' . $r['slug'],
            ];
        }
        $payload = $list;
    } elseif ($name === 'listar_pacotes_pesca') {
        $rows = mcpSupabaseGet('/rest/v1/pacotes?ativo=eq.true&select=nome,slug,duracao,pessoas,preco,inclusos', $supabaseUrl, $supabaseKey);
        $payload = array_map(function ($p) use ($domain) {
            return [
                'nome' => $p['nome'],
                'duracao' => $p['duracao'],
                'pessoas' => (int)$p['pessoas'],
                'preco' => (float)$p['preco'],
                'inclusos' => $p['inclusos'] ?? [],
                'url' => $domain . '/pacote/' . $p['slug'],
            ];
        }, $rows);
    } elseif ($name === 'consultar_nivel_represa') {
        $rows = mcpSupabaseGet('/rest/v1/dam_data?id=eq.1&select=nivel_atual,volume_util_percentual,afluencia,defluencia,data_atualizacao', $supabaseUrl, $supabaseKey);
        $payload = $rows[0] ?? ['mensagem' => 'Dados indisponíveis'];
        $payload['url'] = $domain . '/nivel-da-represa';
    } elseif ($name === 'listar_posts_blog') {
        $limit = max(1, min(20, (int)($args['limite'] ?? 10)));
        $rows = mcpSupabaseGet('/rest/v1/blog_posts?publicado=eq.true&select=titulo,slug,resumo,categoria,data_publicacao&order=data_publicacao.desc&limit=' . $limit, $supabaseUrl, $supabaseKey);
        $payload = array_map(function ($post) use ($domain) {
            return [
                'titulo' => $post['titulo'],
                'categoria' => $post['categoria'] ?? '',
                'resumo' => $post['resumo'] ?? '',
                'url' => $domain . '/blog/' . $post['slug'],
            ];
        }, $rows);
    } else {
        echo json_encode([
            'jsonrpc' => '2.0',
            'id' => $id,
            'error' => ['code' => -32601, 'message' => 'Tool not found: ' . $name],
        ]);
        exit;
    }

    echo json_encode([
        'jsonrpc' => '2.0',
        'id' => $id,
        'result' => [
            'content' => [
                ['type' => 'text', 'text' => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT)],
            ],
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

echo json_encode([
    'jsonrpc' => '2.0',
    'id' => $id,
    'error' => ['code' => -32601, 'message' => 'Method not found'],
]);
