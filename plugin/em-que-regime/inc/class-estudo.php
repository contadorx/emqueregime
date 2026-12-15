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
    <fieldset class="eqr-grupo">
      <legend>O negócio <span class="eqr-quem">quem está abrindo preenche</span></legend>
      <label for="eqr-receita">Faturamento previsto por mês</label><div class="eqr-moeda"><span>R$</span><input id="eqr-receita" data-k="receita" data-mascara="moeda" type="text" inputmode="numeric" autocomplete="off"></div>
      <label id="eqr-ats-rot">O que a empresa vai vender, e quanto de cada coisa</label>
      <div class="eqr-ats" data-eqr-ats aria-labelledby="eqr-ats-rot"></div>
      <div class="eqr-ats-pe"><button type="button" class="eqr-mini" data-eqr-ats-mais>+ Outra atividade</button><span class="eqr-meta" data-eqr-ats-soma></span></div>
      <p class="eqr-ajuda">O <b>tipo</b> de cada atividade decide o anexo do Simples e é classificação fiscal: se você está abrindo, escolha o mais próximo e deixe o escritório confirmar. Fator R: serviço que vai ao Anexo III com folha de 28% da receita ou mais, e ao V abaixo disso. Anexo IV: obra, limpeza, vigilância, advocacia.</p>
      <label for="eqr-folha">Folha de salários por mês</label><div class="eqr-moeda"><span>R$</span><input id="eqr-folha" data-k="folha" data-mascara="moeda" type="text" inputmode="numeric" autocomplete="off"></div>
      <label for="eqr-prolabore">Pró-labore dos sócios por mês</label><div class="eqr-moeda"><span>R$</span><input id="eqr-prolabore" data-k="prolabore" data-mascara="moeda" type="text" inputmode="numeric" autocomplete="off"></div>
      <label for="eqr-pj">Vendas para empresas (da receita)</label><div class="eqr-pct"><input id="eqr-pj" data-k="pj" data-mascara="pct" data-max="100" type="text" inputmode="numeric" autocomplete="off"><span>%</span></div>
      <label>Consegue reajustar preço com os clientes?</label>
      <div class="eqr-seg" data-seg="preco"><button type="button" data-v="1">Sim</button><button type="button" data-v="0">Não, o preço é travado</button><button type="button" data-v="liq">Eles compram pelo valor sem impostos</button></div>
      <p class="eqr-ajuda">Grande empresa costuma fechar o valor sem impostos e somar os tributos por fora. Se é assim com os seus clientes, escolha a terceira opção: o IBS e a CBS por fora entram em cima do preço e voltam para eles como crédito, sem reajuste a negociar.</p>
    </fieldset>
    <fieldset class="eqr-grupo">
      <legend>A parte fiscal <span class="eqr-quem">o escritório preenche</span></legend>
      <label for="eqr-compras">Compras que geram crédito (da receita)</label><div class="eqr-pct"><input id="eqr-compras" data-k="compras" data-mascara="pct" data-max="90" type="text" inputmode="numeric" autocomplete="off"><span>%</span></div>
      <label>Das empresas clientes, quantas aproveitam crédito de IBS/CBS?</label>
      <div class="eqr-seg" data-seg="qual"><button type="button" data-v="nr">Não sei</button><button type="button" data-v="0">Nenhuma</button><button type="button" data-v=".25">Poucas</button><button type="button" data-v=".5">Metade</button><button type="button" data-v=".75">A maioria</button><button type="button" data-v="1">Todas</button></div>
      <p class="eqr-ajuda">Cliente do Simples, MEI ou órgão público normalmente não aproveita crédito integral.</p>
    </fieldset>
    <div class="eqr-grupo eqr-partilha">
      <b>Preencher a dois</b>
      <p class="eqr-ajuda">Quem abre sabe o negócio; o escritório sabe a parte fiscal. Qualquer um começa: copie o link, mande para o outro lado, e quem recebe completa a sua parte e devolve. As respostas vão dentro do próprio link e não passam pelo nosso servidor. Em 2027, no acesso do escritório, o caso fica salvo e o fundador recebe o convite por e-mail.</p>
      <p class="eqr-partilha-acoes"><button type="button" class="eqr-btn eqr-contorno" data-eqr-link>Copiar o link com as respostas</button> <a class="eqr-mini" data-eqr-email href="#">Mandar por e-mail</a></p>
      <input type="text" readonly class="eqr-link" data-eqr-link-txt hidden aria-label="Link do estudo">
    </div>
    <p><button type="button" class="eqr-btn eqr-contorno" data-eqr-limpar>Voltar ao exemplo</button></p>
  </form>
  <div class="eqr-caixa">
    <p class="eqr-compartilhado" data-eqr-recebido hidden>Você abriu um estudo compartilhado. Confira a sua parte, ajuste o que precisar e devolva o link.</p>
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
