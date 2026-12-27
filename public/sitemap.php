<?php
// sitemap.php - Sitemap XML dinâmico para Google Search Console e Bing Webmaster Tools
header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');

$domain = 'https://pradoaqui.com.br';
$supabaseUrl = 'https://pradoaqui.vendopro.com.br';
$supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ewogICJyb2xlIjogImFub24iLAogICJpc3MiOiAic3VwYWJhc2UiLAogICJpYXQiOiAxNzE1MDUwODAwLAogICJleHAiOiAxODcyODE3MjAwCn0.nqb_unyHxgo3J_IBedTTuIiMHgeTG0v6UMmmZTHiG8s';

function fetchSupabaseList($endpoint, $supabaseKey) {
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

function xmlEscape($str) {
    return htmlspecialchars((string)$str, ENT_XML1, 'UTF-8');
}

function formatDateIso($dateStr) {
    if (!$dateStr) return date('Y-m-d');
    $ts = strtotime($dateStr);
    return $ts ? date('Y-m-d', $ts) : date('Y-m-d');
}

$urls = [
    ['loc' => $domain . '/', 'changefreq' => 'daily', 'priority' => '1.0', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/ranchos', 'changefreq' => 'weekly', 'priority' => '0.9', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/pousadas', 'changefreq' => 'weekly', 'priority' => '0.9', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/pacotes', 'changefreq' => 'weekly', 'priority' => '0.9', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/vendas', 'changefreq' => 'weekly', 'priority' => '0.8', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/blog', 'changefreq' => 'daily', 'priority' => '0.8', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/autor/prado-aqui', 'changefreq' => 'weekly', 'priority' => '0.7', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/calendario-de-pesca', 'changefreq' => 'daily', 'priority' => '0.9', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/nivel-da-represa', 'changefreq' => 'daily', 'priority' => '0.9', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/previsao-do-tempo', 'changefreq' => 'daily', 'priority' => '0.9', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/live', 'changefreq' => 'daily', 'priority' => '0.7', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/sobre', 'changefreq' => 'monthly', 'priority' => '0.6', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/contato', 'changefreq' => 'monthly', 'priority' => '0.7', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/politica-privacidade', 'changefreq' => 'yearly', 'priority' => '0.3', 'lastmod' => date('Y-m-d')],
    ['loc' => $domain . '/termos-de-uso', 'changefreq' => 'yearly', 'priority' => '0.3', 'lastmod' => date('Y-m-d')],
];

// Ranchos e Pousadas
$ranchos = fetchSupabaseList($supabaseUrl . '/rest/v1/ranchos?disponivel=eq.true&select=slug,caracteristicas,updated_at', $supabaseKey);
foreach ($ranchos as $r) {
    if (empty($r['slug'])) continue;
    $carac = isset($r['caracteristicas']) && is_array($r['caracteristicas']) ? $r['caracteristicas'] : [];
    $tipo = (isset($carac['categoria']) && $carac['categoria'] === 'pousada') || (isset($carac['tipo']) && $carac['tipo'] === 'pousada')
        ? 'pousada'
        : 'rancho';
    $urls[] = [
        'loc' => $domain . '/' . $tipo . '/' . rawurlencode($r['slug']),
        'changefreq' => 'weekly',
        'priority' => '0.8',
        'lastmod' => formatDateIso($r['updated_at'] ?? null),
    ];
}

// Pacotes ativos
$pacotes = fetchSupabaseList($supabaseUrl . '/rest/v1/pacotes?ativo=eq.true&select=slug,updated_at', $supabaseKey);
foreach ($pacotes as $p) {
    if (empty($p['slug'])) continue;
    $urls[] = [
        'loc' => $domain . '/pacote/' . rawurlencode($p['slug']),
        'changefreq' => 'weekly',
        'priority' => '0.9',
        'lastmod' => formatDateIso($p['updated_at'] ?? null),
    ];
}

// Posts do Blog publicados
$posts = fetchSupabaseList($supabaseUrl . '/rest/v1/blog_posts?publicado=eq.true&select=slug,data_publicacao,updated_at', $supabaseKey);
foreach ($posts as $post) {
    if (empty($post['slug'])) continue;
    $urls[] = [
        'loc' => $domain . '/blog/' . rawurlencode($post['slug']),
        'changefreq' => 'monthly',
        'priority' => '0.7',
        'lastmod' => formatDateIso($post['updated_at'] ?? ($post['data_publicacao'] ?? null)),
    ];
}

// Propriedades à venda
$vendas = fetchSupabaseList($supabaseUrl . '/rest/v1/propriedades_venda?ativo=eq.true&select=slug,updated_at', $supabaseKey);
foreach ($vendas as $v) {
    if (empty($v['slug'])) continue;
    $urls[] = [
        'loc' => $domain . '/venda/' . rawurlencode($v['slug']),
        'changefreq' => 'weekly',
        'priority' => '0.8',
        'lastmod' => formatDateIso($v['updated_at'] ?? null),
    ];
}

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($urls as $u) {
    echo "  <url>\n";
    echo '    <loc>' . xmlEscape($u['loc']) . "</loc>\n";
    echo '    <lastmod>' . xmlEscape($u['lastmod']) . "</lastmod>\n";
    echo '    <changefreq>' . xmlEscape($u['changefreq']) . "</changefreq>\n";
    echo '    <priority>' . xmlEscape($u['priority']) . "</priority>\n";
    echo "  </url>\n";
}
echo "</urlset>\n";
