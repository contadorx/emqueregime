<?php
/**
 * Manifestação de interesse de escritórios na pesquisa: [emqueregime_adesao],
 * no fim da página A pesquisa (/a-pesquisa/).
 *
 * O QUE ESTE FORMULÁRIO É, e o que não é. É um "quero saber mais" de um
 * escritório de contabilidade. NÃO é adesão formal nem consentimento de
 * participação: esses só existem depois da aprovação do Comitê de Ética, com o
 * termo próprio. Por isso o formulário não pede nenhum dado de cliente, e o
 * texto da página diz isso antes do botão.
 *
 * PARA ONDE VAI. Para o Caderno Newsletter, numa lista própria e não pública
 * ("Pesquisa com escritórios"), com a tag "Pesquisa · escritórios" e os campos
 * do escritório gravados no contato. A lista própria é o que impede o
 * escritório de receber a newsletter sem ter pedido: só entra na lista da
 * newsletter quem marca a caixa opcional.
 *
 * Sem o Caderno Newsletter ativo, guarda numa entrada privada do painel
 * (tipo eqr_interesse), visível só para administradores. Nenhum `$wpdb` aqui:
 * a regra 2 do plugin vale também para este arquivo.
 */

if (!defined('ABSPATH')) {
    exit;
}

final class EmQueRegime_Adesao {

    const ACAO  = 'eqr_interesse';
    const TAG   = 'Pesquisa · escritórios';
    const LISTA = 'Pesquisa com escritórios';
    const ACEITE = 'Aceito que o pesquisador responsável (Leandro Batista de Oliveira) guarde estes dados e me contate por e-mail ou telefone sobre o projeto de pesquisa de mestrado. Isto não é adesão nem consentimento de participação, que só acontecem depois da aprovação no Comitê de Ética. Posso pedir a exclusão a qualquer momento em contato@emqueregime.com.br.';

    const ABERTURAS = [
        'ate2'   => 'Até 2 por mês',
        '3a5'    => '3 a 5 por mês',
        '6a10'   => '6 a 10 por mês',
        'mais10' => 'Mais de 10 por mês',
    ];

    public static function iniciar(): void {
        add_shortcode('emqueregime_adesao', [self::class, 'formulario']);
        add_action('admin_post_nopriv_' . self::ACAO, [self::class, 'receber']);
        add_action('admin_post_' . self::ACAO, [self::class, 'receber']);
        add_action('init', [self::class, 'tipo_privado']);
        add_action('init', [self::class, 'migrar'], 30);
    }

    /** a seção que entra no fim da página A pesquisa */
    public static function secao(): string {
        return "\n\n<h2>Quero participar</h2>\n\n"
            . "<p>Se o seu escritório abre empresas e quer participar quando a pesquisa começar, deixe o contato. É só uma manifestação de interesse: nenhum dado de cliente é pedido agora, e a participação, se acontecer, vem com um termo próprio depois da aprovação no Comitê de Ética.</p>\n\n"
            . "[emqueregime_adesao]";
    }

    /**
     * Uma vez só: põe o formulário no fim da página A pesquisa (/a-pesquisa/),
     * se ela ainda tiver o texto do tema e não tiver o formulário. Texto mexido
     * à mão não é tocado.
     */
    public static function migrar(): void {
        if ((int) get_option('eqr_adesao_versao') >= 1) {
            return;
        }
        $p = get_page_by_path('a-pesquisa');
        if ($p instanceof WP_Post && false === strpos($p->post_content, '[emqueregime_adesao')
            && false !== strpos($p->post_content, 'A ferramenta é gratuita e de código aberto')) {
            wp_update_post(['ID' => $p->ID, 'post_content' => rtrim($p->post_content) . self::secao()]);
        }
        update_option('eqr_adesao_versao', 1, false);
    }

