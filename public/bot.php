<?php
// bot.php - Renderização server-side para buscadores (Googlebot, Bingbot, IA) e crawlers sociais

$domain = 'https://pradoaqui.com.br';
$supabaseUrl = 'https://pradoaqui.vendopro.com.br';
$supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ewogICJyb2xlIjogImFub24iLAogICJpc3MiOiAic3VwYWJhc2UiLAogICJpYXQiOiAxNzE1MDUwODAwLAogICJleHAiOiAxODcyODE3MjAwCn0.nqb_unyHxgo3J_IBedTTuIiMHgeTG0v6UMmmZTHiG8s';

function supabaseGet($path, $supabaseUrl, $supabaseKey) {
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

function normalizeImageUrl($url, $fallback) {
    if (empty($url)) return $fallback;
    return str_replace('/storage/v1/render/image/', '/storage/v1/object/', $url);
}

function h($str) {
    return htmlspecialchars((string)$str, ENT_QUOTES, 'UTF-8');
}

function cleanText($html, $maxLen = 160) {
    $txt = trim(preg_replace('/\s+/', ' ', strip_tags((string)$html)));
    if (mb_strlen($txt, 'UTF-8') > $maxLen) {
        return mb_substr($txt, 0, $maxLen - 3, 'UTF-8') . '...';
    }
    return $txt;
}

$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$trimmedPath = rtrim($requestPath, '/') ?: '/';

// Buscar configurações públicas para LocalBusiness + sameAs
$settingsRows = supabaseGet('/rest/v1/site_settings_public?id=eq.00000000-0000-0000-0000-000000000001&select=facebook_url,instagram_url,youtube_url,tiktok_url,twitter_url,telefone_contato,email_contato,og_image_url', $supabaseUrl, $supabaseKey);
$siteSettings = $settingsRows[0] ?? [];

$sameAs = [];
foreach (['instagram_url', 'facebook_url', 'youtube_url', 'tiktok_url', 'twitter_url'] as $socialKey) {
    if (!empty($siteSettings[$socialKey]) && preg_match('/^https?:\/\//i', trim($siteSettings[$socialKey]))) {
        $sameAs[] = trim($siteSettings[$socialKey]);
    }
}
if (empty($sameAs)) {
    $sameAs = [
        'https://www.instagram.com/pradoaqui',
        'https://www.facebook.com/pradoaqui',
        'https://www.youtube.com/@pradoaqui',
        'https://x.com/pradoaqui',
    ];
}

$phoneContact = !empty($siteSettings['telefone_contato']) ? $siteSettings['telefone_contato'] : '+55 (38) 98832-0108';
$emailContact = !empty($siteSettings['email_contato']) ? $siteSettings['email_contato'] : 'contato@pradoaqui.com.br';
$defaultImage = normalizeImageUrl($siteSettings['og_image_url'] ?? '', $domain . '/og-image.png');
$postalAddress = [
    '@type' => 'PostalAddress',
    'streetAddress' => 'Av. Beira Rio, s/n - Região da Represa',
    'addressLocality' => 'Três Marias',
    'addressRegion' => 'MG',
    'postalCode' => '39205-000',
    'addressCountry' => 'BR',
];
$bizDescription = 'Ranchos exclusivos para aluguel, pousadas parceiras e pacotes de pesca esportiva tudo incluso no Rio São Francisco e Rio Paracatu em Três Marias/MG.';
$localBusinessSchema = [
    '@context' => 'https://schema.org',
    '@graph' => [
        [
            '@type' => 'Organization',
            '@id' => $domain . '/#organization',
            'name' => 'PradoAqui',
            'alternateName' => 'PradoAqui Rio São Francisco',
            'description' => $bizDescription,
            'url' => $domain . '/',
            'logo' => ['@type' => 'ImageObject', 'url' => $domain . '/icons/icon-512x512.png'],
            'image' => $defaultImage,
            'telephone' => $phoneContact,
            'email' => $emailContact,
            'address' => $postalAddress,
            'sameAs' => $sameAs,
            'contactPoint' => [
                '@type' => 'ContactPoint',
                'telephone' => $phoneContact,
                'email' => $emailContact,
                'contactType' => 'customer service',
                'areaServed' => 'BR',
                'availableLanguage' => ['Portuguese', 'English'],
            ],
        ],
        [
            '@type' => ['LocalBusiness', 'LodgingBusiness'],
            '@id' => $domain . '/#localbusiness',
            'name' => 'PradoAqui',
            'alternateName' => 'PradoAqui Rio São Francisco',
            'url' => $domain . '/',
            'logo' => $domain . '/icons/icon-512x512.png',
            'image' => $defaultImage,
            'description' => $bizDescription,
            'telephone' => $phoneContact,
            'email' => $emailContact,
            'priceRange' => '$$',
            'address' => $postalAddress,
            'geo' => [
                '@type' => 'GeoCoordinates',
                'latitude' => -18.2056,
                'longitude' => -45.2422,
            ],
            'openingHoursSpecification' => [
                [
                    '@type' => 'OpeningHoursSpecification',
                    'dayOfWeek' => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
                    'opens' => '08:00',
                    'closes' => '20:00',
                ],
            ],
            'areaServed' => ['Três Marias - MG', 'Rio São Francisco', 'Rio Paracatu'],
            'sameAs' => $sameAs,
        ],
        [
            '@type' => 'WebSite',
            '@id' => $domain . '/#website',
            'url' => $domain . '/',
            'name' => 'PradoAqui — Rio São Francisco',
            'inLanguage' => 'pt-BR',
        ],
    ],
];

$status = 200;
$robots = 'index, follow';
$title = 'PradoAqui | Rio São Francisco ao Vivo - Pesca em Três Marias/MG';
$description = 'Sua experiência de pesca no Rio São Francisco começa aqui! Ranchos exclusivos, pousadas, pacotes personalizados e estrutura completa em Três Marias/MG.';
$canonical = $domain . ($trimmedPath === '/' ? '/' : $trimmedPath);
$image = $defaultImage;
$ogType = 'website';
$h1 = 'PradoAqui — Pesca no Rio São Francisco em Três Marias/MG';
$bodyHtml = '';
$extraSchema = null;

if ($trimmedPath === '/') {
    $ranchos = supabaseGet('/rest/v1/ranchos?disponivel=eq.true&select=nome,slug,localizacao,preco,caracteristicas&limit=12', $supabaseUrl, $supabaseKey);
    $pacotes = supabaseGet('/rest/v1/pacotes?ativo=eq.true&select=nome,slug,duracao,preco&limit=12', $supabaseUrl, $supabaseKey);
    $posts = supabaseGet('/rest/v1/blog_posts?publicado=eq.true&select=titulo,slug,resumo&order=data_publicacao.desc&limit=6', $supabaseUrl, $supabaseKey);

    $bodyHtml .= '<section><h2>Ranchos e Pousadas no Rio São Francisco</h2><ul>';
    foreach ($ranchos as $r) {
        $carac = isset($r['caracteristicas']) && is_array($r['caracteristicas']) ? $r['caracteristicas'] : [];
        $tipo = (($carac['categoria'] ?? $carac['tipo'] ?? '') === 'pousada') ? 'pousada' : 'rancho';
        $bodyHtml .= '<li><a href="/' . $tipo . '/' . h($r['slug']) . '">' . h($r['nome']) . ' — ' . h($r['localizacao']) . '</a></li>';
    }
    $bodyHtml .= '</ul></section>';

    $bodyHtml .= '<section><h2>Pacotes de Pescaria Tudo Incluso</h2><ul>';
    foreach ($pacotes as $p) {
        $bodyHtml .= '<li><a href="/pacote/' . h($p['slug']) . '">' . h($p['nome']) . ' (' . h($p['duracao']) . ')</a></li>';
    }
    $bodyHtml .= '</ul></section>';

    $bodyHtml .= '<section><h2>Blog de Pesca</h2><ul>';
    foreach ($posts as $post) {
        $bodyHtml .= '<li><a href="/blog/' . h($post['slug']) . '">' . h($post['titulo']) . '</a></li>';
    }
    $bodyHtml .= '</ul></section>';
} elseif ($trimmedPath === '/ranchos' || $trimmedPath === '/pousadas') {
    $isPousadaList = ($trimmedPath === '/pousadas');
    $title = $isPousadaList
        ? 'Pousadas para Hospedagem | PradoAqui - Rio São Francisco'
        : 'Ranchos para Aluguel | PradoAqui - Rio São Francisco';
    $description = $isPousadaList
        ? 'Conheça nossas pousadas parceiras às margens do Rio São Francisco em Três Marias/MG.'
        : 'Escolha o rancho perfeito para sua estadia no Rio São Francisco em Três Marias/MG.';
    $h1 = $isPousadaList ? 'Pousadas para Hospedagem no Rio São Francisco' : 'Ranchos para Aluguel no Rio São Francisco';

    $items = supabaseGet('/rest/v1/ranchos?disponivel=eq.true&select=nome,slug,descricao,localizacao,preco,caracteristicas', $supabaseUrl, $supabaseKey);
    $bodyHtml .= '<section><ul>';
    foreach ($items as $item) {
        $carac = isset($item['caracteristicas']) && is_array($item['caracteristicas']) ? $item['caracteristicas'] : [];
        $tipo = (($carac['categoria'] ?? $carac['tipo'] ?? '') === 'pousada') ? 'pousada' : 'rancho';
        if ($isPousadaList && $tipo !== 'pousada') continue;
        if (!$isPousadaList && $tipo !== 'rancho') continue;
        $bodyHtml .= '<li><a href="/' . $tipo . '/' . h($item['slug']) . '">' . h($item['nome']) . '</a> — ' . h($item['localizacao']) . '</li>';
    }
    $bodyHtml .= '</ul></section>';
} elseif ($trimmedPath === '/pacotes') {
    $title = 'Pacotes de Pesca Personalizados | PradoAqui - Rio São Francisco';
    $description = 'Escolha o pacote de pesca ideal no Rio São Francisco e Rio Paracatu. Hospedagem, barco, guia e alimentação inclusos.';
    $h1 = 'Pacotes de Pesca Personalizados';
    $pacotes = supabaseGet('/rest/v1/pacotes?ativo=eq.true&select=nome,slug,duracao,pessoas,preco', $supabaseUrl, $supabaseKey);
    $bodyHtml .= '<section><ul>';
    foreach ($pacotes as $p) {
        $bodyHtml .= '<li><a href="/pacote/' . h($p['slug']) . '">' . h($p['nome']) . ' — ' . h($p['duracao']) . '</a></li>';
    }
    $bodyHtml .= '</ul></section>';
} elseif ($trimmedPath === '/blog') {
    $title = 'Blog PradoAqui | Dicas de Pesca no Rio São Francisco';
    $description = 'Dicas, novidades e informações sobre pesca esportiva no Rio São Francisco e Represa de Três Marias.';
    $h1 = 'Blog PradoAqui';
    $posts = supabaseGet('/rest/v1/blog_posts?publicado=eq.true&select=titulo,slug,resumo&order=data_publicacao.desc', $supabaseUrl, $supabaseKey);
    $bodyHtml .= '<section><ul>';
    foreach ($posts as $post) {
        $bodyHtml .= '<li><a href="/blog/' . h($post['slug']) . '">' . h($post['titulo']) . '</a><p>' . h(cleanText($post['resumo'] ?? '', 200)) . '</p></li>';
    }
    $bodyHtml .= '</ul></section>';
} elseif ($trimmedPath === '/vendas') {
    $title = 'Imóveis, Lotes e Ranchos à Venda | PradoAqui';
    $description = 'Oportunidades exclusivas de lotes, terrenos e ranchos à venda no Rio São Francisco e Três Marias/MG.';
    $h1 = 'Imóveis, Lotes e Ranchos à Venda';
    $vendas = supabaseGet('/rest/v1/propriedades_venda?ativo=eq.true&select=titulo,slug,localizacao,preco', $supabaseUrl, $supabaseKey);
    $bodyHtml .= '<section><ul>';
    foreach ($vendas as $v) {
        $bodyHtml .= '<li><a href="/venda/' . h($v['slug']) . '">' . h($v['titulo']) . ' — ' . h($v['localizacao']) . '</a></li>';
    }
    $bodyHtml .= '</ul></section>';
} elseif ($trimmedPath === '/calendario-de-pesca') {
    $title = 'Calendário Lunar de Pesca | Melhores Dias e Horários - PradoAqui';
    $description = 'Confira o Calendário Lunar de Pesca atualizado para o Rio São Francisco, Rio Paracatu e Três Marias/MG. Veja a lua de hoje, melhores horários e fases do mês.';
    $h1 = 'Calendário Lunar de Pesca — Rio São Francisco e Três Marias';
    $bodyHtml .= '<p>Consulte a fase da lua de hoje, as próximas viradas lunares (2025–2028) e os melhores horários para pescar Tucunaré, Dourado e Surubim.</p>';
    $bodyHtml .= '<ul><li><a href="/pacotes">Ver Pacotes de Pesca Tudo Incluso</a></li><li><a href="/ranchos">Explorar Ranchos para Aluguel</a></li><li><a href="/pousadas">Ver Pousadas Parceiras</a></li></ul>';
} elseif ($trimmedPath === '/nivel-da-represa') {
    $damRows = supabaseGet('/rest/v1/dam_data?id=eq.1&select=nivel_atual,volume_util_percentual,afluencia,defluencia,data_atualizacao', $supabaseUrl, $supabaseKey);
    $dam = $damRows[0] ?? [];
    $vol = isset($dam['volume_util_percentual']) ? number_format((float)$dam['volume_util_percentual'], 1, ',', '.') . '%' : '';
    $niv = !empty($dam['nivel_atual']) ? $dam['nivel_atual'] . 'm' : '';
    $title = 'Nível da Represa de Três Marias Hoje' . ($vol ? " ({$vol})" : '') . ' | Dados CEMIG - PradoAqui';
    $description = 'Acompanhe o nível da Represa de Três Marias hoje em tempo real: cota' . ($niv ? " ({$niv})" : '') . ', volume útil' . ($vol ? " ({$vol})" : '') . ', afluência, defluência e gráfico histórico da CEMIG.';
    $h1 = 'Nível da Represa de Três Marias Hoje';
    if (!empty($dam)) {
        $bodyHtml .= '<p><strong>Volume Útil:</strong> ' . h($vol ?: '--') . ' | <strong>Nível Cota:</strong> ' . h($niv ?: '--') . ' | <strong>Afluência:</strong> ' . h($dam['afluencia'] ?? '--') . ' m³/s | <strong>Defluência:</strong> ' . h($dam['defluencia'] ?? '--') . ' m³/s | <strong>Atualização:</strong> ' . h($dam['data_atualizacao'] ?? '') . '</p>';
    }
    $bodyHtml .= '<ul><li><a href="/pacotes">Ver Pacotes de Pesca Tudo Incluso</a></li><li><a href="/ranchos">Explorar Ranchos para Aluguel</a></li><li><a href="/calendario-de-pesca">Calendário Lunar de Pesca</a></li></ul>';
} elseif ($trimmedPath === '/previsao-do-tempo') {
    $title = 'Previsão do Tempo em Três Marias Hoje | Pesca Rio São Francisco - PradoAqui';
    $description = 'Confira a previsão do tempo em Três Marias/MG e Rio São Francisco para pesca: temperatura, vento, chuva, pressão atmosférica e tendência de 7 dias.';
    $h1 = 'Previsão do Tempo em Três Marias para Pesca';
    $bodyHtml .= '<p>Acompanhe temperatura atual, vento, pressão atmosférica, índice de pesca e previsão de 7 dias para Três Marias e Rio São Francisco.</p>';
    $bodyHtml .= '<ul><li><a href="/pacotes">Ver Pacotes de Pesca Tudo Incluso</a></li><li><a href="/ranchos">Explorar Ranchos para Aluguel</a></li><li><a href="/nivel-da-represa">Nível da Represa Hoje</a></li><li><a href="/calendario-de-pesca">Calendário Lunar de Pesca</a></li></ul>';
} elseif ($trimmedPath === '/live') {
    $title = 'Transmissão ao Vivo do Rio São Francisco | PradoAqui';
    $description = 'Acompanhe a transmissão ao vivo do Rio São Francisco em Três Marias/MG, clima e nível da represa em tempo real.';
    $h1 = 'Rio São Francisco ao Vivo';
    $bodyHtml .= '<p>Câmera ao vivo, temperatura da água, vento e dados da Represa de Três Marias em tempo real.</p>';
} elseif ($trimmedPath === '/autor/prado-aqui') {
    $canonical = $domain . '/autor/prado-aqui';
    $ogType = 'profile';
    $title = 'PradoAqui | Autor e Guia de Pesca no Rio São Francisco';
    $description = 'Conheça o PradoAqui (Wislley Prado), autor especialista em pesca esportiva, ranchos, pousadas e monitoramento da Represa de Três Marias/MG.';
    $h1 = 'PradoAqui — Autor e Especialista em Pesca Esportiva';
    $authorBio = 'PradoAqui (liderado por Wislley Prado em Três Marias/MG) é referência em pesca esportiva, ranchos e pousadas na beira do rio, pacotes tudo incluso e monitoramento da Represa de Três Marias e Rio São Francisco.';
    $googleDevUrl = 'https://me.developers.google.com/u/wislley';
    $bodyHtml .= '<p>' . h($authorBio) . '</p>';
    $bodyHtml .= '<p><a href="' . h($googleDevUrl) . '" rel="me noopener noreferrer">Perfil Google Developers (Wislley Prado)</a> | <a href="https://ranchoprado.com.br/autor/prado-aqui" rel="me noopener noreferrer">Autor no Rancho Prado</a></p>';
    $posts = supabaseGet('/rest/v1/blog_posts?publicado=eq.true&select=titulo,slug&order=data_publicacao.desc', $supabaseUrl, $supabaseKey);
    if (!empty($posts)) {
        $bodyHtml .= '<section><h2>Artigos publicados por PradoAqui</h2><ul>';
        foreach ($posts as $p) {
            $bodyHtml .= '<li><a href="/blog/' . h($p['slug']) . '">' . h($p['titulo']) . '</a></li>';
        }
        $bodyHtml .= '</ul></section>';
    }
    $extraSchema = [
        '@context' => 'https://schema.org',
        '@type' => 'ProfilePage',
        'url' => $canonical,
        'name' => $title,
        'description' => $description,
        'mainEntity' => [
            '@type' => 'Person',
            '@id' => $canonical . '#person',
            'name' => 'PradoAqui',
            'alternateName' => ['Prado Aqui', 'Wislley Prado'],
            'jobTitle' => 'Especialista em Pesca Esportiva & Turismo em Três Marias/MG',
            'description' => $authorBio,
            'url' => $canonical,
            'sameAs' => array_values(array_unique(array_merge([$domain, 'https://ranchoprado.com.br/autor/prado-aqui', $googleDevUrl], $sameAs))),
            'worksFor' => ['@id' => $domain . '/#organization'],
        ],
    ];
} elseif ($trimmedPath === '/sobre' || $trimmedPath === '/about') {
    $canonical = $domain . '/sobre';
    $title = 'Sobre o PradoAqui | Turismo de Pesca no Rio São Francisco';
    $description = 'Conheça o PradoAqui: ranchos exclusivos, pousadas e pacotes tudo incluso em Três Marias/MG e Rio São Francisco.';
    $h1 = 'Sobre o PradoAqui';
    $bodyHtml .= '<p>Plataforma especializada em turismo de pesca esportiva, hospedagem em ranchos e pousadas e monitoramento do Rio São Francisco em Três Marias/MG.</p>';
} elseif ($trimmedPath === '/contato' || $trimmedPath === '/contact') {
    $canonical = $domain . '/contato';
    $title = 'Contato e Reservas | PradoAqui - Três Marias/MG';
    $description = 'Fale com o PradoAqui por telefone, e-mail ou WhatsApp para reservas e informações.';
    $h1 = 'Contato PradoAqui';
    $bodyHtml .= '<p>Telefone: <a href="tel:+5538988320108">' . h($phoneContact) . '</a> | E-mail: <a href="mailto:' . h($emailContact) . '">' . h($emailContact) . '</a></p>';
} elseif ($trimmedPath === '/politica-privacidade' || $trimmedPath === '/privacy') {
    $canonical = $domain . '/politica-privacidade';
    $title = 'Política de Privacidade | PradoAqui';
    $description = 'Política de privacidade e proteção de dados (LGPD) da plataforma PradoAqui.';
    $h1 = 'Política de Privacidade PradoAqui';
    $bodyHtml .= '<p>Informações sobre coleta, uso, segurança de dados e direitos dos usuários conforme a LGPD.</p>';
} elseif ($trimmedPath === '/termos-de-uso' || $trimmedPath === '/terms') {
    $canonical = $domain . '/termos-de-uso';
    $title = 'Termos de Uso | PradoAqui';
    $description = 'Termos e condições gerais de uso da plataforma PradoAqui.';
    $h1 = 'Termos de Uso PradoAqui';
    $bodyHtml .= '<p>Condições gerais de uso da plataforma, reservas e normas ambientais em Minas Gerais.</p>';
} elseif (preg_match('/^\/(rancho|pousada)\/([^\/]+)$/', $trimmedPath, $m)) {
    $routeType = $m[1];
    $slug = $m[2];
    $rows = supabaseGet('/rest/v1/ranchos?slug=eq.' . urlencode($slug) . '&disponivel=eq.true&select=*,rancho_imagens!rancho_imagens_rancho_id_fkey(url,principal,ordem)', $supabaseUrl, $supabaseKey);
    if (empty($rows)) {
        $status = 404;
    } else {
        $item = $rows[0];
        $carac = isset($item['caracteristicas']) && is_array($item['caracteristicas']) ? $item['caracteristicas'] : [];
        $realType = (($carac['categoria'] ?? $carac['tipo'] ?? '') === 'pousada') ? 'pousada' : 'rancho';
        $canonical = $domain . '/' . $realType . '/' . rawurlencode($slug);
        $title = $item['nome'] . ' | Localização em ' . $item['localizacao'] . ' - PradoAqui';
        $description = cleanText($item['descricao'] ?? '', 160) ?: (($realType === 'pousada' ? 'Pousada ' : 'Rancho ') . $item['nome'] . ' em ' . $item['localizacao']);
        $h1 = $item['nome'];
        if (!empty($item['rancho_imagens']) && is_array($item['rancho_imagens'])) {
            $image = normalizeImageUrl($item['rancho_imagens'][0]['url'] ?? '', $defaultImage);
        }
        $bodyHtml .= '<article><p>Localização: ' . h($item['localizacao']) . ' | Capacidade: ' . (int)$item['capacidade'] . ' pessoas | R$ ' . number_format((float)$item['preco'], 2, ',', '.') . '</p>';
        $bodyHtml .= '<div>' . nl2br(h(cleanText($item['descricao'] ?? '', 2000))) . '</div></article>';
    }
} elseif (preg_match('/^\/pacote\/([^\/]+)$/', $trimmedPath, $m)) {
    $slug = $m[1];
    $rows = supabaseGet('/rest/v1/pacotes?slug=eq.' . urlencode($slug) . '&ativo=eq.true&select=*,pacote_imagens!pacote_imagens_pacote_id_fkey(url,principal,ordem)', $supabaseUrl, $supabaseKey);
    if (empty($rows)) {
        $status = 404;
    } else {
        $pkg = $rows[0];
        $title = $pkg['nome'] . ' | Pacote de Pesca - PradoAqui';
        $description = cleanText($pkg['descricao'] ?? '', 160) ?: ('Pacote ' . $pkg['nome'] . '. ' . $pkg['duracao'] . ' para ' . $pkg['pessoas'] . ' pessoas.');
        $h1 = $pkg['nome'];
        if (!empty($pkg['pacote_imagens']) && is_array($pkg['pacote_imagens'])) {
            $image = normalizeImageUrl($pkg['pacote_imagens'][0]['url'] ?? '', $defaultImage);
        }
        $bodyHtml .= '<article><p>Duração: ' . h($pkg['duracao']) . ' | Até ' . (int)$pkg['pessoas'] . ' pessoas | R$ ' . number_format((float)$pkg['preco'], 2, ',', '.') . '</p>';
        $bodyHtml .= '<div>' . nl2br(h(cleanText($pkg['descricao'] ?? '', 3000))) . '</div></article>';
    }
} elseif (preg_match('/^\/blog\/([^\/]+)$/', $trimmedPath, $m)) {
    $slug = $m[1];
    $rows = supabaseGet('/rest/v1/blog_posts?slug=eq.' . urlencode($slug) . '&publicado=eq.true&select=titulo,resumo,conteudo,imagem_destaque,data_publicacao,updated_at', $supabaseUrl, $supabaseKey);
    if (empty($rows)) {
        $status = 404;
    } else {
        $post = $rows[0];
        $ogType = 'article';
        $title = $post['titulo'] . ' | Blog PradoAqui';
        $description = cleanText($post['resumo'] ?? ($post['conteudo'] ?? ''), 160) ?: $post['titulo'];
        $h1 = $post['titulo'];
        $image = normalizeImageUrl($post['imagem_destaque'] ?? '', $defaultImage);
        $bodyHtml .= '<article><p>Por <a href="/autor/prado-aqui">PradoAqui</a></p><div>' . nl2br(h(cleanText($post['conteudo'] ?? '', 5000))) . '</div></article>';
        $extraSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'BlogPosting',
            'headline' => $post['titulo'],
            'description' => $description,
            'image' => $image,
            'mainEntityOfPage' => $canonical,
            'author' => ['@type' => 'Person', '@id' => $domain . '/autor/prado-aqui#person', 'name' => 'PradoAqui', 'url' => $domain . '/autor/prado-aqui'],
            'publisher' => ['@id' => $domain . '/#organization'],
        ];
    }
} elseif (preg_match('/^\/venda\/([^\/]+)$/', $trimmedPath, $m)) {
    $slug = $m[1];
    $rows = supabaseGet('/rest/v1/propriedades_venda?slug=eq.' . urlencode($slug) . '&ativo=eq.true&select=*', $supabaseUrl, $supabaseKey);
    if (empty($rows)) {
        $status = 404;
    } else {
        $prop = $rows[0];
        $title = $prop['titulo'] . ' | Imóvel à Venda em ' . $prop['localizacao'] . ' - PradoAqui';
        $description = cleanText($prop['descricao'] ?? '', 160) ?: ($prop['titulo'] . ' em ' . $prop['localizacao']);
        $h1 = $prop['titulo'];
        if (!empty($prop['imagens']) && is_array($prop['imagens'])) {
            $image = normalizeImageUrl($prop['imagens'][0] ?? '', $defaultImage);
        }
        $bodyHtml .= '<article><p>Localização: ' . h($prop['localizacao']) . ' | R$ ' . number_format((float)$prop['preco'], 2, ',', '.') . '</p>';
        $bodyHtml .= '<div>' . nl2br(h(cleanText($prop['descricao'] ?? '', 2500))) . '</div></article>';
    }
} else {
    $status = 404;
}

