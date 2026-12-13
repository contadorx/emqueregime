<?php get_header(); ?>
<section class="band escuro"><div class="in hero">
<div>
<span class="rot">Gratuito · para contador e fundador</span>
<h1>Antes de abrir o CNPJ, escolha o regime com números na mesa</h1>
<p class="lead">Três cenários de faturamento, a carga de cada regime, o crédito que o cliente empresa aproveita e o ponto em que a escolha muda.</p>
<p style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="<?php echo esc_url(home_url('/estudo/')); ?>">Fazer um estudo</a><a class="btn contorno" href="<?php echo esc_url(home_url('/escritorios/')); ?>">Usar no escritório</a></p>
</div>
<?php echo eqrt_sc('[emqueregime_exemplo]', '<div class="caixa"><p>Ative o plugin Em que regime para ver o estudo de exemplo.</p></div>'); ?>
</div></section>

<section class="band alt"><div class="in">
<span class="rot">Como funciona</span><h2>Do primeiro contato à revisão</h2>
<div class="passos">
<div class="passo"><b>1. Triagem</b>Setor, clientes, compras, folha e receita prevista. Diz se há escolha de verdade.</div>
<div class="passo"><b>2. Estudo</b>Três cenários de receita, a carga de cada regime e o crédito do cliente.</div>
<div class="passo"><b>3. Reunião</b>O contador apresenta e o fundador explica a escolha com as próprias palavras.</div>
<div class="passo"><b>4. Termo</b>Regime, premissas, ponto de virada e a data em que a escolha volta à mesa.</div>
<div class="passo"><b>5. Revisão</b>Na janela seguinte, o estudo é reaberto e confrontado com o realizado.</div>
</div>
</div></section>

<?php $posts = get_posts(['numberposts' => 3, 'ignore_sticky_posts' => true]); if ($posts) : ?>
<section class="band"><div class="in">
<div style="display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap"><div><span class="rot">Notícias e guias</span><h2>O que mudou para quem abre empresa</h2></div><a href="<?php echo esc_url(home_url('/noticias/')); ?>">Ver todos →</a></div>
<div class="grade"><?php foreach ($posts as $i => $p) echo eqrt_cartao($p, $i); ?></div>
</div></section>
<?php endif; ?>

<section class="band alt"><div class="in grade">
<div class="curso"><div class="capa"><?php echo eqrt_capa_svg('escritorio', '#5b3fbf', 3); ?></div><div class="txt"><span class="rot">Curso gratuito · certificado</span><h3>Escolha de regime na abertura depois da reforma</h3><p class="meta">6 aulas curtas, cada uma com uma tarefa para o escritório</p><a class="btn" href="<?php echo esc_url(home_url('/cursos/')); ?>">Ver as aulas</a></div></div>
<div class="caixa" style="border:1px solid var(--rule)"><span class="rot">Webinars · online e grátis</span><h3>Encontros sobre a reforma e a abertura de empresas</h3><p class="meta">Com perguntas ao vivo e gravação depois.</p><a class="btn" href="<?php echo esc_url(home_url('/webinars/')); ?>">Ver a agenda</a></div>
<div class="caixa" style="border:1px solid var(--rule)"><span class="rot">Newsletter</span><h3>Uma vez por semana, o que mudou e um caso resolvido</h3>
<?php echo eqrt_sc('[caderno_newsletter botao="Assinar" origem="inicio" aceite="Quero receber a newsletter do Em que regime por e-mail. Posso sair quando quiser."]', '<p><a class="btn" href="' . esc_url(home_url('/newsletter/')) . '">Assinar</a></p>'); ?></div>
</div></section>
<?php get_footer();