    /** o guarda-volumes para quando o Caderno Newsletter não estiver ativo */
    public static function tipo_privado(): void {
        register_post_type('eqr_interesse', [
            'label'           => 'Interesse na pesquisa',
            'public'          => false,
            'show_ui'         => true,
            'show_in_menu'    => true,
            'menu_icon'       => 'dashicons-groups',
            'capability_type' => 'post',
            'capabilities'    => ['create_posts' => 'do_not_allow'],
            'map_meta_cap'    => true,
            'supports'        => ['title', 'editor'],
        ]);
    }

    public static function formulario(): string {
        if (function_exists('wp_enqueue_style')) {
            wp_enqueue_style('eqr-estudo');
        }
        $estado = isset($_GET['interesse']) ? sanitize_key((string) $_GET['interesse']) : '';
        if ('ok' === $estado) {
            return '<div class="eqr eqr-caixa eqr-adesao"><p class="eqr-veredito">Recebido. Obrigado.</p><p>O pesquisador entra em contato pelo e-mail informado. Até a aprovação no Comitê de Ética, o contato é só para explicar o projeto: nenhum dado de cliente é pedido nesta fase.</p></div>';
        }
        $acao = esc_url(admin_url('admin-post.php'));
        ob_start(); ?>
<form class="eqr eqr-caixa eqr-form eqr-adesao" method="post" action="<?php echo $acao; ?>">
  <?php if ('erro' === $estado) : ?><p class="eqr-compartilhado">Confira os campos marcados com * e o aceite, e envie de novo.</p><?php endif; ?>
  <input type="hidden" name="action" value="<?php echo esc_attr(self::ACAO); ?>">
  <?php wp_nonce_field(self::ACAO, 'eqr_n'); ?>
  <p class="eqr-isca" aria-hidden="true"><label>Não preencha <input type="text" name="eqr_site" tabindex="-1" autocomplete="off"></label></p>
  <label for="eqr-i-esc">Escritório *</label><input id="eqr-i-esc" name="escritorio" required maxlength="120" autocomplete="organization">
  <label for="eqr-i-nome">Responsável *</label><input id="eqr-i-nome" name="nome" required maxlength="80" autocomplete="name">
  <label for="eqr-i-email">E-mail *</label><input id="eqr-i-email" name="email" type="email" required maxlength="120" autocomplete="email">
  <label for="eqr-i-tel">Telefone ou WhatsApp</label><input id="eqr-i-tel" name="telefone" type="tel" maxlength="30" autocomplete="tel">
  <div class="eqr-duas">
    <div><label for="eqr-i-cid">Cidade *</label><input id="eqr-i-cid" name="cidade" required maxlength="80" autocomplete="address-level2"></div>
    <div><label for="eqr-i-uf">UF *</label><input id="eqr-i-uf" name="uf" required maxlength="2" pattern="[A-Za-z]{2}" autocomplete="address-level1"></div>
  </div>
  <label for="eqr-i-ab">Aberturas de empresa por mês, em média *</label>
  <select id="eqr-i-ab" name="aberturas" required><option value="">Escolha</option><?php foreach (self::ABERTURAS as $k => $t) { echo '<option value="' . esc_attr($k) . '">' . esc_html($t) . '</option>'; } ?></select>
  <label class="eqr-caixinha"><input type="checkbox" name="aceite" value="1" required> <span><?php echo esc_html(self::ACEITE); ?> *</span></label>
  <label class="eqr-caixinha"><input type="checkbox" name="newsletter" value="1"> <span>Quero receber também a newsletter do Em que regime (opcional).</span></label>
  <p><button type="submit" class="eqr-btn">Quero saber mais</button></p>
  <p class="eqr-meta">Os dados ficam no site e não são compartilhados. Ver a <a href="<?php echo esc_url(home_url('/politica-de-privacidade/')); ?>">política de privacidade</a>.</p>
</form>
<?php
        return (string) ob_get_clean();
    }

