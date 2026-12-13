<?php
/**
 * Tema Em que regime.
 *
 * Assuntos (categorias) com cor própria; "Resposta rápida" é a tag resposta-rapida,
 * e o resto é "Guia completo". O texto da semana é o post fixado mais recente
 * (ou o guia mais recente, se nenhum estiver fixado).
 */

if (!defined('ABSPATH')) {
    exit;
}

define('EQRT_VERSAO', '0.1.2');
require_once __DIR__ . '/inc/capas.php';
require_once __DIR__ . '/inc/montar-site.php';

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', ['search-form', 'gallery', 'caption', 'style', 'script']);
    add_theme_support('responsive-embeds');
    add_theme_support('align-wide');
    register_nav_menus([
        'principal' => 'Menu principal',
        'rodape'    => 'Rodapé',
    ]);
});

add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style('eqrt-fontes', 'https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@600;700;800&family=Red+Hat+Text:wght@400;500;600&display=swap', [], null);
    wp_enqueue_style('eqrt-site', get_template_directory_uri() . '/assets/site.css', [], EQRT_VERSAO);
    wp_enqueue_script('eqrt-site', get_template_directory_uri() . '/assets/site.js', [], EQRT_VERSAO, true);
});

/** Os assuntos do site: slug da categoria => [nome, descrição, cor]. */
function eqrt_assuntos(): array {
    return [
        'reforma'          => ['Reforma', 'IBS, CBS, Simples por fora e a transição', '#0b1f4b'],
        'abertura'         => ['Abertura', 'Do primeiro contato ao CNPJ', '#127a8a'],
        'fator-r-e-folha'  => ['Fator R e folha', 'Pró-labore, folha e anexo', '#e0115f'],
        'simples-e-anexos' => ['Simples e anexos', 'Atividade, faixa e partilha', '#c25a00'],
        'escritorio'       => ['Escritório', 'Roteiro, termo e revisão', '#5b3fbf'],
    ];
}

/** A categoria principal do post (a primeira que for um assunto do site). */
function eqrt_assunto_do_post($post = null): array {
    $assuntos = eqrt_assuntos();
    foreach ((array) get_the_category($post) as $cat) {
        if (isset($assuntos[$cat->slug])) {
            return ['slug' => $cat->slug, 'nome' => $assuntos[$cat->slug][0], 'cor' => $assuntos[$cat->slug][2], 'link' => get_category_link($cat)];
        }
    }
    return ['slug' => 'reforma', 'nome' => 'Notícias', 'cor' => '#0b1f4b', 'link' => home_url('/noticias/')];
}

function eqrt_e_resposta_rapida($post = null): bool {
    return has_tag('resposta-rapida', $post);
}

function eqrt_minutos($post = null): int {
    $texto = wp_strip_all_tags((string) get_post_field('post_content', $post));
    return max(1, (int) round(str_word_count($texto, 0, 'àáâãçéêíóôõúüÀÁÂÃÇÉÊÍÓÔÕÚÜ') / 220));
}

function eqrt_meta($post = null): string {
    return get_the_date('d/m/Y', $post) . ', ' . eqrt_minutos($post) . ' min de leitura';
}

/** Capa: a imagem destacada, se houver; senão a capa desenhada do assunto. */
function eqrt_capa($post = null, int $semente = 1): string {
    if (has_post_thumbnail($post)) {
        return get_the_post_thumbnail($post, 'large', ['loading' => 'lazy', 'style' => 'width:100%;height:100%;object-fit:cover']);
    }
    $a = eqrt_assunto_do_post($post);
    return eqrt_capa_svg($a['slug'], $a['cor'], $semente ?: (int) get_the_ID());
}

function eqrt_cartao($post, int $i = 1): string {
    $a = eqrt_assunto_do_post($post);
    $formato = eqrt_e_resposta_rapida($post) ? 'Resposta rápida' : 'Guia completo';
    return '<a class="post" href="' . esc_url(get_permalink($post)) . '"><div class="capa">' . eqrt_capa($post, $i + 2) . '</div><div class="txt">'
        . '<span class="rot" style="color:' . esc_attr($a['cor']) . '">' . esc_html($formato . ' · ' . $a['nome']) . '</span>'
        . '<h3>' . esc_html(get_the_title($post)) . '</h3>'
        . '<p>' . esc_html(wp_trim_words(get_the_excerpt($post), 26)) . '</p>'
        . '<span class="meta">' . esc_html(eqrt_meta($post)) . '</span></div></a>';
}

/** O texto da semana: o fixado mais recente, ou o guia mais recente. */
function eqrt_texto_da_semana(): ?WP_Post {
    $fixos = get_option('sticky_posts');
    if ($fixos) {
        $q = get_posts(['post__in' => $fixos, 'numberposts' => 1, 'ignore_sticky_posts' => true]);
        if ($q) return $q[0];
    }
    $q = get_posts(['numberposts' => 1, 'tag__not_in' => array_filter([eqrt_id_tag_rapida()])]);
    return $q[0] ?? null;
}

