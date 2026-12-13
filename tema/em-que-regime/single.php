<?php
/* Webinars, cursos e outros tipos dos plugins usam o modelo de página: o layout de guia é só para posts. */
if (get_post_type() !== 'post') { require __DIR__ . '/page.php'; return; }
get_header(); while (have_posts()) : the_post();
$a = eqrt_assunto_do_post();
$conteudo = apply_filters('the_content', get_the_content());
$indice = eqrt_indice($conteudo);
?>
<section class="band"><div class="in">
<p class="meta"><a href="<?php echo esc_url(home_url('/')); ?>">Início</a> / <a href="<?php echo esc_url(home_url('/noticias/')); ?>">Notícias e guias</a> / <a href="<?php echo esc_url($a['link']); ?>"><?php echo esc_html($a['nome']); ?></a></p>
<div class="artigo">
<div>
<span class="rot"><?php echo eqrt_e_resposta_rapida() ? 'Resposta rápida' : 'Guia completo'; ?></span>
<?php $tags = get_the_tags(); if ($tags) : ?><div class="chips"><?php foreach ($tags as $t) { if ($t->slug !== 'resposta-rapida') echo '<a class="chip" href="' . esc_url(get_tag_link($t)) . '">' . esc_html($t->name) . '</a>'; } ?></div><?php endif; ?>
<h1><?php the_title(); ?></h1>
<?php if (has_excerpt()) : ?><p class="lead" style="color:var(--soft);opacity:1"><?php echo esc_html(get_the_excerpt()); ?></p><?php endif; ?>
<p class="meta"><?php echo esc_html(implode(' · ', array_filter([get_the_author(), get_the_date('d/m/Y'), eqrt_minutos() . ' min de leitura']))); ?></p>
<?php if (!eqrt_e_resposta_rapida()) : ?><div class="capa" style="border-radius:18px;overflow:hidden;aspect-ratio:16/6;margin:18px 0;position:relative"><?php echo eqrt_capa(null, 7); ?></div><?php endif; ?>
<article class="conteudo"><?php echo $conteudo; ?></article>
<p><a class="btn" href="<?php echo esc_url(home_url('/estudo/')); ?>">Fazer o estudo com os seus números</a></p>
</div>
<?php if (count($indice) > 1) : ?>
<aside class="toc"><b>Neste guia</b><ol><?php foreach ($indice as $x) echo '<li><a href="#' . esc_attr($x['id']) . '">' . esc_html($x['titulo']) . '</a></li>'; ?></ol></aside>
<?php endif; ?>
</div>
</div></section>
<?php
$rel = get_posts(['numberposts' => 3, 'post__not_in' => [get_the_ID()], 'category_name' => $a['slug'], 'ignore_sticky_posts' => true]);
if ($rel) : ?>
<section class="band alt"><div class="in"><h2>Para ir além</h2><div class="grade"><?php foreach ($rel as $i => $p) echo eqrt_cartao($p, $i); ?></div></div></section>
<?php endif; endwhile; get_footer();
