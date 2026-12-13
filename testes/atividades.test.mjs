/**
 * RECEITA SEGREGADA POR ATIVIDADE (13/12/2026).
 *
 * O que estes testes seguram:
 *   1. uma atividade a 100% dá EXATAMENTE o mesmo estudo que o `setor` dava;
 *   2. com duas atividades, o DAS é a soma de cada fatia na alíquota efetiva do
 *      seu anexo, com a faixa da receita total (não a da fatia);
 *   3. o fator R é da empresa e decide toda a receita de serviço do fator R;
 *   4. no Presumido, presunção e ICMS/ISS seguem cada fatia;
 *   5. a CPP do Anexo IV sai do DAS só na proporção da receita do Anexo IV.
 */
import {
  ENTRADA_PADRAO,
  entradaAnual,
  estudarAbertura,
  estudarFatorR,
  decisaoDaAbertura,
  dDASdaEntrada,
  atividadesDeAbertura,
  somaAtividades,
  setorDaEntrada,
} from "./abertura.js";
import { compararRegimes, PREMISSAS_PADRAO, premissasDoSetor } from "./comparativo.js";
import { aliquotaEfetivaSimples, dDASefetivo } from "./motor.js";

let f = 0;
const ok = (c, m, e) => {
  if (!c) { f++; console.log("FALHOU:", m, e === undefined ? "" : JSON.stringify(e)); }
  else console.log("ok:", m);
};
const perto = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;
const total = (cmp, regime) => cmp.regimes.find((r) => r.regime === regime).total;

/* ── 1. uma atividade a 100% = o setor de sempre ─────────────────────────── */
const pares = [
  ["servicos", "servico_fator_r"],
  ["comercio", "comercio"],
  ["industria", "industria"],
  ["transporte_carga", "transporte_carga"],
];
for (const [setor, tipo] of pares) {
  for (const folha of [0, 4000, 15000]) {
    const legado = { ...ENTRADA_PADRAO, setor, receita_mensal: 50000, folha_mensal: folha };
    const novo = { ...legado, atividades: [{ tipo, participacao: 1 }] };
    const a = estudarAbertura(legado);
    const b = estudarAbertura(novo);
    for (const c of ["baixo", "base", "alto"]) {
      const ca = a.cenarios.find((x) => x.chave === c);
      const cb = b.cenarios.find((x) => x.chave === c);
      ok(ca.anexo === cb.anexo, `${tipo} folha ${folha} ${c}: mesmo anexo`, [ca.anexo, cb.anexo]);
      for (const r of ca.comparativo.regimes) {
        ok(perto(r.total, total(cb.comparativo, r.regime)), `${tipo} folha ${folha} ${c}: ${r.regime} igual ao legado`, [r.total, total(cb.comparativo, r.regime)]);
      }
    }
    ok(a.decisao.saida === b.decisao.saida, `${tipo} folha ${folha}: mesma decisão sobre o híbrido`);
  }
}
/* construção legada = serviço do Anexo IV */
{
  const legado = { ...ENTRADA_PADRAO, setor: "construcao", receita_mensal: 50000, folha_mensal: 12000 };
  const novo = { ...legado, atividades: [{ tipo: "servico_iv", participacao: 1 }] };
  const a = compararRegimes(entradaAnual(legado), premissasDoSetor("construcao"));
  const b = compararRegimes(entradaAnual(novo), premissasDoSetor(setorDaEntrada(novo)));
  for (const r of a.regimes) ok(perto(r.total, total(b, r.regime)), `construção = serviço do Anexo IV: ${r.regime}`);
}

