<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="screen-reader-text" href="#conteudo">Pular para o conteúdo</a>
<header class="band" style="padding-block:0"><div class="in">
<a class="marca" href="<?php echo esc_url(home_url('/')); ?>"><i>?</i><?php bloginfo('name'); ?></a>
<nav id="nav" aria-label="Menu principal">
<?php
if (has_nav_menu('principal')) {
    wp_nav_menu(['theme_location' => 'principal', 'container' => false, 'items_wrap' => '%3$s', 'depth' => 1, 'walker' => new class extends Walker_Nav_Menu {
        public function start_el(&$out, $item, $depth = 0, $args = null, $id = 0) {
            $aria = in_array('current-menu-item', (array) $item->classes, true) || in_array('current-menu-parent', (array) $item->classes, true) ? ' aria-current="page"' : '';
            $out .= '<a href="' . esc_url($item->url) . '"' . $aria . '>' . esc_html($item->title) . '</a>';
        }
        public function end_el(&$out, $item, $depth = 0, $args = null) {}
    }]);
} else {
    eqrt_menu_padrao();
}
?>
</nav>
<form class="busca-topo" role="search" method="get" action="<?php echo esc_url(home_url('/')); ?>"><label class="screen-reader-text" for="busca-topo">Buscar no site</label><input id="busca-topo" type="search" name="s" placeholder="Buscar" value="<?php echo esc_attr(get_search_query()); ?>"><button type="submit" aria-label="Buscar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></button></form>
<a class="btn claro" href="<?php echo esc_url(home_url('/entrar/')); ?>" style="padding:9px 18px;min-height:40px">Entrar</a>
</div></header>
<main id="conteudo">
