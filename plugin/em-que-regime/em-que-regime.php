<?php
/**
 * Plugin Name: Em que regime — Estudo de Abertura
 * Description: Estudo de abertura do Em que regime (shortcodes [emqueregime_estudo], [emqueregime_exemplo] e [emqueregime_adesao]) e o registro da pesquisa de mestrado nas cinco etapas do protocolo. O cálculo roda no navegador; nenhuma regra fiscal em PHP.
 * Plugin URI: https://github.com/contadorx/emqueregime
 * Author: Leandro Batista de Oliveira
 * Version: 0.1.7
 * Requires PHP: 8.0
 * License: MIT
 * License URI: https://opensource.org/licenses/MIT
 * Text Domain: em-que-regime
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * O ESQUELETO — W2.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * A REGRA QUE NÃO SE QUEBRA, e vale para todo arquivo PHP deste plugin:
 * **nenhuma regra fiscal aqui**. Alíquota, partilha por anexo e faixa, fator R,
 * três cenários, ponto de virada e crédito do adquirente são calculados pelo
 * bundle de `lib/motor.ts` no NAVEGADOR. O PHP recebe o resultado pronto e o
 * guarda. É o que faz a suíte de verificações do motor continuar valendo depois
 * do porte: o motor não é portado.
 *
 * A SEGUNDA REGRA: nenhum `$wpdb->` fora de `EmQueRegime_Acesso`. A suíte
 * (`testes/teste-acesso.php`) falha se achar — é o que, em PHP, substitui o que
 * a RLS fazia de graça no Postgres. Este arquivo é o primeiro que ela varre, e
 * é de propósito: enquanto o plugin tinha só a classe e o schema, a varredura
 * olhava ZERO arquivos e passava verde sem olhar nada. A asserção que confere
 * quantos arquivos ela viu pegou isso.
 */

if (!defined('ABSPATH')) {
    exit;
}

define('EQR_VERSAO', '0.1.7');
define('EQR_DIR', plugin_dir_path(__FILE__));

require_once EQR_DIR . 'inc/class-schema.php';
require_once EQR_DIR . 'inc/class-acesso.php';
require_once EQR_DIR . 'inc/class-estudo.php';
require_once EQR_DIR . 'inc/class-adesao.php';
require_once EQR_DIR . 'inc/class-entrar.php';

register_activation_hook(__FILE__, ['EmQueRegime_Schema', 'instalar']);

/**
 * A migração também corre em `init`, e não só na ativação.
 *
 * Em hospedagem compartilhada o plugin é atualizado por FTP com frequência, e
 * atualizar por FTP NÃO dispara o hook de ativação. Depender só dele deixaria o
 * schema atrás do código sem nenhum sinal — e o sinal apareceria como erro de
 * coluna inexistente, na tela, com o fundador na frente.
 *
 * `precisa_instalar()` compara uma opção: uma leitura de cache por requisição.
 */
add_action('init', function (): void {
    if (EmQueRegime_Schema::precisa_instalar()) {
        EmQueRegime_Schema::instalar();
    }
});

/**
 * A fábrica da classe de acesso.
 *
 * Existe para que as telas não tenham o que inventar: `new EmQueRegime_Acesso()`
 * sem usuário lança, e uma tela que não trate isso quebra em branco. Aqui
 * devolve `null`, e quem chama decide o que mostrar.
 *
 * NÃO RECEBE ESCRITÓRIO, e é a regra 2 em forma de assinatura: se esta função
 * aceitasse um id, ela seria o buraco por onde a regra sairia — a tela passaria
 * "o escritório do caso que estou abrindo" e o isolamento acabaria ali.
 */
function eqr_acesso(): ?EmQueRegime_Acesso {
    try {
        return new EmQueRegime_Acesso();
    } catch (RuntimeException $e) {
        return null;
    }
}
