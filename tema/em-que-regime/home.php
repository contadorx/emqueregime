<?php
/* A página de posts: Notícias e guias. */
get_header();
$destaque = is_paged() ? null : eqrt_texto_da_semana();
$rapida = eqrt_id_tag_rapida();
?>
<section class="band escuro"><div class="in">
<span class="rot">Notícias e guias</span><h1>A reforma e a abertura de empresas, explicadas com números</h1>
<p class="lead">Guias completos para estudar e respostas rápidas para consultar no meio do atendimento.</p>
<?php $news = eqrt_sc('[caderno_newsletter botao="Assinar" origem="noticias" aceite="Quero receber a newsletter do Em que regime por e-mail. Posso sair quando quiser, com um clique em qualquer e-mail."]'); if ($news) : ?>
<div class="news-topo"><b>Receba os guias por e-mail</b><p>Uma vez por semana: o que mudou para quem abre empresa e um caso resolvido com números.</p><?php echo $news; ?></div>
<?php endif; ?>
</div></section>
<section class="band"><div class="in">
<?php if ($destaque) : $a = eqrt_assunto_do_post($destaque); ?>
<h2>O texto da semana</h2>
<a class="destaque" href="<?php echo esc_url(get_permalink($destaque)); ?>"><div class="capa"><?php echo eqrt_capa($destaque, 7); ?></div><div class="txt"><span class="rot"><?php echo esc_html((eqrt_e_resposta_rapida($destaque) ? 'Resposta rápida' : 'Guia completo') . ' · ' . $a['nome']); ?></span><h2><?php echo esc_html(get_the_title($destaque)); ?></h2><p style="color:var(--soft)"><?php echo esc_html(wp_trim_words(get_the_excerpt($destaque), 30)); ?></p><span class="meta"><?php echo esc_html(eqrt_meta($destaque)); ?></span><span><span class="btn">Ler o guia</span></span></div></a>
<?php endif; ?>

<?php if (!is_paged()) : ?>
<h2 style="margin-top:44px">Por assunto</h2>
<div class="assuntos"><?php foreach (eqrt_assuntos() as $slug => $x) : $cat = get_category_by_slug($slug); ?>
<a class="assunto" href="<?php echo esc_url($cat ? get_category_link($cat) : home_url('/noticias/')); ?>" style="background:<?php echo esc_attr($x[2]); ?>"><b><?php echo esc_html($x[0]); ?></b><span><?php echo esc_html($x[1]); ?></span></a>
<?php endforeach; ?></div>
<?php endif; ?>

<?php
$guias = new WP_Query(['post_type' => 'post', 'posts_per_page' => 8, 'paged' => max(1, get_query_var('paged')), 'post__not_in' => $destaque ? [$destaque->ID] : [], 'tag__not_in' => array_filter([$rapida]), 'ignore_sticky_posts' => true]);
if ($guias->have_posts()) : ?>
<h2 style="margin-top:44px">Mais recentes</h2>
<div class="grade"><?php $i = 0; while ($guias->have_posts()) { $guias->the_post(); echo eqrt_cartao(get_post(), $i++); } wp_reset_postdata(); ?></div>
<div class="paginacao"><?php echo paginate_links(['total' => $guias->max_num_pages, 'current' => max(1, get_query_var('paged'))]); ?></div>
<?php endif; ?>

<?php if ($rapida && !is_paged()) : $rs = get_posts(['numberposts' => 8, 'tag_id' => $rapida]); if ($rs) : ?>
<h2 style="margin-top:44px">Respostas rápidas</h2>
<div class="lista"><?php foreach ($rs as $r) : $a = eqrt_assunto_do_post($r); ?>
<a href="<?php echo esc_url(get_permalink($r)); ?>"><span class="rot" style="color:<?php echo esc_attr($a['cor']); ?>">Resposta rápida · <?php echo esc_html($a['nome']); ?></span><b><?php echo esc_html(get_the_title($r)); ?></b><span class="meta"><?php echo esc_html(eqrt_minutos($r)); ?> min</span></a>
<?php endforeach; ?></div>
<?php endif; endif; ?>
</div></section>
<?php get_footer();
