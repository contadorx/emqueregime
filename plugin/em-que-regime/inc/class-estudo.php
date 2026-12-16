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
      <p class="eqr-ajuda">Quanto você espera vender por mês no primeiro ano. Na dúvida, não se preocupe: o estudo calcula também com 40% a menos e com 50% a mais.</p>
      <label id="eqr-ats-rot">O que a empresa vai vender, e quanto de cada coisa</label>
      <div class="eqr-ats" data-eqr-ats aria-labelledby="eqr-ats-rot"></div>
      <div class="eqr-ats-pe"><button type="button" class="eqr-mini" data-eqr-ats-mais>+ Outra atividade</button><span class="eqr-meta" data-eqr-ats-soma></span></div>
      <p class="eqr-ajuda">Escolha o tipo mais parecido; o escritório confirma depois. <b>Consultoria, software, engenharia, design, saúde</b>: o anexo depende da folha (fator R). <b>Conserto, manutenção, academia, contabilidade, agência de viagem</b>: Anexo III. <b>Obra, limpeza, vigilância, advocacia</b>: Anexo IV.</p>
      <label for="eqr-folha">Salários dos empregados por mês</label><div class="eqr-moeda"><span>R$</span><input id="eqr-folha" data-k="folha" data-mascara="moeda" type="text" inputmode="numeric" autocomplete="off"></div>
      <p class="eqr-ajuda">Sem contar os sócios. Ainda sem equipe? Deixe zero.</p>
      <label for="eqr-prolabore">Pró-labore dos sócios por mês</label><div class="eqr-moeda"><span>R$</span><input id="eqr-prolabore" data-k="prolabore" data-mascara="moeda" type="text" inputmode="numeric" autocomplete="off"></div>
      <p class="eqr-ajuda">O salário que os sócios tiram da empresa, com INSS. Em serviço como consultoria e software, é ele que costuma decidir quanto imposto a empresa paga.</p>
      <label for="eqr-pj">Quanto do faturamento vem de empresas</label><div class="eqr-pct"><input id="eqr-pj" data-k="pj" data-mascara="pct" data-max="100" type="text" inputmode="numeric" autocomplete="off"><span>%</span></div>
      <p class="eqr-ajuda">Clientes com CNPJ. O resto vem de pessoas físicas.</p>
      <label>Consegue reajustar preço com os clientes?</label>
      <div class="eqr-seg" data-seg="preco"><button type="button" data-v="1">Sim</button><button type="button" data-v="0">Não, o preço é travado</button><button type="button" data-v="liq">Eles compram pelo valor sem impostos</button></div>
      <p class="eqr-ajuda">Grande empresa costuma fechar o valor sem impostos e somar os tributos por fora. Se é assim com os seus clientes, escolha a terceira opção: o IBS e a CBS por fora entram em cima do preço e voltam para eles como crédito, sem reajuste a negociar.</p>
    </fieldset>
    <fieldset class="eqr-grupo">
      <legend>A parte fiscal <span class="eqr-quem">o escritório preenche</span></legend>
      <label for="eqr-compras">Compras que geram crédito de IBS/CBS (da receita)</label><div class="eqr-pct"><input id="eqr-compras" data-k="compras" data-mascara="pct" data-max="90" type="text" inputmode="numeric" autocomplete="off"><span>%</span></div>
      <p class="eqr-ajuda">Mercadorias, insumos e serviços comprados de outras empresas. Na dúvida, mantenha 15%.</p>
      <label>Das empresas que compram de você, quantas estão no lucro presumido ou real?</label>
      <div class="eqr-seg" data-seg="qual"><button type="button" data-v="nr">Não sei</button><button type="button" data-v="0">Nenhuma</button><button type="button" data-v=".25">Poucas</button><button type="button" data-v=".5">Metade</button><button type="button" data-v=".75">A maioria</button><button type="button" data-v="1">Todas</button></div>
      <p class="eqr-ajuda">São elas que aproveitam todo o crédito. Empresa do Simples, MEI e órgão público quase não aproveitam.</p>
    </fieldset>
    <div class="eqr-grupo eqr-partilha">
      <b>Preencher a dois</b>
      <p class="eqr-ajuda">Quem abre sabe o negócio; o escritório sabe a parte fiscal. Qualquer um começa: copie o link, mande para o outro lado, e quem recebe completa a sua parte e devolve. As respostas vão dentro do próprio link e não passam pelo nosso servidor. Em 2027, no acesso do escritório, o caso fica salvo e o fundador recebe o convite por e-mail.</p>
      <p class="eqr-partilha-acoes"><button type="button" class="eqr-btn eqr-contorno" data-eqr-link>Copiar o link com as respostas</button> <a class="eqr-mini" data-eqr-email href="#">Mandar por e-mail</a></p>
      <input type="text" readonly class="eqr-link" data-eqr-link-txt hidden aria-label="Link do estudo">
    </div>
    <p><button type="button" class="eqr-btn eqr-contorno" data-eqr-limpar>Voltar ao exemplo</button></p>
  </form>
  <div class="eqr-caixa eqr-resultado" id="eqr-resultado" data-eqr-res>
    <p class="eqr-compartilhado" data-eqr-recebido hidden>Você abriu um estudo compartilhado. Confira a sua parte, ajuste o que precisar e devolva o link.</p>
    <h2 class="eqr-tit">Resposta curta</h2>
    <p class="eqr-aviso" data-eqr-ver hidden></p>
    <ol class="eqr-curta" data-eqr-curta></ol>
    <details class="eqr-gloss"><summary>O que quer dizer cada palavra</summary><dl>
      <dt>DAS</dt><dd>A guia única do Simples Nacional: um boleto por mês com quase todos os impostos juntos.</dd>
      <dt>Anexo</dt><dd>A tabela do Simples que vale para a sua atividade (I a V). Cada anexo tem uma alíquota diferente.</dd>
      <dt>Fator R</dt><dd>Para alguns serviços, a conta folha (salários + pró-labore) ÷ faturamento. Com 28% ou mais, a empresa fica no Anexo III, mais barato; abaixo, vai para o V.</dd>
      <dt>IBS e CBS</dt><dd>Os impostos novos da reforma, que substituem aos poucos PIS, Cofins, ICMS e ISS. Em 2027, quase todo o peso está na CBS.</dd>
      <dt>Crédito</dt><dd>A parte do imposto pago na compra que a empresa compradora desconta do imposto dela. Quanto mais crédito você entrega, mais barato você fica para o seu cliente.</dd>
      <dt>Por dentro e por fora</dt><dd>No Simples, o IBS e a CBS podem ir dentro do DAS (por dentro), com pouco crédito para o cliente, ou ser pagos à parte (por fora), com crédito cheio para o cliente e mais trabalho para a empresa.</dd>
      <dt>Janela de opção</dt><dd>Quando dá para trocar entre por dentro e por fora: em setembro (vale de janeiro a junho) e em março (vale de julho a dezembro). Na abertura, a escolha é feita no pedido do CNPJ.</dd>
    </dl></details>
    <h3 class="eqr-sub">Quanto de imposto a empresa paga por ano</h3>
    <div class="eqr-abas" data-eqr-abas></div>
    <div class="eqr-barras" data-eqr-bar></div>
    <p class="eqr-meta" data-eqr-credito></p>
    <div data-eqr-nota></div>
    <div data-eqr-muda></div>
    <div class="eqr-blocos" data-eqr-atencao></div>
    <p class="eqr-acoes"><a class="eqr-btn" href="<?php echo $entrar; ?>">Salvar e gerar o termo</a></p>
    <details class="eqr-contador"><summary>Para o contador: a conta completa</summary>
      <p class="eqr-concl" data-eqr-concl></p>
      <div class="eqr-blocos" data-eqr-blk></div>
      <p class="eqr-baixar"><button type="button" class="eqr-btn eqr-contorno" data-eqr-excel><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg> Baixar a base de cálculo (Excel)</button><span class="eqr-meta">A planilha é montada no seu navegador: os números não saem daqui.</span></p>
      <p><b>Memória de cálculo</b></p><div class="eqr-scroll"><table data-eqr-mem></table></div>
      <p class="eqr-meta">Premissa de IBS+CBS do motor: <span data-eqr-aliq></span>.</p>
    </details>
    <p class="eqr-meta">Não é recomendação: a decisão é do fundador com o seu contador.</p>
  </div>
  <a class="eqr-fixo" href="#eqr-resultado" data-eqr-fixo hidden></a>
</div>
<?php
        return (string) ob_get_clean();
    }
}

EmQueRegime_Estudo::iniciar();
