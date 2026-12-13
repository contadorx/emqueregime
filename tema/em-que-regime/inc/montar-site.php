<?php
/**
 * Ao ativar o tema: cria as páginas, os assuntos e a etiqueta "resposta-rapida"
 * que faltarem, e define a página inicial e a de posts. Não apaga nem sobrescreve
 * nada que já exista, e não cria posts de exemplo.
 */

if (!defined('ABSPATH')) {
    exit;
}

function eqrt_paginas(): array {
    return [
        'estudo' => ['Estudo de abertura', 'Dá para fazer sem cadastro. O cálculo roda no seu navegador e nada do que você digita é gravado. Para salvar o caso, gerar o termo e ser lembrado da revisão, use o acesso do escritório.', '[emqueregime_estudo]'],
        'noticias' => ['Notícias e guias', '', ''],
        'webinars' => ['Webinars', 'Encontros online e gratuitos sobre a reforma e a abertura de empresas, com perguntas ao vivo. A gravação fica nesta página.', '[caderno_webinar_agenda]'],
        'newsletter' => ['Newsletter', 'Toda semana, o que mudou na reforma para quem abre empresa, um caso resolvido com números e o aviso do próximo webinar.', '[caderno_newsletter botao="Assinar" origem="pagina-newsletter" aceite="Quero receber a newsletter do Em que regime por e-mail. Posso sair quando quiser, com um clique em qualquer e-mail."]'],
        'escritorios' => ['Para escritórios', 'O estudo de abertura é gratuito para escritórios. Cada escritório tem acesso próprio e identifica os casos pelo código do seu sistema. O estudo em reais fica com você e com o cliente.',
            "<!-- wp:paragraph -->\n<p>Os convites por e-mail vão só para escritórios de contabilidade, e dá para sair da lista em um clique.</p>\n<!-- /wp:paragraph -->\n\n<!-- wp:shortcode -->\n[caderno_newsletter lista=\"Escritórios\" tag=\"Escritório interessado\" botao=\"Quero usar no escritório\" origem=\"escritorios\" aceite=\"Quero receber o convite e as novidades da pesquisa por e-mail. Posso sair quando quiser, com um clique em qualquer e-mail.\"]\n<!-- /wp:shortcode -->"],
        'a-pesquisa' => ['A pesquisa', 'O Em que regime é a ferramenta de um projeto de pesquisa de mestrado sobre como o contador e o fundador escolhem o regime tributário na abertura da empresa.',
            "<!-- wp:paragraph -->\n<p>A pesquisa testa, em aberturas reais, um protocolo para o contador escolher o regime com o fundador e deixar por escrito por que aquele regime, do que ele depende e quando rever. Depois, verifica se o fundador entendeu a escolha e se a revisão aconteceu.</p>\n<!-- /wp:paragraph -->\n\n<!-- wp:paragraph -->\n<p>Nada começa antes da aprovação no Comitê de Ética. A pesquisa recebe só um registro codificado de cada caso, sem nome, CNPJ nem valores. O pesquisador não presta serviço aos participantes nem indica regime.</p>\n<!-- /wp:paragraph -->\n\n<!-- wp:paragraph -->\n<p>A ferramenta é gratuita e de código aberto (licença MIT), durante e depois da pesquisa.</p>\n<!-- /wp:paragraph -->"],
        'entrar' => ['Entrar', 'Acesso do escritório.', "<!-- wp:paragraph -->\n<p>O acesso do escritório abre com o início da pesquisa, em 2027. Cada escritório entra só com o e-mail, sem senha, e vê só os próprios casos.</p>\n<!-- /wp:paragraph -->\n\n<!-- wp:paragraph -->\n<p>Para pedir o seu, use a página <a href=\"/escritorios/\">Para escritórios</a>.</p>\n<!-- /wp:paragraph -->"],
    ];
}

function eqrt_montar_site(): void {
    foreach (eqrt_assuntos() as $slug => $x) {
        if (!get_category_by_slug($slug)) {
            wp_insert_term($x[0], 'category', ['slug' => $slug, 'description' => $x[1]]);
        }
    }
    if (!get_term_by('slug', 'resposta-rapida', 'post_tag')) {
        wp_insert_term('Resposta rápida', 'post_tag', ['slug' => 'resposta-rapida']);
    }
    $ids = [];
    foreach (eqrt_paginas() as $slug => $p) {
        $existe = get_page_by_path($slug);
        if ($existe) {
            $ids[$slug] = $existe->ID;
            continue;
        }
        $ids[$slug] = wp_insert_post([
            'post_type' => 'page', 'post_status' => 'publish', 'post_name' => $slug,
            'post_title' => $p[0], 'post_excerpt' => $p[1], 'post_content' => $p[2],
        ]);
    }
    if (!get_option('page_on_front')) {
        $inicio = get_page_by_path('inicio');
        $id = $inicio ? $inicio->ID : wp_insert_post(['post_type' => 'page', 'post_status' => 'publish', 'post_name' => 'inicio', 'post_title' => 'Início']);
        update_option('page_on_front', $id);
        update_option('show_on_front', 'page');
    }
    if (!get_option('page_for_posts') && !empty($ids['noticias'])) {
        update_option('page_for_posts', $ids['noticias']);
    }
}
add_action('after_switch_theme', 'eqrt_montar_site');

/* As páginas usam o resumo (excerpt) como linha de apoio do título. */
add_action('init', function () {
    add_post_type_support('page', 'excerpt');
});
