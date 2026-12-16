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
  var EXEMPLO = { ats: [{ d: "Desenvolvimento de software", p: 100, t: "servico_fator_r" }], receita: 40000, folha: 6000, prolabore: 4000, compras: 15, pj: 90, qual: ".75", preco: "1" };
  var TIPOS = [
    ["comercio", "Revenda de produtos (Anexo I)"],
    ["industria", "Fabricação (Anexo II)"],
    ["servico_fator_r", "Consultoria, software… (fator R)"],
    ["servico_iii", "Conserto, manutenção… (Anexo III)"],
    ["servico_iv", "Obra, limpeza, vigilância (Anexo IV)"],
    ["transporte_carga", "Transporte de carga (Anexo III)"]
  ];
  /* As saídas do motor em linguagem de quem abre (fase 1, 16/12/2026). */
  var CURTO = {
    S1: "pagar por dentro do DAS",
    S2: "por dentro agora, preparando a troca",
    S3: "empate: decisão de quem abre",
    S4: "pagar por fora, com reajuste",
    S5: "pagar por fora"
  };
  var FAMILIA = { simples_puro: "Simples Nacional", simples_hibrido: "Simples Nacional", presumido: "Lucro Presumido", real: "Lucro Real" };
  var EIXO = { receita: "o faturamento", venda_pj: "a parte vendida a empresas", folha: "os salários", prolabore: "o pró-labore", compras_credito: "as compras com crédito" };
  var ROMANO = ["", "I", "II", "III", "IV", "V"];
  var MAX_ATS = 4;
  function copiaExemplo() { var c = Object.assign({}, EXEMPLO); c.ats = EXEMPLO.ats.map(function (a) { return Object.assign({}, a); }); return c; }
  function somaAts(v) { return v.ats.reduce(function (t, a) { return t + (+a.p || 0); }, 0); }

  function entrada(v) {
    var e = Object.assign({}, M.ENTRADA_PADRAO);
    e.nome_negocio = "Estudo";
    var ats = (v.ats || []).filter(function (a) { return (+a.p || 0) > 0 && M.TIPOS_ATIVIDADE[a.t]; });
    e.atividades = ats.map(function (a) { return { tipo: a.t, participacao: (+a.p || 0) / 100, descricao: String(a.d || "").slice(0, 60) }; });
    var maior = ats.reduce(function (x, y) { return !x || (+y.p > +x.p) ? y : x; }, null);
    e.setor = maior ? M.TIPOS_ATIVIDADE[maior.t].setor : "servicos";
    e.receita_mensal = +v.receita || 0;
    e.folha_mensal = +v.folha || 0;
    e.prolabore_mensal = +v.prolabore || 0;
    e.compras_credito = (+v.compras || 0) / 100;
    e.venda_pj = (+v.pj || 0) / 100;
    e.clientes_credito = v.qual === "nr" ? 0 : +v.qual;
    e.qual_respondido = v.qual !== "nr";
    e.poder_preco = v.preco === "1";
    e.clientes_pelo_liquido = v.preco === "liq";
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
  function anexosTexto(c) {
    var xs = (c.anexos && c.anexos.length ? c.anexos : [c.anexo]).map(function (a) { return ROMANO[a] || a; });
    return xs.length > 1 ? "nos anexos " + xs.slice(0, -1).join(", ") + " e " + xs[xs.length - 1] : "no anexo " + xs[0];
  }

  /* O link com as respostas: tudo vai no fragmento (#e=…), que o navegador não manda ao servidor. */
  function b64url(txt) { return btoa(unescape(encodeURIComponent(txt))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function deB64url(txt) { var t = txt.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; return decodeURIComponent(escape(atob(t))); }
  function codificar(v) {
    return b64url(JSON.stringify({ v: 1, r: v.receita, f: v.folha, l: v.prolabore, c: v.compras, j: v.pj, q: v.qual, p: v.preco, a: v.ats.map(function (a) { return [String(a.d || ""), +a.p || 0, a.t]; }) }));
  }
  function decodificar(hash) {
    var m = /(?:^#|&)e=([A-Za-z0-9_-]+)/.exec(hash || "");
    if (!m) return null;
    try {
      var o = JSON.parse(deB64url(m[1]));
      if (!o || o.v !== 1 || !Array.isArray(o.a)) return null;
      var num = function (x, mx) { x = +x; return isFinite(x) && x >= 0 ? Math.min(x, mx) : 0; };
      var ats = o.a.slice(0, MAX_ATS).filter(function (a) { return Array.isArray(a) && M.TIPOS_ATIVIDADE[a[2]]; })
        .map(function (a) { return { d: String(a[0] || "").slice(0, 60), p: Math.round(num(a[1], 100)), t: a[2] }; });
      if (!ats.length) return null;
      var quais = ["nr", "0", ".25", ".5", ".75", "1"];
      return {
        ats: ats, receita: num(o.r, 1e9), folha: num(o.f, 1e9), prolabore: num(o.l, 1e9),
        compras: Math.round(num(o.c, 90)), pj: Math.round(num(o.j, 100)),
        qual: quais.indexOf(String(o.q)) >= 0 ? String(o.q) : "nr", preco: ["0", "1", "liq"].indexOf(String(o.p)) >= 0 ? String(o.p) : "1"
      };
    } catch (x) { return null; }
  }

  function montarExemplo(raiz) {
    var r = M.estudarAbertura(entrada(EXEMPLO)), cen = "base";
    q(raiz, "[data-eqr-ver]").textContent = r.estavel
      ? "Menor carga nos três cenários: " + FAMILIA[r.recomendado.regime] + ". IBS e CBS: " + (CURTO[r.decisao.saida] || sai(r.decisao.saida).toLowerCase()) + "."
      : "O regime de menor carga muda conforme o faturamento.";
    function desenhar() {
      q(raiz, "[data-eqr-abas]").innerHTML = abas(r, cen);
      q(raiz, "[data-eqr-bar]").innerHTML = linhas(r.cenarios.find(function (c) { return c.chave === cen; }));
    }
    q(raiz, "[data-eqr-abas]").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { cen = b.dataset.c; desenhar(); } });
    desenhar();
  }

  /* Excel com a base de cálculo: SheetJS carregado só no clique; a planilha nasce no navegador. */
  var XLSX_URL = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
  function carregarXlsx() {
    return new Promise(function (ok, erro) {
      if (window.XLSX) return ok(window.XLSX);
      var s = document.createElement("script");
      s.src = XLSX_URL; s.onload = function () { ok(window.XLSX); }; s.onerror = erro;
      document.head.appendChild(s);
    });
  }
  var FMT_R = '"R$" #,##0.00', FMT_P = "0.0%";
  function planilha(X, linhas, larguras, formatos) {
    var ws = X.utils.aoa_to_sheet(linhas);
    ws["!cols"] = larguras.map(function (w) { return { wch: w }; });
    Object.keys(formatos || {}).forEach(function (col) {
      for (var i = 1; i < linhas.length; i++) {
        var ref = col + (i + 1);
        if (ws[ref] && (ws[ref].t === "n" || ws[ref].f)) ws[ref].z = formatos[col];
      }
    });
    return ws;
  }
  function baixarExcel(r, v) {
    return carregarXlsx().then(function (X) {
      var wb = X.utils.book_new();
      var hoje = new Date().toLocaleDateString("pt-BR");
      var cenBase = r.cenarios.find(function (c) { return c.chave === "base"; }) || r.cenarios[1];
      var fatias = (cenBase.comparativo.entrada.atividades || []);
      var setor = fatias.map(function (f) { return f.rotulo + ": " + Math.round(f.share * 100) + "% no Anexo " + (ROMANO[f.anexo] || f.anexo); }).join("; ");
      var resumo = [
        ["Estudo de abertura — Em que regime", ""],
        ["Gerado em", hoje],
        ["Premissa de IBS+CBS (2027)", M.PARAMETROS_2027.aliquota],
        ["", ""],
        ["Dados informados", ""],
        ["Atividades e anexos", setor],
        ["Faturamento previsto por mês", +v.receita || 0],
        ["Folha de salários por mês", +v.folha || 0],
        ["Pró-labore dos sócios por mês", +v.prolabore || 0],
        ["Compras que geram crédito (da receita)", (+v.compras || 0) / 100],
        ["Vendas para empresas (da receita)", (+v.pj || 0) / 100],
        ["", ""],
        ["Conclusão", M.conclusaoDaAbertura(r)],
        ["Recolher IBS e CBS por fora do DAS", sai(r.decisao.saida) + ". " + (r.decisao.resultado.motivo || "").replace(/(\d)\.(\d+)×/g, "$1,$2×")],
        ["", ""],
        ["Aviso", "Estudo de apoio à decisão. Não é recomendação: a escolha é do fundador com o seu contador. Fonte do motor: emqueregime.com.br (código aberto, licença MIT)."]
      ];
      var ws1 = planilha(X, resumo, [38, 110], {});
      ["B3"].forEach(function (c) { ws1[c].z = "0.00%"; });
      ["B7", "B8", "B9"].forEach(function (c) { ws1[c].z = FMT_R; });
      ["B10", "B11"].forEach(function (c) { ws1[c].z = "0%"; });
      X.utils.book_append_sheet(wb, ws1, "Resumo");

      var comp = [["Cenário", "Receita anual", "Anexo do Simples", "Regime", "Carga anual", "Carga sobre a receita", "Crédito ao cliente", "Menor carga"]];
      r.cenarios.forEach(function (c) {
        c.comparativo.regimes.forEach(function (g) {
          var lin = comp.length + 1;
          comp.push([c.rotulo, c.receita_anual, c.anexo, nomes[g.regime] || g.nome, g.total, { f: "E" + lin + "/B" + lin }, g.credito_ao_cliente || 0, g.regime === c.comparativo.menor.regime ? "sim" : ""]);
        });
      });
      X.utils.book_append_sheet(wb, planilha(X, comp, [22, 16, 16, 22, 16, 20, 18, 12], { B: FMT_R, E: FMT_R, F: FMT_P, G: FMT_R }), "Comparativo");

      var base = [["Cenário", "Regime", "Item", "Valor anual", "De onde vem"]];
      r.cenarios.forEach(function (c) {
        c.comparativo.regimes.forEach(function (g) {
          var ini = base.length + 1;
          (g.composicao || []).forEach(function (it) { base.push([c.rotulo, nomes[g.regime] || g.nome, it.rotulo, it.valor, it.origem || ""]); });
          var fim = base.length;
          base.push([c.rotulo, nomes[g.regime] || g.nome, "Total do regime", { f: "SUM(D" + ini + ":D" + fim + ")" }, "Soma dos itens acima (confere com a aba Comparativo)"]);
          base.push(["", "", "", "", ""]);
        });
      });
      X.utils.book_append_sheet(wb, planilha(X, base, [22, 22, 30, 16, 70], { D: FMT_R }), "Base de cálculo");

      var mem = [["Passo", "Fórmula", "Conta", "Resultado"]].concat((r.memoria || []).map(function (p) { return [p.passo, p.formula || "", p.substituicao || "", p.resultado || ""]; }));
      X.utils.book_append_sheet(wb, planilha(X, mem, [42, 52, 44, 44], {}), "Memória de cálculo");

      var dec = [["Tema", "Texto"]];
      if (r.fator_r && r.fator_r.frase) dec.push(["Fator R", r.fator_r.frase]);
      (r.viradas || []).forEach(function (x) { dec.push(["Ponto de virada", M.fraseDaVirada(x).replace(/\bS([123])\b/g, function (m, n) { return "“" + sai("S" + n).toLowerCase() + "”"; })]); });
      (r.alertas || []).forEach(function (a) { dec.push(["Alerta", a]); });
      X.utils.book_append_sheet(wb, planilha(X, dec, [18, 120], {}), "Decisão e alertas");

      X.writeFile(wb, "estudo-de-abertura-" + new Date().toISOString().slice(0, 10) + ".xlsx");
    });
  }

  /* ---------- Resposta curta, nota de R$ 1.000 e o que mudaria a resposta ---------- */
  function pct1(v) { return (v * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%"; }
  function familiaDe(c) { return FAMILIA[c.comparativo.menor.regime] || nomes[c.comparativo.menor.regime]; }
  function noSimples(c) { return /^simples/.test(c.comparativo.menor.regime); }
  function linhaRegime(r) {
    var base = r.cenarios.find(function (c) { return c.chave === "base"; }) || r.cenarios[1];
    if (r.estavel) return "<b>Abra no " + esc(familiaDe(base)) + ".</b> É o regime com menos imposto nos três cenários de faturamento: 40% abaixo do previsto, como previsto e 50% acima.";
    var outros = r.cenarios.filter(function (c) { return familiaDe(c) !== familiaDe(base); })
      .map(function (c) { return (c.chave === "baixo" || /menos/i.test(c.rotulo) ? "se o faturamento vier 40% menor" : "se o faturamento crescer 50%") + ", " + familiaDe(c); });
    if (!outros.length) return "<b>Abra no " + esc(familiaDe(base)) + ".</b> É o regime com menos imposto no faturamento previsto.";
    return "<b>Pelo faturamento previsto, " + esc(familiaDe(base)) + ".</b> Mas a resposta muda: " + esc(outros.join("; ")) + ". Combine com o contador de rever assim que os primeiros meses reais aparecerem.";
  }
  function linhaDentroFora(r, v) {
    var d = r.decisao, res = d.resultado || {}, s = d.saida, t;
    if (s === "S1") t = (+v.pj || 0) < 30
      ? "<b>Pague o IBS e a CBS por dentro, no DAS.</b> Quase tudo o que você vende é para pessoas físicas, que não aproveitam crédito: pagar por fora só aumentaria o imposto."
      : "<b>Pague o IBS e a CBS por dentro, no DAS.</b> Poucos dos seus clientes aproveitam o crédito, e pagar por fora aumentaria o imposto sem retorno para eles.";
    else if (s === "S2") t = "<b>Por dentro agora, e prepare a troca.</b> Pagar por fora compensa, mas pede um reajuste de " + pct1(res.re || 0) + " que você disse não conseguir negociar já. Converse com os clientes e decida na próxima janela.";
    else if (s === "S3") t = "<b>Empate: pagar por dentro ou por fora se defendem.</b> A diferença é menor que a margem de erro das suas estimativas. Decida com o seu contador; o exemplo da nota de R$ 1.000, logo abaixo, mostra a conta.";
    else if (s === "S4") t = v.preco === "liq"
      ? "<b>Pague o IBS e a CBS por fora.</b> Como os seus clientes compram pelo valor sem impostos, o imposto entra em cima do preço e volta para eles como crédito."
      : "<b>Pague o IBS e a CBS por fora, reajustando o preço em " + pct1(res.re || 0) + ".</b> Os seus clientes recuperam mais crédito do que pagam a mais.";
    else if (s === "S5") t = "<b>Pague o IBS e a CBS por fora.</b> Com os créditos das suas próprias compras, a empresa paga menos, sem precisar mexer no preço.";
    else t = "<b>IBS e CBS: " + esc(sai(s)) + ".</b>";
    if (d.sem_resposta_qual) t += " <i>Falta saber quantos clientes aproveitam crédito: o escritório completa essa parte.</i>";
    return t;
  }
  function linhaAgora(r) {
    var f = r.fator_r || {}, s = r.decisao.saida;
    if (f.aplicavel && f.vale && f.prolabore_extra_mensal > 0)
      return "<b>Suba o pró-labore em " + brl(f.prolabore_extra_mensal) + " por mês.</b> A empresa passa para o Anexo III e paga " + brl(f.economia_anual) + " a menos de imposto por ano, contra " + brl(f.custo_extra_anual) + " a mais de INSS. O dinheiro do pró-labore continua com o sócio.";
    if (f.aplicavel && f.atual >= 0.28)
      return "<b>Mantenha salários e pró-labore em pelo menos 28% do faturamento.</b> É isso que deixa a empresa no Anexo III, o mais barato para o seu serviço.";
    if (s === "S2") return "<b>Converse com os principais clientes sobre o preço</b> antes da próxima janela (março ou setembro).";
    return "<b>Guarde este estudo.</b> Reveja a escolha se o faturamento ficar 30% acima ou abaixo do previsto, ou se mudar o tipo de cliente.";
  }
  function notaMil(r, v, c) {
    var d = r.decisao, res = d.resultado || {}, a = M.PARAMETROS_2027.aliquota;
    if (!noSimples(c) || !(+v.pj > 0) || !(res.rq > 0) || ["S2", "S3", "S4"].indexOf(d.saida) < 0 || !(res.re > 0)) return "";
    var hojeCred = 1000 * d.das, hojeCusto = 1000 - hojeCred;
    var nota = 1000 * (1 + res.re), foraCred = nota * a, foraCusto = nota - foraCred, dif = foraCusto - hojeCusto;
    var fim = d.saida === "S3"
      ? "Para o cliente, a diferença é de " + brl(Math.abs(dif)) + " em cada R$ 1.000: quase nada. Por isso o resultado é empate."
      : dif <= 0 ? "O cliente gasta " + brl(-dif) + " a menos em cada R$ 1.000, mesmo pagando o reajuste: dá para negociar."
      : "Para o cliente fica " + brl(dif) + " mais caro em cada R$ 1.000: o reajuste não se paga para ele.";
    return '<div class="eqr-nota"><h3 class="eqr-sub">O que o seu cliente empresa vê, numa nota de R$ 1.000</h3>' +
      '<div class="eqr-scroll"><table><tr><th></th><th>Por dentro</th><th>Por fora (+' + pct1(res.re) + ')</th></tr>' +
      "<tr><td>Valor da nota</td><td>" + brl(1000) + "</td><td>" + brl(nota) + "</td></tr>" +
      "<tr><td>Crédito que o cliente recupera</td><td>" + brl(hojeCred) + "</td><td>" + brl(foraCred) + "</td></tr>" +
      "<tr><td><b>Custo para o cliente</b></td><td><b>" + brl(hojeCusto) + "</b></td><td><b>" + brl(foraCusto) + "</b></td></tr></table></div>" +
      '<p class="eqr-meta">' + esc(fim) + " O reajuste de " + pct1(res.re) + " é o que cobre o custo de a empresa pagar por fora, cobrado dos clientes que aproveitam crédito." +
      (v.preco === "liq" ? " Como os seus clientes compram pelo valor sem impostos, a linha que conta para eles é a do custo." : "") + "</p></div>";
  }
  function fmtEixo(eixo, val) { return eixo === "venda_pj" || eixo === "compras_credito" ? Math.round(val * 100) + "% da receita" : brl(val) + " por mês"; }
  function oQueMuda(r) {
    var xs = [];
    (r.viradas || []).forEach(function (e) {
      (e.viradas || []).forEach(function (x) {
        var de = x.resposta === "decisao" ? CURTO[x.de] : (FAMILIA[x.de] || nomes[x.de] || x.de);
        var para = x.resposta === "decisao" ? CURTO[x.para] : (FAMILIA[x.para] || nomes[x.para] || x.para);
        if (!de || !para || de === para) return;
        xs.push("Se " + (EIXO[x.eixo] || x.eixo) + " ficar " + (x.sentido === "descendo" ? "abaixo" : "acima") + " de " + fmtEixo(x.eixo, x.valor) + ", a resposta passa de “" + de + "” para “" + para + "”.");
      });
    });
    if (!xs.length) return '<h3 class="eqr-sub">O que mudaria a resposta</h3><p class="eqr-meta">Nada dentro de uma faixa larga de faturamento, salários e vendas a empresas. A escolha é estável para o seu caso.</p>';
    return '<h3 class="eqr-sub">O que mudaria a resposta</h3><ul class="eqr-muda">' + xs.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }

  function montarEstudo(raiz) {
    var recebido = decodificar(location.hash);
    var v = recebido || copiaExemplo(), cen = "base", ultimo = null, mexeu = false;
    var campos = raiz.querySelectorAll("[data-k]");
    var caixaAts = q(raiz, "[data-eqr-ats]");
    if (recebido) q(raiz, "[data-eqr-recebido]").hidden = false;
    function desenharAts() {
      caixaAts.innerHTML = v.ats.map(function (a, i) {
        var n = i + 1;
        return '<div class="eqr-at" data-i="' + i + '">' +
          '<input type="text" data-a="d" maxlength="60" placeholder="O que é (ex.: conserto, revenda de peças)" aria-label="Atividade ' + n + ': o que é" value="' + esc(a.d || "") + '">' +
          '<div class="eqr-pct"><input type="text" data-a="p" data-mascara="pct" data-max="100" inputmode="numeric" aria-label="Atividade ' + n + ': parte da receita" value="' + Math.round(+a.p || 0) + '"><span>%</span></div>' +
          '<button type="button" data-a-rem aria-label="Tirar a atividade ' + n + '"' + (v.ats.length < 2 ? " hidden" : "") + '>×</button>' +
          '<select data-a="t" aria-label="Atividade ' + n + ': tipo fiscal (o escritório confirma)">' +
          TIPOS.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === a.t ? " selected" : "") + ">" + esc(t[1]) + "</option>"; }).join("") +
          "</select></div>";
      }).join("");
      q(raiz, "[data-eqr-ats-mais]").hidden = v.ats.length >= MAX_ATS;
      mostrarSoma();
    }
    function mostrarSoma() {
      var s = somaAts(v), el = q(raiz, "[data-eqr-ats-soma]");
      el.textContent = v.ats.length > 1 || s !== 100 ? "Soma: " + s + "%" + (s !== 100 ? " (precisa dar 100%)" : "") : "";
      el.className = "eqr-meta" + (s !== 100 ? " eqr-soma-erro" : "");
    }
    function linkAtual() { return location.href.split("#")[0] + "#e=" + codificar(v); }
    function guardarNoEndereco() {
      if (!mexeu || !window.history || !history.replaceState) return;
      try { history.replaceState(null, "", "#e=" + codificar(v)); } catch (x) {}
    }
    function seg(nome, val) { raiz.querySelectorAll('[data-seg="' + nome + '"] button').forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === val); }); }
    function escrever() { campos.forEach(function (c) { mostrarCampo(c, v[c.dataset.k]); }); seg("qual", v.qual); seg("preco", v.preco); desenharAts(); }
    function calc() {
      var r;
      mostrarSoma();
      guardarNoEndereco();
      var soma = somaAts(v);
      if (soma !== 100) {
        ultimo = null;
        aviso("As atividades somam " + soma + "% da receita. Ajuste para 100% e o estudo recalcula.");
        return;
      }
      try { r = M.estudarAbertura(entrada(v)); } catch (err) { ultimo = null; aviso("Confira os números: o estudo não fechou com estes dados."); return; }
      ultimo = r;
      aviso("");
      q(raiz, "[data-eqr-curta]").innerHTML = [linhaRegime(r), noSimples(r.cenarios.find(function (x) { return x.chave === "base"; }) || r.cenarios[1]) ? linhaDentroFora(r, v) : "<b>Fora do Simples, o IBS e a CBS já são pagos à parte</b>, com crédito cheio para os clientes.", linhaAgora(r)]
        .map(function (t) { return "<li>" + t + "</li>"; }).join("");
      q(raiz, "[data-eqr-abas]").innerHTML = abas(r, cen);
      var c = r.cenarios.find(function (x) { return x.chave === cen; }) || r.cenarios[1];
      q(raiz, "[data-eqr-bar]").innerHTML = linhas(c);
      var hib = c.comparativo.regimes.find(function (x) { return x.regime === "simples_hibrido"; });
      var cred = hib ? hib.credito_ao_cliente : 0;
      q(raiz, "[data-eqr-credito]").textContent = "Neste cenário, a receita é de " + brl(c.receita_anual) + " por ano, " + anexosTexto(c) + " do Simples. " +
        ((+v.pj || 0) > 0 && cred > 0
          ? "Pagando por fora, o imposto da empresa sobe, mas até " + brl(cred * (+v.pj || 0) / 100) + " por ano voltam aos seus clientes empresa como crédito. Por isso a barra sozinha não decide."
          : "Como os clientes são pessoas físicas, que não aproveitam crédito, aqui vale a barra menor.");
      q(raiz, "[data-eqr-nota]").innerHTML = notaMil(r, v, r.cenarios.find(function (x) { return x.chave === "base"; }) || r.cenarios[1]);
      q(raiz, "[data-eqr-muda]").innerHTML = oQueMuda(r);
      /* o alerta de venda a empresas repete a linha 2 da resposta curta: fica só na parte do contador */
      var visiveis = (r.alertas || []).filter(function (x) { return !/da receita vai para outras empresas/.test(x); });
      q(raiz, "[data-eqr-atencao]").innerHTML = visiveis.length ? '<h3 class="eqr-sub">Atenção</h3>' + visiveis.map(function (x) { return '<div class="eqr-bloco eqr-alerta">' + esc(x) + "</div>"; }).join("") : "";
      fixo(r);
      q(raiz, "[data-eqr-concl]").textContent = M.conclusaoDaAbertura(r);
      var b = ['<div class="eqr-bloco"><b>Recolher IBS e CBS por fora do DAS: ' + esc(sai(r.decisao.saida)) + ".</b> " + esc(r.decisao.resultado.motivo || "") + "</div>"];
      if (r.fator_r && r.fator_r.aplicavel && r.fator_r.frase) b.push('<div class="eqr-bloco"><b>Fator R.</b> ' + esc(r.fator_r.frase) + "</div>");
      (r.viradas || []).forEach(function (x) {
        b.push('<div class="eqr-bloco"><b>Ponto de virada.</b> ' + esc(M.fraseDaVirada(x).replace(/\bS([12345])\b/g, function (m, n) { return "“" + sai("S" + n).toLowerCase() + "”"; })) + "</div>");
      });
      (r.alertas || []).forEach(function (x) { b.push('<div class="eqr-bloco eqr-alerta">' + esc(x) + "</div>"); });
      q(raiz, "[data-eqr-blk]").innerHTML = b.join("").replace(/(\d)\.(\d+)×/g, "$1,$2×");
      q(raiz, "[data-eqr-mem]").innerHTML = "<tr><th>Passo</th><th>Conta</th><th>Resultado</th></tr>" + (r.memoria || []).map(function (p) {
        return "<tr><td>" + esc(p.passo) + "</td><td>" + esc(p.substituicao) + "</td><td>" + esc(p.resultado) + "</td></tr>";
      }).join("");
    }
    /* Aviso no lugar da resposta (soma das atividades, número que não fecha) */
    function aviso(t) {
      var el = q(raiz, "[data-eqr-ver]");
      el.textContent = t; el.hidden = !t;
      q(raiz, "[data-eqr-curta]").hidden = !!t;
      if (t) { var f = q(raiz, "[data-eqr-fixo]"); f.textContent = t; }
    }
    /* Faixa fixa no celular com a resposta, enquanto o resultado está fora da tela */
    function fixo(r) {
      var base = r.cenarios.find(function (x) { return x.chave === "base"; }) || r.cenarios[1];
      var f = q(raiz, "[data-eqr-fixo]");
      f.innerHTML = "<span><b>" + esc(familiaDe(base)) + "</b>" + (noSimples(base) ? " · IBS e CBS: " + esc(CURTO[r.decisao.saida] || "") : "") + "</span><span>Ver ↓</span>";
    }
    q(raiz, "[data-eqr-aliq]").textContent = pct(M.PARAMETROS_2027.aliquota);
    raiz.querySelector("form").addEventListener("input", function (e) {
      var alvo = e.target;
      mexeu = true;
      if (alvo && alvo.dataset && alvo.dataset.mascara) {
        var val = lerCampo(alvo);
        mostrarCampo(alvo, val);
        try { alvo.setSelectionRange(alvo.value.length, alvo.value.length); } catch (x) {}
      }
      if (alvo && alvo.dataset && alvo.dataset.a) {
        var i = +alvo.closest("[data-i]").dataset.i;
        v.ats[i][alvo.dataset.a] = alvo.dataset.a === "p" ? lerCampo(alvo) : alvo.value;
      }
      campos.forEach(function (c) { v[c.dataset.k] = lerCampo(c); });
      calc();
    });
    raiz.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-eqr-ats-mais")) {
        if (v.ats.length >= MAX_ATS) return;
        mexeu = true;
        var falta = Math.max(100 - somaAts(v), 0);
        v.ats.push({ d: "", p: falta, t: "servico_fator_r" });
        desenharAts(); calc();
        var ult = caixaAts.querySelectorAll('[data-a="d"]'); if (ult.length) ult[ult.length - 1].focus();
        return;
      }
      if (b.hasAttribute("data-a-rem")) {
        mexeu = true;
        v.ats.splice(+b.closest("[data-i]").dataset.i, 1);
        desenharAts(); calc();
        return;
      }
      if (b.hasAttribute("data-eqr-link")) {
        mexeu = true; guardarNoEndereco();
        var url = linkAtual(), txt = q(raiz, "[data-eqr-link-txt]"), rot = b.textContent;
        var mostrar = function () { txt.hidden = false; txt.value = url; txt.focus(); txt.select(); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { b.textContent = "Link copiado"; setTimeout(function () { b.textContent = rot; }, 2500); }, mostrar);
        } else mostrar();
        return;
      }
      var s = b.closest("[data-seg]");
      if (s) { mexeu = true; v[s.dataset.seg] = b.dataset.v; seg(s.dataset.seg, b.dataset.v); calc(); return; }
      if (b.closest("[data-eqr-abas]")) { cen = b.dataset.c; calc(); return; }
      if (b.hasAttribute("data-eqr-excel")) {
        if (!ultimo) return;
        var txt = b.lastChild.textContent; b.disabled = true; b.lastChild.textContent = " Montando a planilha…";
        baixarExcel(ultimo, v).then(function () { b.disabled = false; b.lastChild.textContent = txt; })
          .catch(function () { b.disabled = false; b.lastChild.textContent = " Não deu para montar agora. Tente de novo"; });
        return;
      }
      if (b.hasAttribute("data-eqr-limpar")) {
        v = copiaExemplo(); cen = "base"; mexeu = false;
        q(raiz, "[data-eqr-recebido]").hidden = true;
        try { history.replaceState(null, "", location.pathname + location.search); } catch (x) {}
        escrever(); calc();
      }
    });
    q(raiz, "[data-eqr-email]").addEventListener("click", function (e) {
      e.preventDefault();
      mexeu = true; guardarNoEndereco();
      location.href = "mailto:?subject=" + encodeURIComponent("Estudo de abertura: confira a sua parte") +
        "&body=" + encodeURIComponent("Preenchi o que sei do estudo de abertura. Confira a sua parte e me devolva o link:\n\n" + linkAtual());
    });
    (function () {
      var f = q(raiz, "[data-eqr-fixo]"), alvo = q(raiz, "[data-eqr-res]");
      if (!("IntersectionObserver" in window)) return;
      new IntersectionObserver(function (es) { f.hidden = es[0].isIntersecting; }, { threshold: 0.05 }).observe(alvo);
    })();
    escrever(); calc();
  }

  document.querySelectorAll('[data-eqr="exemplo"]').forEach(montarExemplo);
  document.querySelectorAll('[data-eqr="estudo"]').forEach(montarEstudo);
})();