/* ── 2. duas atividades: DAS por fatia, faixa da receita total ───────────── */
const oficina = {
  ...ENTRADA_PADRAO,
  setor: "servicos",
  receita_mensal: 60000,
  folha_mensal: 20000,
  prolabore_mensal: 3000,
  atividades: [
    { tipo: "comercio", participacao: 0.4, descricao: "Revenda de peças" },
    { tipo: "servico_fator_r", participacao: 0.6, descricao: "Mão de obra" },
  ],
};
{
  const ea = entradaAnual(oficina);
  const R = 720000;
  ok(ea.receita === R, "receita anual da oficina");
  ok(ea.atividades.length === 2, "duas fatias");
  const fr = (23000 * 12) / R; // 38%
  ok(fr >= 0.28 && ea.atividades[1].anexo === 3, "fator R da empresa (38%) põe a mão de obra no Anexo III", ea.atividades);
  ok(ea.anexo === 3, "anexo da empresa = o da maior fatia");
  const cmp = compararRegimes(ea, premissasDoSetor(setorDaEntrada(oficina)));
  const esperado = R * 0.4 * aliquotaEfetivaSimples(1, R) + R * 0.6 * aliquotaEfetivaSimples(3, R);
  ok(perto(total(cmp, "simples_puro"), esperado), "DAS = soma das fatias na efetiva do seu anexo, com RBT12 total", [total(cmp, "simples_puro"), esperado]);
  /* a faixa é a da empresa: usar a receita da fatia daria outro número */
  const errado = R * 0.4 * aliquotaEfetivaSimples(1, R * 0.4) + R * 0.6 * aliquotaEfetivaSimples(3, R * 0.6);
  ok(!perto(total(cmp, "simples_puro"), errado, 1), "e não com a receita da fatia");
  const linhas = cmp.regimes.find((r) => r.regime === "simples_puro").composicao;
  ok(linhas.length === 2 && /Revenda de peças/.test(linhas[0].rotulo) && /Anexo 1/.test(linhas[0].rotulo), "laudo mostra uma linha de DAS por atividade", linhas.map((l) => l.rotulo));

  /* híbrido: dDAS por anexo */
  const hib = cmp.regimes.find((r) => r.regime === "simples_hibrido");
  const reduzido =
    R * 0.4 * (aliquotaEfetivaSimples(1, R) - dDASefetivo(1, R).das) +
    R * 0.6 * (aliquotaEfetivaSimples(3, R) - dDASefetivo(3, R).das);
  const dasRed = hib.composicao.filter((l) => /^DAS reduzido/.test(l.rotulo)).reduce((t, l) => t + l.valor, 0);
  ok(perto(dasRed, reduzido), "híbrido: DAS reduzido por anexo", [dasRed, reduzido]);

  /* presumido: presunção e ICMS/ISS por fatia */
  const pres = cmp.regimes.find((r) => r.regime === "presumido");
  const irpj = pres.composicao.find((l) => l.rotulo === "IRPJ").valor;
  ok(perto(irpj, R * (0.4 * 0.08 + 0.6 * 0.32) * 0.15), "presumido: IRPJ com presunção de cada atividade", irpj);
  const icms = pres.composicao.find((l) => l.rotulo === "ICMS");
  const iss = pres.composicao.find((l) => l.rotulo === "ISS");
  ok(icms && perto(icms.valor, R * 0.4 * PREMISSAS_PADRAO.icms), "presumido: ICMS só sobre a revenda");
  ok(iss && perto(iss.valor, R * 0.6 * PREMISSAS_PADRAO.iss), "presumido: ISS só sobre o serviço");

  /* dDAS da decisão é o segregado */
  const dd = dDASdaEntrada(ea);
  const ddEsperado = 0.4 * dDASefetivo(1, R).das + 0.6 * dDASefetivo(3, R).das;
  ok(perto(dd.das, ddEsperado, 1e-9), "dDAS da decisão ponderado por anexo", [dd.das, ddEsperado]);
  ok(decisaoDaAbertura(oficina).das === dd.das, "decisaoDaAbertura usa o dDAS segregado");

  const est = estudarAbertura(oficina);
  const base = est.cenarios.find((c) => c.chave === "base");
  ok(base.anexos.join(",") === "1,3", "cenário lista os anexos 1 e 3", base.anexos);
  ok(est.alertas.some((a) => /dividida em 2 atividades/.test(a)), "alerta da receita segregada");
}

/* memória de cálculo com receita segregada: o passo do dDAS mostra as fatias */
{
  const e = { ...oficina, clientes_credito: 0.75, qual_respondido: true };
  const est = estudarAbertura(e);
  ok(est.memoria.length > 0, "memória sai com receita segregada");
  ok(est.memoria.some((p) => /segregada/i.test(p.passo + p.formula + p.substituicao)), "memória mostra a receita segregada", est.memoria.map((p) => p.passo));
  ok(est.viradas.length === 3, "pontos de virada nos três eixos");
}

