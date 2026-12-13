<?php
/**
 * Entrar sem senha: Google ou link no e-mail, na página /entrar/ do site.
 *
 * O PROBLEMA. Quem clicava em "Entrar" num curso caía na tela de login do
 * WordPress, com usuário e senha. O Caderno Cursos já tem a tela certa (link de
 * uso único por e-mail e botão do Google, shortcode [cc_entrar]), mas ela só é
 * usada quando o plugin sabe qual página a contém, e a página /entrar/ do tema
 * trazia só um texto sobre o acesso do escritório em 2027.
 *
 * O QUE ESTE ARQUIVO FAZ:
 *  1. Uma vez só: põe a tela de entrar na página /entrar/ e avisa o Caderno
 *     Cursos que é ela. Só troca o texto se ele ainda for o texto original do
 *     tema; texto editado à mão não é tocado (aí o aviso aparece no painel).
 *  2. Quem chega ao wp-login.php vindo de uma página do site (curso, aula,
 *     webinar) é levado para /entrar/, com a volta para onde estava. Quem vai
 *     para o painel (/wp-admin) continua no login do WordPress: a equipe entra
 *     por lá, e o Caderno Cursos não deixa conta da equipe entrar por link.
 *  3. Na tela do WordPress, um aviso para o aluno que chegou por outro caminho.
 *
 * O botão do Google aparece quando o Client ID estiver em Cursos ›
 * Configurações › Entrar com Google. Sem ele, a tela mostra só o link.
 */

if (!defined('ABSPATH')) {
    exit;
}

final class EmQueRegime_Entrar {

    const VERSAO = 1;
    const OPCAO  = 'eqr_entrar_versao';
    /** trecho do texto que o tema 0.1.x criou na página /entrar/ */
    const TEXTO_DO_TEMA = 'O acesso do escritório abre com o início da pesquisa';

    public static function iniciar(): void {
        add_action('init', [self::class, 'migrar'], 30);
        add_action('login_init', [self::class, 'desviar']);
        add_filter('login_message', [self::class, 'aviso']);
        add_action('admin_notices', [self::class, 'aviso_painel']);
        add_action('wp_enqueue_scripts', [self::class, 'estilo'], 20);
        add_action('login_enqueue_scripts', [self::class, 'estilo_wp_login']);
        add_filter('login_headerurl', static fn() => home_url('/'));
        add_filter('login_headertext', static fn() => get_bloginfo('name'));
    }

    /** a tela da equipe (wp-login.php) com as cores do site, no lugar do logotipo do WordPress */
    public static function estilo_wp_login(): void {
        $css = 'body.login{background:#0b1f4b}'
            . '#login h1 a{background:none!important;width:auto!important;height:auto!important;text-indent:0!important;overflow:visible!important;display:flex!important;align-items:center;justify-content:center;gap:10px;font:700 24px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif!important;color:#fff!important;text-decoration:none}'
            . '#login h1 a::before{content:"?";display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;background:#e0115f;color:#fff;font-size:19px}'
            . '.login form{border:0!important;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.18)}'
            . '.login form input[type=text],.login form input[type=password]{border-radius:12px}'
            . '.wp-core-ui .button-primary{background:#e0115f!important;border-color:#e0115f!important;border-radius:999px!important;padding:0 20px!important}'
            . '.login .message,.login .notice,.login .success{border-left-color:#e0115f!important;border-radius:12px}'
            . '.login #nav a,.login #backtoblog a,.login .privacy-policy-page-link a{color:#dbe1ec!important}';
        wp_register_style('eqr-wp-login', false, [], EQR_VERSAO);
        wp_enqueue_style('eqr-wp-login');
        wp_add_inline_style('eqr-wp-login', $css);
    }

    /** a tela de entrar com a cara do site: cartão branco e botão magenta */
    public static function estilo(): void {
        if (!self::pronto() || !CC_Entrar::pagina() || !is_page(CC_Entrar::pagina())) {
            return;
        }
        $id  = (int) CC_Entrar::pagina();
        $sel = '.page-id-' . $id;
        /* o Caderno Cursos pinta o botão com variáveis e !important: troca-se a variável */
        $css = $sel . ' .cc-entrar{--cc-botao:#e0115f;--cc-botao-texto:#fff;--cc-raio:12px;background:#fff;border-radius:16px;padding:28px 26px;max-width:480px;box-shadow:0 1px 2px rgba(11,31,75,.06),0 8px 24px rgba(11,31,75,.06)}'
            . $sel . ' .cc-entrar .cc-botao{border-radius:999px!important;padding:.7em 1.5em!important}'
            . $sel . ' .cc-entrar input[type=email],' . $sel . ' .cc-entrar input[type=text]{min-height:48px;font-size:16px}'
            . $sel . ' .cc-entrar .cc-subtitulo{margin-top:0}'
            . $sel . ' .cc-entrar .cc-mensagem:empty{display:none}'
            . $sel . ' .cc-entrar~p{max-width:480px;font-size:15px}'
            . $sel . ' .cc-entrar+p{margin-top:22px}';
        wp_add_inline_style('caderno-cursos', $css);
    }

