<?php
/* Assunto (categoria), etiqueta e busca. */
get_header();
$cor = '#0b1f4b';
if (is_category()) {
    $c = get_queried_object();
    $as = eqrt_assuntos();
    if (isset($as[$c->slug])) $cor = $as[$c->slug][2];
}
?>
<section class="band" style="background:<?php echo esc_attr($cor); ?>;color:#fff"><div class="in">
<?php if (is_post_type_archive()) : ?>
<h1><?php post_type_archive_title(); ?></h1>
<p class="lead">Gratuitos, para contadores e equipes de escritório. Aulas curtas, cada uma com uma tarefa para a próxima abertura.</p>
<?php else : ?>
<span class="rot" style="color:#fff;opacity:.85"><?php echo is_search() ? 'Busca' : (is_tag() ? 'Etiqueta' : 'Assunto'); ?></span>
<h1><?php echo is_search() ? esc_html('Resultados para “' . get_search_query() . '”') : esc_html(single_term_title('', false)); ?></h1>
<?php endif; ?>
<?php if (term_description()) : ?><div class="lead"><?php echo wp_kses_post(term_description()); ?></div><?php endif; ?>
</div></section>
<section class="band"><div class="in">
<?php if (is_post_type_archive() && shortcode_exists('cc_cursos')) : echo do_shortcode('[cc_cursos]'); elseif (have_posts()) : ?>
<div class="grade"><?php $i = 0; while (have_posts()) { the_post(); echo eqrt_cartao(get_post(), $i++); } ?></div>
<div class="paginacao"><?php echo paginate_links(); ?></div>
<?php else : ?>
<p>Nada encontrado. <a href="<?php echo esc_url(home_url('/noticias/')); ?>">Ver todas as notícias e guias</a>.</p>
<?php endif; ?>
</div></section>
<?php get_footer();
