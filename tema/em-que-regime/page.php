<?php
/*
 * Página: faixa azul com o título e o resumo (o "Resumo" da página, se houver),
 * e o conteúdo numa faixa clara. O estudo, os cursos, os webinars, a newsletter
 * e o formulário de escritórios entram pelos shortcodes dos plugins.
 */
get_header(); while (have_posts()) : the_post(); ?>
<section class="band escuro"><div class="in">
<h1><?php the_title(); ?></h1>
<?php if (has_excerpt()) : ?><p class="lead"><?php echo esc_html(get_the_excerpt()); ?></p><?php endif; ?>
</div></section>
<section class="band alt"><div class="in conteudo"><?php the_content(); ?></div></section>
<?php endwhile; get_footer();