    public static function resumo(): string {
        return 'Sem senha: com a sua conta Google ou com um link no e-mail.';
    }

    public static function conteudo(): string {
        return "[cc_entrar]\n\n"
            . "<p class=\"eqr-meta\">É a mesma conta para os cursos e os webinars. A equipe do site entra pelo <a href=\"/wp-admin/\">painel</a>.</p>\n\n"
            . "<p class=\"eqr-meta\">O acesso do escritório para a pesquisa abre em 2027. Para pedir o seu, use a página <a href=\"/escritorios/\">Para escritórios</a>.</p>";
    }

    private static function pronto(): bool {
        return class_exists('CC_Entrar') && class_exists('CC_Config') && method_exists('CC_Entrar', 'pagina');
    }

    /** a página /entrar/ publicada, ou null */
    private static function pagina_do_tema(): ?WP_Post {
        $p = get_page_by_path('entrar');
        return ($p instanceof WP_Post && 'publish' === $p->post_status) ? $p : null;
    }

    public static function migrar(): void {
        if ((int) get_option(self::OPCAO) >= self::VERSAO || !self::pronto()) {
            return;
        }
        if (CC_Entrar::pagina()) {
            update_option(self::OPCAO, self::VERSAO, false);
            return;
        }
        $p = self::pagina_do_tema();
        if (!$p) {
            /* sem /entrar/, quem cria é o próprio Caderno Cursos (Cursos › Ferramentas) */
            return;
        }
        $tem_tela = false !== strpos($p->post_content, '[cc_entrar');
        if (!$tem_tela && false !== strpos($p->post_content, self::TEXTO_DO_TEMA)) {
            $r = wp_update_post([
                'ID'           => $p->ID,
                'post_content' => self::conteudo(),
                'post_excerpt' => self::resumo(),
            ], true);
            $tem_tela = !is_wp_error($r);
        }
        if ($tem_tela) {
            CC_Config::salvar(['entrar_pagina' => (int) $p->ID]);
            update_option(self::OPCAO, self::VERSAO, false);
        }
    }

    /** a página de entrar sem senha, se estiver pronta */
    private static function url_da_tela(): string {
        if (!self::pronto() || !CC_Entrar::pagina()) {
            return '';
        }
        return (string) get_permalink(CC_Entrar::pagina());
    }

    /** o destino leva ao site (e não ao painel)? */
    public static function destino_do_site(string $destino): bool {
        if ('' === $destino) {
            return false;
        }
        $caminho = (string) wp_parse_url($destino, PHP_URL_PATH);
        $host    = (string) wp_parse_url($destino, PHP_URL_HOST);
        if ('' !== $host && $host !== (string) wp_parse_url(home_url('/'), PHP_URL_HOST)) {
            return false;
        }
        return !preg_match('#/wp-(admin|login\.php)#', $caminho);
    }

    public static function desviar(): void {
        if ('GET' !== ($_SERVER['REQUEST_METHOD'] ?? '') || is_user_logged_in()) {
            return;
        }
        $acao = isset($_GET['action']) ? sanitize_key((string) $_GET['action']) : 'login'; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        if ('login' !== $acao || isset($_GET['interim-login']) || isset($_GET['reauth'])) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            return;
        }
        $destino = isset($_GET['redirect_to']) ? esc_url_raw(wp_unslash((string) $_GET['redirect_to'])) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $tela = self::url_da_tela();
        if ('' === $tela || !self::destino_do_site($destino)) {
            return;
        }
        wp_safe_redirect(add_query_arg('redirect_to', rawurlencode($destino), $tela));
        exit;
    }

    public static function aviso($mensagem) {
        $tela = self::url_da_tela();
        if ('' === $tela) {
            return $mensagem;
        }
        return $mensagem . '<p class="message">Vai fazer um curso ou um webinar? <a href="' . esc_url($tela) . '"><strong>Entre sem senha</strong></a>, com Google ou com um link no e-mail. Esta tela é da equipe do site.</p>';
    }

    public static function aviso_painel(): void {
        if (!current_user_can('manage_options') || !self::pronto() || CC_Entrar::pagina()) {
            return;
        }
        $p = self::pagina_do_tema();
        if (!$p) {
            return;
        }
        echo '<div class="notice notice-warning"><p><b>Em que regime:</b> a página <a href="' . esc_url(get_edit_post_link($p->ID)) . '">Entrar</a> foi editada à mão e não tem a tela de entrar sem senha. Ponha <code>[cc_entrar]</code> no texto dela, salve e recarregue: o curso passa a usá-la no lugar do login do WordPress.</p></div>';
    }
}

EmQueRegime_Entrar::iniciar();
