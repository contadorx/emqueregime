/* Em que regime: a tela do estudo. Só apresentação; o cálculo é do motor (window.EmQueRegime). */
(function () {
  "use strict";
  var M = window.EmQueRegime;
  if (!M) return;
  var brl = function (v) { return "R$ " + Math.round(v).toLocaleString("pt-BR"); };
  var pct = function (v) { return (v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%"; };
  /* Máscaras: valores em reais com milhar e centavos (40.000,00) e percentuais inteiros. */
  var moeda = function (n) { return (+n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var digitos = function (s) { return String(s).replace(/\D/g, ""); };
  function lerCampo(c) {
    if (c.dataset.mascara === "moeda") { var d = digitos(c.value); return d ? +d / 100 : 0; }
    if (c.dataset.mascara === "pct") { var p = +digitos(c.value) || 0; var mx = +c.dataset.max || 100; return Math.min(p, mx); }
    return c.value;
  }
  function mostrarCampo(c, val) {
    if (c.dataset.mascara === "moeda") c.value = moeda(val);
    else if (c.dataset.mascara === "pct") c.value = String(Math.round(+val || 0));
    else c.value = val;
  }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var nomes = { simples_puro: "Simples por dentro", simples_hibrido: "Simples por fora", presumido: "Lucro Presumido", real: "Lucro Real" };
  var sai = function (s) { return (M.SAIDAS[s] && M.SAIDAS[s].titulo) || s; };
  var EXEMPLO = { setor: "servicos", receita: 40000, folha: 6000, prolabore: 4000, compras: 15, pj: 90, qual: ".75", preco: "1" };

  function entrada(v) {
    var e = Object.assign({}, M.ENTRADA_PADRAO);
    e.nome_negocio = "Estudo";
    e.setor = v.setor;
    e.receita_mensal = +v.receita || 0;
    e.folha_mensal = +v.folha || 0;
    e.prolabore_mensal = +v.prolabore || 0;
    e.compras_credito = (+v.compras || 0) / 100;
    e.venda_pj = (+v.pj || 0) / 100;
    e.clientes_credito = v.qual === "nr" ? 0 : +v.qual;
    e.qual_respondido = v.qual !== "nr";
    e.poder_preco = v.preco === "1";
    return e;
  }
  function linhas(c) {
    var rs = c.comparativo.regimes, max = Math.max.apply(null, rs.map(function (r) { return r.total; }));
    return rs.map(function (r) {
      var menor = r.regime === c.comparativo.menor.regime ? " eqr-menor" : "";
      return '<div class="eqr-linha' + menor + '"><span>' + (nomes[r.regime] || esc(r.nome)) + '</span><div class="eqr-trilho"><i style="width:' + (r.total / max * 100).toFixed(1) + '%"></i></div><b>' + brl(r.total) + ' <small>' + pct(r.sobre_receita) + "</small></b></div>";
    }).join("");
  }
  function abas(r, atual) {
    return r.cenarios.map(function (c) { return '<button type="button" data-c="' + c.chave + '" aria-pressed="' + (c.chave === atual) + '">' + esc(c.rotulo) + "</button>"; }).join("");
  }
  function q(raiz, sel) { return raiz.querySelector(sel); }

  function montarExemplo(raiz) {
    var r = M.estudarAbertura(entrada(EXEMPLO)), cen = "base";
    q(raiz, "[data-eqr-ver]").textContent = r.estavel
      ? "Menor carga nos três cenários: " + nomes[r.recomendado.regime] + ". Recolher por fora: " + sai(r.decisao.saida).toLowerCase() + "."
      : "O regime de menor carga muda conforme o faturamento.";
    function desenhar() {
      q(raiz, "[data-eqr-abas]").innerHTML = abas(r, cen);
      q(raiz, "[data-eqr-bar]").innerHTML = linhas(r.cenarios.find(function (c) { return c.chave === cen; }));
    }
    q(raiz, "[data-eqr-abas]").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { cen = b.dataset.c; desenhar(); } });
    desenhar();
  }

  function montarEstudo(raiz) {
    var v = Object.assign({}, EXEMPLO), cen = "base";
    var campos = raiz.querySelectorAll("[data-k]");
    function seg(nome, val) { raiz.querySelectorAll('[data-seg="' + nome + '"] button').forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === val); }); }
    function escrever() { campos.forEach(function (c) { mostrarCampo(c, v[c.dataset.k]); }); seg("qual", v.qual); seg("preco", v.preco); }
    function calc() {
      var r;
      try { r = M.estudarAbertura(entrada(v)); } catch (err) { q(raiz, "[data-eqr-ver]").textContent = "Confira os números: o estudo não fechou com estes dados."; return; }
      q(raiz, "[data-eqr-ver]").textContent = r.estavel ? "Menor carga nos três cenários: " + nomes[r.recomendado.regime] : "O regime de menor carga muda conforme o faturamento";
      q(raiz, "[data-eqr-concl]").textContent = M.conclusaoDaAbertura(r);
      q(raiz, "[data-eqr-abas]").innerHTML = abas(r, cen);
      var c = r.cenarios.find(function (x) { return x.chave === cen; }) || r.cenarios[1];
      q(raiz, "[data-eqr-bar]").innerHTML = linhas(c);
      var hib = c.comparativo.regimes.find(function (x) { return x.regime === "simples_hibrido"; });
      q(raiz, "[data-eqr-credito]").textContent = "Neste cenário, a receita é de " + brl(c.receita_anual) + " por ano, no anexo " + c.anexo + " do Simples. Com o Simples por fora, o cliente aproveita " + brl(hib ? hib.credito_ao_cliente : 0) + " de crédito por ano.";
      var b = ['<div class="eqr-bloco"><b>Recolher IBS e CBS por fora do DAS: ' + esc(sai(r.decisao.saida)) + ".</b> " + esc(r.decisao.resultado.motivo || "") + "</div>"];
      if (r.fator_r && r.fator_r.aplicavel && r.fator_r.frase) b.push('<div class="eqr-bloco"><b>Fator R.</b> ' + esc(r.fator_r.frase) + "</div>");
      (r.viradas || []).forEach(function (x) {
        b.push('<div class="eqr-bloco"><b>Ponto de virada.</b> ' + esc(M.fraseDaVirada(x).replace(/\bS([123])\b/g, function (m, n) { return "“" + sai("S" + n).toLowerCase() + "”"; })) + "</div>");
      });
      (r.alertas || []).forEach(function (a) { b.push('<div class="eqr-bloco eqr-alerta">' + esc(a) + "</div>"); });
      q(raiz, "[data-eqr-blk]").innerHTML = b.join("").replace(/(\d)\.(\d+)×/g, "$1,$2×");
      q(raiz, "[data-eqr-mem]").innerHTML = "<tr><th>Passo</th><th>Conta</th><th>Resultado</th></tr>" + (r.memoria || []).map(function (p) {
        return "<tr><td>" + esc(p.passo) + "</td><td>" + esc(p.substituicao) + "</td><td>" + esc(p.resultado) + "</td></tr>";
      }).join("");
    }
    q(raiz, "[data-eqr-aliq]").textContent = pct(M.PARAMETROS_2027.aliquota);
    raiz.querySelector("form").addEventListener("input", function (e) {
      var alvo = e.target;
      if (alvo && alvo.dataset && alvo.dataset.mascara) {
        var val = lerCampo(alvo);
        mostrarCampo(alvo, val);
        try { alvo.setSelectionRange(alvo.value.length, alvo.value.length); } catch (x) {}
      }
      campos.forEach(function (c) { v[c.dataset.k] = lerCampo(c); });
      calc();
    });
    raiz.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var s = b.closest("[data-seg]");
      if (s) { v[s.dataset.seg] = b.dataset.v; seg(s.dataset.seg, b.dataset.v); calc(); return; }
      if (b.closest("[data-eqr-abas]")) { cen = b.dataset.c; calc(); return; }
      if (b.hasAttribute("data-eqr-limpar")) { v = Object.assign({}, EXEMPLO); cen = "base"; escrever(); calc(); }
    });
    escrever(); calc();
  }

  document.querySelectorAll('[data-eqr="exemplo"]').forEach(montarExemplo);
  document.querySelectorAll('[data-eqr="estudo"]').forEach(montarEstudo);
})();
