<?php
// indexnow.php - Submete URLs do PradoAqui para Bing / IndexNow (Search & AI)
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$host = 'pradoaqui.com.br';
$domain = 'https://' . $host;
$key = '4f9a8c2e1b7d406a9e3c5f8b2d1a7e04';
$keyLocation = $domain . '/' . $key . '.txt';

$supabaseUrl = 'https://pradoaqui.vendopro.com.br';
$supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ewogICJyb2xlIjogImFub24iLAogICJpc3MiOiAic3VwYWJhc2UiLAogICJpYXQiOiAxNzE1MDUwODAwLAogICJleHAiOiAxODcyODE3MjAwCn0.nqb_unyHxgo3J_IBedTTuIiMHgeTG0v6UMmmZTHiG8s';

function fetchUrlsList($endpoint, $supabaseKey) {
    $ch = curl_init($endpoint);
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

$rawBody = file_get_contents('php://input');
$body = json_decode($rawBody ?: '{}', true);
$urlList = [];

if (!empty($body['urls']) && is_array($body['urls'])) {
    foreach ($body['urls'] as $u) {
        if (is_string($u) && strpos($u, $domain) === 0) {
            $urlList[] = $u;
        }
    }
}

if (empty($urlList)) {
    $urlList = [
        $domain . '/',
        $domain . '/ranchos',
        $domain . '/pousadas',
        $domain . '/pacotes',
        $domain . '/vendas',
        $domain . '/blog',
        $domain . '/autor/prado-aqui',
        $domain . '/calendario-de-pesca',
        $domain . '/nivel-da-represa',
        $domain . '/previsao-do-tempo',
        $domain . '/live',
        $domain . '/sobre',
        $domain . '/contato',
    ];

    foreach (fetchUrlsList($supabaseUrl . '/rest/v1/ranchos?disponivel=eq.true&select=slug,caracteristicas', $supabaseKey) as $r) {
        if (empty($r['slug'])) continue;
        $carac = isset($r['caracteristicas']) && is_array($r['caracteristicas']) ? $r['caracteristicas'] : [];
        $tipo = (($carac['categoria'] ?? $carac['tipo'] ?? '') === 'pousada') ? 'pousada' : 'rancho';
        $urlList[] = $domain . '/' . $tipo . '/' . rawurlencode($r['slug']);
    }

    foreach (fetchUrlsList($supabaseUrl . '/rest/v1/pacotes?ativo=eq.true&select=slug', $supabaseKey) as $p) {
        if (!empty($p['slug'])) {
            $urlList[] = $domain . '/pacote/' . rawurlencode($p['slug']);
        }
    }

    foreach (fetchUrlsList($supabaseUrl . '/rest/v1/blog_posts?publicado=eq.true&select=slug', $supabaseKey) as $post) {
        if (!empty($post['slug'])) {
            $urlList[] = $domain . '/blog/' . rawurlencode($post['slug']);
        }
    }

    foreach (fetchUrlsList($supabaseUrl . '/rest/v1/propriedades_venda?ativo=eq.true&select=slug', $supabaseKey) as $v) {
        if (!empty($v['slug'])) {
            $urlList[] = $domain . '/venda/' . rawurlencode($v['slug']);
        }
    }
}

$payload = json_encode([
    'host' => $host,
    'key' => $key,
    'keyLocation' => $keyLocation,
    'urlList' => array_values(array_unique($urlList)),
]);

$ch = curl_init('https://api.indexnow.org/indexnow');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
curl_setopt($ch, CURLOPT_TIMEOUT, 10);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json; charset=utf-8']);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err = curl_error($ch);
curl_close($ch);

if ($err || ($httpCode !== 200 && $httpCode !== 202)) {
    http_response_code(502);
    echo json_encode([
        'ok' => false,
        'status' => $httpCode,
        'error' => $err ?: $response,
        'submittedCount' => count($urlList),
    ]);
    exit;
}

echo json_encode([
    'ok' => true,
    'status' => $httpCode,
    'submittedCount' => count($urlList),
]);