if ($status === 404) {
    http_response_code(404);
    $robots = 'noindex, nofollow';
    $title = 'Página não encontrada (404) | PradoAqui';
    $description = 'A página solicitada não foi encontrada no site PradoAqui.';
    $h1 = '404 — Página não encontrada';
    $bodyHtml = '<p>O endereço acessado não existe ou foi removido. <a href="/">Voltar para a Página Inicial do PradoAqui</a>.</p>';
} else {
    http_response_code(200);
}
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title><?php echo h($title); ?></title>
    <meta name="description" content="<?php echo h($description); ?>">
    <meta name="robots" content="<?php echo h($robots); ?>">
    <?php if ($status === 200): ?>
    <link rel="canonical" href="<?php echo h($canonical); ?>">
    <?php endif; ?>

    <meta property="og:type" content="<?php echo h($ogType); ?>">
    <meta property="og:url" content="<?php echo h($canonical); ?>">
    <meta property="og:title" content="<?php echo h($title); ?>">
    <meta property="og:description" content="<?php echo h($description); ?>">
    <meta property="og:image" content="<?php echo h($image); ?>">

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:url" content="<?php echo h($canonical); ?>">
    <meta name="twitter:title" content="<?php echo h($title); ?>">
    <meta name="twitter:description" content="<?php echo h($description); ?>">
    <meta name="twitter:image" content="<?php echo h($image); ?>">

    <script type="application/ld+json"><?php echo json_encode($localBusinessSchema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); ?></script>
    <?php if ($extraSchema): ?>
    <script type="application/ld+json"><?php echo json_encode($extraSchema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE); ?></script>
    <?php endif; ?>