function eqrt_id_tag_rapida(): int {
    $t = get_term_by('slug', 'resposta-rapida', 'post_tag');
    return $t ? (int) $t->term_id : 0;
}

/** Âncoras nos h2 do texto, para o índice "Neste guia". */
add_filter('the_content', function ($html) {
    if (!is_singular('post') || !in_the_loop()) return $html;
    $usados = [];
    return preg_replace_callback('/<h2([^>]*)>(.*?)<\/h2>/is', function ($m) use (&$usados) {
        if (stripos($m[1], 'id=') !== false) return $m[0];
        $id = sanitize_title(wp_strip_all_tags($m[2])) ?: 'secao';
        while (in_array($id, $usados, true)) $id .= '-2';
        $usados[] = $id;
        return '<h2' . $m[1] . ' id="' . esc_attr($id) . '">' . $m[2] . '</h2>';
    }, $html);
}, 20);

function eqrt_indice(string $html): array {
    preg_match_all('/<h2[^>]*id="([^"]+)"[^>]*>(.*?)<\/h2>/is', $html, $m, PREG_SET_ORDER);
    return array_map(fn($x) => ['id' => $x[1], 'titulo' => wp_strip_all_tags($x[2])], $m);
}

/** Padrões do editor: Em resumo, A conta, Para levar. */
add_action('init', function () {
    register_block_pattern_category('em-que-regime', ['label' => 'Em que regime']);
    register_block_pattern('em-que-regime/em-resumo', [
        'title' => 'Em resumo', 'categories' => ['em-que-regime'],
        'content' => '<!-- wp:group {"className":"resumo"} --><div class="wp-block-group resumo"><!-- wp:paragraph {"className":"rot"} --><p class="rot">Em resumo</p><!-- /wp:paragraph --><!-- wp:list --><ul><li>Primeiro ponto.</li><li>Segundo ponto.</li><li>Terceiro ponto.</li></ul><!-- /wp:list --></div><!-- /wp:group -->',
    ]);
    register_block_pattern('em-que-regime/a-conta', [
        'title' => 'A conta', 'categories' => ['em-que-regime'],
        'content' => '<!-- wp:group {"className":"conta"} --><div class="wp-block-group conta"><!-- wp:paragraph {"className":"rot"} --><p class="rot">A conta do exemplo</p><!-- /wp:paragraph --><!-- wp:paragraph --><p>Descreva o caso e mostre os números.</p><!-- /wp:paragraph --></div><!-- /wp:group -->',
    ]);
    register_block_pattern('em-que-regime/para-levar', [
        'title' => 'Para levar', 'categories' => ['em-que-regime'],
        'content' => '<!-- wp:group {"className":"para-levar"} --><div class="wp-block-group para-levar"><!-- wp:heading --><h2>Para levar</h2><!-- /wp:heading --><!-- wp:list {"ordered":true} --><ol><li>Primeiro.</li><li>Segundo.</li><li>Terceiro.</li></ol><!-- /wp:list --></div><!-- /wp:group -->',
    ]);
});

/** Shortcode de plugin, se existir; senão o texto alternativo. */
function eqrt_sc(string $codigo, string $alternativa = ''): string {
    if (preg_match('/^\[([a-z0-9_]+)/', $codigo, $m) && shortcode_exists($m[1])) {
        return do_shortcode($codigo);
    }
    return $alternativa;
}

/** Menu de reserva, enquanto o menu principal não for criado no painel. */
function eqrt_menu_padrao(): void {
    $itens = ['/estudo/' => 'Estudo de abertura', '/noticias/' => 'Notícias e guias', '/cursos/' => 'Cursos', '/webinars/' => 'Webinars', '/newsletter/' => 'Newsletter', '/escritorios/' => 'Para escritórios'];
    $atual = trailingslashit(wp_parse_url(home_url(add_query_arg([])), PHP_URL_PATH) ?: '/');
    foreach ($itens as $url => $nome) {
        $aria = strpos($atual, $url) === 0 ? ' aria-current="page"' : '';
        echo '<a href="' . esc_url(home_url($url)) . '"' . $aria . '>' . esc_html($nome) . '</a>';
    }
}

/* Ícone do site: usa o "Ícone do site" do WordPress; sem ele, o ícone do tema. */
add_action('wp_head', function () {
    if (has_site_icon()) return;
    $u = get_template_directory_uri() . '/assets/icone/';
    echo '<link rel="icon" href="' . esc_url($u . 'favicon.ico') . '" sizes="any">' . "\n";
    echo '<link rel="icon" href="' . esc_url($u . 'icone.svg') . '" type="image/svg+xml">' . "\n";
    echo '<link rel="apple-touch-icon" href="' . esc_url($u . 'icone-180.png') . '">' . "\n";
});