/* ── 3. fator R da empresa decide toda a receita de serviço do fator R ──── */
{
  const baixa = { ...oficina, folha_mensal: 0, prolabore_mensal: 3000 };
  const fatias = atividadesDeAbertura(baixa, 720000, 36000);
  ok(fatias[1].anexo === 5, "folha de 5% da receita: mão de obra no Anexo V");
  const fr = estudarFatorR(baixa, PREMISSAS_PADRAO);
  ok(fr.aplicavel, "fator R se aplica quando há serviço do fator R");
  ok(/60% do faturamento/.test(fr.frase), "a frase diz que o fator R decide só a parte de serviço", fr.frase);
  /* economia = só a fatia de serviço trocando de anexo */
  const R = 720000;
  const econ = R * 0.6 * (aliquotaEfetivaSimples(5, R) - aliquotaEfetivaSimples(3, R));
  ok(perto(fr.economia_anual, econ, 1), "economia do fator R vem só da fatia de serviço", [fr.economia_anual, econ]);

  const soComercio = { ...oficina, atividades: [{ tipo: "comercio", participacao: 0.5 }, { tipo: "industria", participacao: 0.5 }] };
  ok(!estudarFatorR(soComercio, PREMISSAS_PADRAO).aplicavel, "sem serviço do fator R, não se aplica");
}

/* folha exatamente em 28% não pode pedir "R$ 0 a mais" */
{
  const no28 = { ...oficina, folha_mensal: 8000, prolabore_mensal: 8800 };
  const fr = estudarFatorR(no28, PREMISSAS_PADRAO);
  ok(fr.prolabore_extra_mensal === 0 && fr.vale && /já passa/.test(fr.frase), "folha em 28% exatos: fator R já atendido", fr.frase);
  const legado = { ...ENTRADA_PADRAO, setor: "servicos", receita_mensal: 60000, folha_mensal: 8000, prolabore_mensal: 8800 };
  ok(/já passa/.test(estudarFatorR(legado, PREMISSAS_PADRAO).frase), "o mesmo sem atividades");
}

/* ── 4. CPP do Anexo IV proporcional ─────────────────────────────────────── */
{
  const e = {
    ...ENTRADA_PADRAO,
    setor: "servicos",
    receita_mensal: 40000,
    folha_mensal: 10000,
    prolabore_mensal: 2000,
    atividades: [
      { tipo: "servico_iv", participacao: 0.25 },
      { tipo: "servico_iii", participacao: 0.75 },
    ],
  };
  const ea = entradaAnual(e);
  const cmp = compararRegimes(ea, PREMISSAS_PADRAO);
  const cpp = cmp.regimes.find((r) => r.regime === "simples_puro").composicao.find((l) => /CPP/.test(l.rotulo));
  ok(cpp && perto(cpp.valor, 12000 * 12 * 0.25 * PREMISSAS_PADRAO.cpp), "CPP fora do DAS só na proporção do Anexo IV", cpp);
  const est = estudarAbertura(e);
  ok(est.alertas.some((a) => /Parte da receita é do Anexo IV/.test(a)), "alerta do Anexo IV parcial");
}

/* ── 5. normalização e soma ──────────────────────────────────────────────── */
{
  const e = { ...oficina, atividades: [{ tipo: "comercio", participacao: 0.2 }, { tipo: "servico_iii", participacao: 0.2 }] };
  ok(perto(somaAtividades(e), 0.4, 1e-9), "somaAtividades devolve o informado (a tela trava fora de 100%)");
  const ea = entradaAnual(e);
  const soma = ea.atividades.reduce((t, a) => t + a.share, 0);
  const cmp = compararRegimes(ea, PREMISSAS_PADRAO);
  ok(perto(soma, 0.4, 1e-9), "entradaAnual não altera as participações");
  const R = ea.receita;
  ok(perto(total(cmp, "simples_puro"), R * 0.5 * aliquotaEfetivaSimples(1, R) + R * 0.5 * aliquotaEfetivaSimples(3, R)), "comparativo normaliza 20/20 para 50/50");
  const semNada = { ...oficina, atividades: [{ tipo: "comercio", participacao: 0 }] };
  ok(entradaAnual(semNada).atividades === undefined, "participação zero: volta ao setor");
  const tipoInvalido = { ...oficina, atividades: [{ tipo: "astrologia", participacao: 1 }] };
  ok(entradaAnual(tipoInvalido).atividades === undefined, "tipo desconhecido: volta ao setor");
}

if (f) { console.log(`\n${f} FALHA(S)`); process.exit(1); }