</head>
<body>
    <header>
        <strong>PradoAqui</strong>
        <nav aria-label="Navegação principal">
            <a href="/">Início</a> |
            <a href="/ranchos">Ranchos</a> |
            <a href="/pousadas">Pousadas</a> |
            <a href="/pacotes">Pacotes</a> |
            <a href="/vendas">Venda</a> |
            <a href="/blog">Blog</a> |
            <a href="/autor/prado-aqui">Autor</a> |
            <a href="/calendario-de-pesca">Calendário de Pesca</a> |
            <a href="/nivel-da-represa">Nível da Represa</a> |
            <a href="/previsao-do-tempo">Previsão do Tempo</a> |
            <a href="/live">Transmissão</a> |
            <a href="/sobre">Sobre</a> |
            <a href="/contato">Contato</a> |
            <a href="/politica-privacidade">Privacidade</a> |
            <a href="/termos-de-uso">Termos de Uso</a>
        </nav>
    </header>
    <main>
        <h1><?php echo h($h1); ?></h1>
        <p><?php echo h($description); ?></p>
        <?php echo $bodyHtml; ?>
        <form action="/ranchos" method="get" toolname="buscar_pradoaqui" tooldescription="Pesquisar ranchos, pousadas, pacotes de pesca, nivel da represa, previsao do tempo ou calendario lunar no PradoAqui">
            <input type="search" name="q" placeholder="Rancho, pousada ou pacote..." toolparamdescription="Termo opcional para filtrar ranchos, pousadas, pacotes ou rios" />
            <select name="recurso" toolparamdescription="Secao do PradoAqui para abrir: ranchos, pousadas, pacotes, represa, tempo ou calendario">
                <option value="ranchos">Ranchos para Aluguel</option>
                <option value="pousadas">Pousadas</option>
                <option value="pacotes">Pacotes de Pesca</option>
                <option value="represa">Nível da Represa</option>
                <option value="tempo">Previsão do Tempo</option>
                <option value="calendario">Calendário de Pesca</option>
            </select>
            <button type="submit">Buscar</button>
        </form>
    </main>
    <footer>
        <p>© <?php echo date('Y'); ?> PradoAqui — Três Marias, Minas Gerais. | <a href="tel:+5538988320108"><?php echo h($phoneContact); ?></a> | <a href="mailto:<?php echo h($emailContact); ?>"><?php echo h($emailContact); ?></a></p>
    </footer>
    <script>
      (function() {
        function reg() {
          try {
            var execFn = async function(args) {
              var rotas = { ranchos: '/ranchos', pousadas: '/pousadas', pacotes: '/pacotes', represa: '/nivel-da-represa', tempo: '/previsao-do-tempo', calendario: '/calendario-de-pesca', contato: '/contato' };
              return { url: 'https://pradoaqui.com.br' + (rotas[args && args.recurso ? args.recurso : 'ranchos'] || '/') };
            };
            var desc = 'Consulta links oficiais do PradoAqui para ranchos, pousadas, pacotes, nivel da represa, previsao do tempo e calendario lunar.';
            var inSchema = { type: 'object', properties: { recurso: { type: 'string', enum: ['ranchos', 'pousadas', 'pacotes', 'represa', 'tempo', 'calendario', 'contato'], description: 'Secao oficial do PradoAqui a consultar.' } } };
            var flatTool = {
              name: 'consultar_pradoaqui',
              title: 'Consultar links oficiais do PradoAqui',
              description: desc,
              inputSchema: inSchema,
              outputSchema: { type: 'object' },
              annotations: { readOnlyHint: true },
              execute: execFn
            };
            var specTool = {
              name: 'consultar_pradoaqui',
              naturalLanguageProperties: { title: flatTool.title, description: desc, inputSchema: inSchema, outputSchema: flatTool.outputSchema, annotations: flatTool.annotations },
              execute: execFn
            };
            if (typeof window !== 'undefined' && window.toolManager && typeof window.toolManager.registerTool === 'function') {
              Promise.resolve(window.toolManager.registerTool(specTool)).catch(function() {});
            }
            if (typeof document !== 'undefined' && document.modelContext && typeof document.modelContext.registerTool === 'function') {
              Promise.resolve(document.modelContext.registerTool(flatTool)).catch(function() {});
            }
            if (typeof navigator !== 'undefined' && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
              Promise.resolve(navigator.modelContext.registerTool(flatTool)).catch(function() {});
            }
          } catch (e) {}
        }
        reg();
      })();
    </script>
    <?php if ($status === 200): ?>
    <script>
        // Apenas redireciona caso um usuário humano interativo caia aqui por engano
        (function() {
            var ua = navigator.userAgent || '';
            var isBot = /bot|crawl|spider|slurp|google|bing|yandex|baidu|facebook|whatsapp|twitter|linkedin|pinterest|slack|discord|telegram|oai-searchbot|gptbot|chatgpt|claude|perplexity|applebot|duckduckbot|lighthouse|pagespeed/i.test(ua);
            if (!isBot && !navigator.webdriver && window.location.search.indexOf('no_bot=1') === -1) {
                var sep = window.location.search ? '&' : '?';
                window.location.replace(window.location.pathname + window.location.search + sep + 'no_bot=1');
            }
        })();
    </script>
    <?php endif; ?>
</body>
</html>