    /** lê e limpa o que veio do formulário; null se faltar algo obrigatório */
    public static function dados(array $p): ?array {
        $t = static function (string $k, int $max) use ($p): string {
            return isset($p[$k]) ? mb_substr(trim(sanitize_text_field(wp_unslash((string) $p[$k]))), 0, $max) : '';
        };
        $d = [
            'escritorio' => $t('escritorio', 120),
            'nome'       => $t('nome', 80),
            'email'      => sanitize_email($t('email', 120)),
            'telefone'   => $t('telefone', 30),
            'cidade'     => $t('cidade', 80),
            'uf'         => strtoupper($t('uf', 2)),
            'aberturas'  => $t('aberturas', 10),
            'newsletter' => !empty($p['newsletter']),
        ];
        $ok = $d['escritorio'] !== '' && $d['nome'] !== '' && is_email($d['email'])
            && $d['cidade'] !== '' && preg_match('/^[A-Z]{2}$/', $d['uf'])
            && isset(self::ABERTURAS[$d['aberturas']]) && !empty($p['aceite']);
        return $ok ? $d : null;
    }

    public static function receber(): void {
        $volta = wp_get_referer() ?: home_url('/a-pesquisa/');
        $volta = remove_query_arg('interesse', $volta);
        $p = $_POST; // phpcs:ignore WordPress.Security.NonceVerification -- conferido abaixo
        if (empty($p['eqr_n']) || !wp_verify_nonce((string) $p['eqr_n'], self::ACAO) || !empty($p['eqr_site'])) {
            wp_safe_redirect(add_query_arg('interesse', 'erro', $volta));
            exit;
        }
        /* até 5 envios por hora por endereço de rede */
        $ip  = isset($_SERVER['REMOTE_ADDR']) ? (string) $_SERVER['REMOTE_ADDR'] : '';
        $chave = 'eqr_int_' . md5($ip);
        $n = (int) get_transient($chave);
        if ($n >= 5) {
            wp_safe_redirect(add_query_arg('interesse', 'erro', $volta));
            exit;
        }
        set_transient($chave, $n + 1, HOUR_IN_SECONDS);

        $d = self::dados($p);
        if (!$d) {
            wp_safe_redirect(add_query_arg('interesse', 'erro', $volta));
            exit;
        }
        self::guardar($d);
        wp_safe_redirect(add_query_arg('interesse', 'ok', $volta));
        exit;
    }

    /** grava no Caderno Newsletter quando ele existe; senão, na entrada privada */
    public static function guardar(array $d): string {
        $campos = [
            'escritorio' => $d['escritorio'],
            'telefone'   => $d['telefone'],
            'cidade'     => $d['cidade'],
            'uf'         => $d['uf'],
            'aberturas_mes' => self::ABERTURAS[$d['aberturas']],
        ];
        if (class_exists('CN_Formulario') && class_exists('CN_Contatos') && class_exists('CN_Config')
            && method_exists('CN_Formulario', 'inscrever') && method_exists('CN_Contatos', 'gravar_campos')) {
            $listas = [(int) CN_Contatos::criar_lista(self::LISTA, 'Escritórios que pediram contato sobre o projeto de pesquisa de mestrado.', 0)];
            if ($d['newsletter']) {
                $listas[] = (int) CN_Config::get('lista_padrao');
            }
            $r = CN_Formulario::inscrever($d['email'], $d['nome'], array_filter($listas), [self::TAG], 'pesquisa', false, self::ACEITE);
            if (!empty($r['contato'])) {
                CN_Contatos::gravar_campos((int) $r['contato'], $campos);
                return 'newsletter';
            }
        }
        wp_insert_post([
            'post_type'    => 'eqr_interesse',
            'post_status'  => 'private',
            'post_title'   => $d['escritorio'] . ' · ' . $d['cidade'] . '/' . $d['uf'],
            'post_content' => implode("\n", [
                'Responsável: ' . $d['nome'],
                'E-mail: ' . $d['email'],
                'Telefone: ' . $d['telefone'],
                'Aberturas: ' . self::ABERTURAS[$d['aberturas']],
                'Newsletter: ' . ($d['newsletter'] ? 'sim' : 'não'),
                'Aceite: ' . self::ACEITE,
                'Data: ' . current_time('mysql'),
            ]),
        ]);
        return 'painel';
    }
}

EmQueRegime_Adesao::iniciar();
