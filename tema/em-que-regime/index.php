<?php
/* Reserva: o WordPress usa home.php, front-page.php, single.php, page.php e archive.php. */
get_header(); ?>
<section class="band"><div class="in">
<?php if (have_posts()) : ?><div class="grade"><?php $i = 0; while (have_posts()) { the_post(); echo eqrt_cartao(get_post(), $i++); } ?></div>
<div class="paginacao"><?php echo paginate_links(); ?></div><?php else : ?><p>Nada por aqui.</p><?php endif; ?>
</div></section>
<?php get_footer();
