<?php
/**
 * O estudo de abertura na página: dois shortcodes, nenhuma regra fiscal.
 *
 * [emqueregime_estudo]  o estudo aberto, sem cadastro, com formulário
 * [emqueregime_exemplo] o estudo de exemplo da página inicial (só o resultado)
 *
 * O cálculo é do motor TypeScript empacotado em assets/motor-abertura.js
 * (window.EmQueRegime). Este arquivo só entrega a marcação e os scripts:
 * nada do que o visitante digita chega ao servidor.
 */

if (!defined('ABSPATH')) {
    exit;
}

final class EmQueRegime_Estudo {

    public static function iniciar(): void {
        add_action('wp_enqueue_scripts', [self::class, 'registrar']);
        add_shortcode('emqueregime_estudo', [self::class, 'estudo']);
        add_shortcode('emqueregime_exemplo', [self::class, 'exemplo']);
    }

    public static function registrar(): void {
        $url = plugin_dir_url(EQR_DIR . 'em-que-regime.php');
        $v   = EQR_VERSAO;
        wp_register_script('eqr-motor', $url . 'assets/motor-abertura.js', [], $v, true);
        wp_register_script('eqr-estudo', $url . 'assets/estudo.js', ['eqr-motor'], $v, true);
        wp_register_style('eqr-estudo', $url . 'assets/estudo.css', [], $v);
    }

    private static function carregar(): void {
        wp_enqueue_script('eqr-estudo');
        wp_enqueue_style('eqr-estudo');
    }

    public static function exemplo(): string {
        self::carregar();
        return '<div class="eqr eqr-caixa" data-eqr="exemplo">'
            . '<p class="eqr-meta">' . esc_html__('Estudo de exemplo: serviço de software, R$ 40 mil por mês previstos, 90% vendido a empresas.', 'em-que-regime') . '</p>'
            . '<div class="eqr-veredito" data-eqr-ver></div>'
            . '<div class="eqr-abas" data-eqr-abas></div>'
            . '<div class="eqr-barras" data-eqr-bar></div>'
            . '<noscript><p>' . esc_html__('O estudo precisa de JavaScript para calcular.', 'em-que-regime') . '</p></noscript>'
            . '</div>';
    }

    public static function estudo(): string {
        self::carregar();
        $entrar = esc_url(home_url('/entrar/'));
        ob_start(); ?>
<div class="eqr eqr-estudo" data-eqr="estudo">
  <form class="eqr-caixa eqr-form" autocomplete="off" onsubmit="return false">
    <label for="eqr-setor"><?php esc_html_e('Setor', 'em-que-regime'); ?></label>
    <select id="eqr-setor" data-k="setor">
      <option value="servicos">Serviços</option><option value="comercio">Comércio</option><option value="industria">Indústria</option><option value="transporte_carga">Transporte de carga</option><option value="construcao">Construção</option>
    </select>
    <label for="eqr-receita">Faturamento previsto por mês</label><div class="eqr-moeda"><span>R$</span><input id="eqr-receita" data-k="receita" data-mascara="moeda" type="text" inputmode="numeric" autocomplete="off"></div>
    <label for="eqr-folha">Folha de salários por mês</label><div class="eqr-moeda"><span>R$</span><input id="eqr-folha" data-k="folha" data-mascara="moeda" type="text" inputmode="numeric" autocomplete="off"></div>
    <label for="eqr-prolabore">Pró-labore dos sócios por mês</label><div class="eqr-moeda"><span>R$</span><input id="eqr-prolabore" data-k="prolabore" data-mascara="moeda" type="text" inputmode="numeric" autocomplete="off"></div>
    <label for="eqr-compras">Compras que geram crédito (da receita)</label><div class="eqr-pct"><input id="eqr-compras" data-k="compras" data-mascara="pct" data-max="90" type="text" inputmode="numeric" autocomplete="off"><span>%</span></div>
    <label for="eqr-pj">Vendas para empresas (da receita)</label><div class="eqr-pct"><input id="eqr-pj" data-k="pj" data-mascara="pct" data-max="100" type="text" inputmode="numeric" autocomplete="off"><span>%</span></div>
    <label>Dessas empresas, quantas aproveitam crédito de IBS/CBS?</label>
    <div class="eqr-seg" data-seg="qual"><button type="button" data-v="nr">Não sei</button><button type="button" data-v="0">Nenhuma</button><button type="button" data-v=".25">Poucas</button><button type="button" data-v=".5">Metade</button><button type="button" data-v=".75">A maioria</button><button type="button" data-v="1">Todas</button></div>
    <label>Consegue renegociar preço com os clientes?</label>
    <div class="eqr-seg" data-seg="preco"><button type="button" data-v="1">Sim</button><button type="button" data-v="0">Não</button></div>
    <p><button type="button" class="eqr-btn eqr-contorno" data-eqr-limpar>Voltar ao exemplo</button></p>
  </form>
  <div class="eqr-caixa">
    <div class="eqr-veredito" data-eqr-ver></div>
    <p class="eqr-concl" data-eqr-concl></p>
    <div class="eqr-abas" data-eqr-abas></div>
    <div class="eqr-barras" data-eqr-bar></div>
    <p class="eqr-meta" data-eqr-credito></p>
    <div class="eqr-blocos" data-eqr-blk></div>
    <p class="eqr-baixar"><button type="button" class="eqr-btn eqr-contorno" data-eqr-excel><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg> Baixar a base de cálculo (Excel)</button><span class="eqr-meta">A planilha é montada no seu navegador: os números não saem daqui.</span></p>
    <details><summary>Memória de cálculo</summary><div class="eqr-scroll"><table data-eqr-mem></table></div></details>
    <p class="eqr-acoes"><a class="eqr-btn" href="<?php echo $entrar; ?>">Salvar e gerar o termo</a></p>
    <p class="eqr-meta">Premissa de IBS+CBS do motor: <span data-eqr-aliq></span>. Não é recomendação: a decisão é do fundador com o seu contador.</p>
  </div>
</div>
<?php
        return (string) ob_get_clean();
    }
}

EmQueRegime_Estudo::iniciar();
