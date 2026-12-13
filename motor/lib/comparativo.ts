/**
 * MOTOR COMPARATIVO DE REGIMES — Simples × Presumido × Real no mundo IBS/CBS.
 *
 * É o que torna o Enquadria perene: depois que a janela de setembro fecha, a
 * pergunta do contador deixa de ser "opto pelo híbrido?" e passa a ser "em que
 * regime este cliente deveria estar?". Essa pergunta não tem prazo de validade.
 *
 * NATUREZA DESTE MOTOR — leia antes de confiar no número:
 * Isto é um COMPARATIVO DE CENÁRIOS, não uma apuração. Cada alíquota é uma
 * PREMISSA explícita, editável pelo contador e impressa no laudo. A alíquota da
 * CBS para 2027 sequer está publicada — trabalhamos com estimativa declarada.
 * O objetivo é ordenar grandezas e revelar o sentido da diferença entre regimes,
 * não substituir a apuração com dados fiscais efetivos.
 *
 * O QUE O PERÍODO 2027-2028 TEM DE PARTICULAR (e o motor respeita):
 *   • PIS/Cofins são extintos e a CBS entra integral.
 *   • O IBS fica simbólico (0,1%) até 2028.
 *   • ICMS e ISS seguem CHEIOS até 2029 — só então começam a cair 10% ao ano.
 *   • O Simples segue unificado no DAS; no híbrido, só a fatia que virou CBS sai.
 *   • CPP: dentro do DAS nos Anexos I, II, III e V; FORA no Anexo IV.
 *
 * Todos os valores são ANUAIS e em reais.
 */

import { aliquotaEfetivaSimples, dDASefetivo } from "./motor";

export type Setor = "comercio" | "industria" | "servicos" | "transporte_carga" | "construcao";

export type Regime = "simples_puro" | "simples_hibrido" | "presumido" | "real";

export interface EntradaComparativo {
  /** receita bruta anual (RBT12) */
  receita: number;
  /** anexo do Simples (1..5) — define a alíquota efetiva e se o CPP está no DAS */
  anexo: number;
  setor: Setor;
  /** folha anual bruta (com pró-labore) — base do CPP fora do Simples */
  folha: number;
  /** fração da receita em compras que geram crédito de IBS/CBS */
  compras_credito: number;
  /** lucro contábil como fração da receita — base do Lucro Real */
  margem_lucro: number;
  /**
   * Fração da receita vendida a outras empresas (PJ), de 0 a 1.
   *
   * OPCIONAL E NÃO USADA AQUI, de propósito, e isto é a parte que precisa estar
   * escrita. `compararRegimes()` pesa CARGA PRÓPRIA: quanto a empresa paga em
   * cada regime. A parcela de PJ não muda a carga própria de ninguém — ela
   * determina se existe alguém do outro lado que aproveita o crédito, que é uma
   * pergunta de COMPETITIVIDADE.
   *
   * Entrou em 04/12/2026 (M2) porque é a entrada que a M3 vai passar como `b2b`
   * para `decidir()`, o motor que de fato pondera as duas coisas. Deixá-la fora
   * agora obrigaria a M3 a mudar esta assinatura outra vez — e assinatura que
   * muda duas vezes é onde um chamador fica para trás sem ninguém notar.
   *
   * Enquanto `decidir()` não é chamado aqui, este campo é carga transportada, e
   * é melhor ser transportada visivelmente do que recalculada depois.
   */
  venda_pj?: number;
  /**
   * RECEITA SEGREGADA POR ATIVIDADE (13/12/2026).
   *
   * Uma empresa que revende peças e cobra mão de obra não está "no Anexo I"
   * nem "no Anexo III": está nos dois, cada um com a sua parte da receita. O
   * PGDAS faz assim, e o comparativo fazia diferente — tratava a empresa
   * inteira pelo anexo de um setor só.
   *
   * Ausente (ou vazia): o comportamento de sempre, por `anexo` e `setor`.
   * Presente: manda em tudo o que depende da atividade — anexo do Simples,
   * presunção do Presumido e ICMS ou ISS. A RBT12 continua sendo a da empresa
   * inteira, que é o que define a faixa em cada tabela.
   */
  atividades?: AtividadeDaReceita[];
}

/** uma fatia da receita, já classificada (ver `atividadesDeAbertura` em lib/abertura.ts) */
export interface AtividadeDaReceita {
  /** como a atividade aparece no laudo */
  rotulo: string;
  /** anexo do Simples desta fatia (1 a 5) */
  anexo: number;
  /** participação na receita, em fração (0,4 = 40%) */
  share: number;
  /** mercadoria paga ICMS; serviço paga ISS */
  tributo: "icms" | "iss";
  /** presunção de IRPJ desta atividade no Presumido */
  presuncao_irpj: number;
  /** presunção de CSLL desta atividade no Presumido */
  presuncao_csll: number;
}

export interface Premissas {
  /** alíquota da CBS (fração) — 2027: estimativa, ainda não publicada */
  cbs: number;
  /** alíquota do IBS (fração) — simbólica até 2028 */
  ibs: number;
  /** ICMS efetivo médio sobre a receita (comércio/indústria, fora do Simples) */
  icms: number;
  /** ISS do município (serviços, fora do Simples) */
  iss: number;
  /** presunção de IRPJ (0,08 comércio/indústria/transporte · 0,32 serviços) */
  presuncao_irpj: number;
  /** presunção de CSLL (0,12 comércio/indústria/transporte · 0,32 serviços) */
  presuncao_csll: number;
  irpj: number;
  /** adicional de IRPJ sobre o que exceder o limite */
  adicional_irpj: number;
  /** limite anual do adicional (R$ 60.000 por trimestre) */
  limite_adicional: number;
  csll: number;
  /** encargo patronal total sobre a folha (INSS 20% + RAT + terceiros) */
  cpp: number;
}

export const PREMISSAS_PADRAO: Premissas = {
  /* CBS = referência aprovada pelo Senado em 09/12/2026 (10,5%) menos 0,1 p.p.,
     que compensa o IBS abaixo. Somadas, dão a própria referência. Ver lib/motor.ts. */
  cbs: 0.104,
  ibs: 0.001,
  icms: 0.12,
  iss: 0.05,
  presuncao_irpj: 0.08,
  presuncao_csll: 0.12,
  irpj: 0.15,
  adicional_irpj: 0.1,
  limite_adicional: 240000,
  csll: 0.09,
  cpp: 0.268,
};

/** presunções oficiais por setor (IRPJ / CSLL) */
export const PRESUNCAO_POR_SETOR: Record<Setor, { irpj: number; csll: number }> = {
  comercio: { irpj: 0.08, csll: 0.12 },
  industria: { irpj: 0.08, csll: 0.12 },
  transporte_carga: { irpj: 0.08, csll: 0.12 },
  servicos: { irpj: 0.32, csll: 0.32 },
  construcao: { irpj: 0.32, csll: 0.32 },
};

/** o setor recolhe ICMS (mercadoria) ou ISS (serviço)? */
export function tributoEstadualMunicipal(setor: Setor): "icms" | "iss" {
  return setor === "servicos" || setor === "construcao" ? "iss" : "icms";
}

/** CPP está dentro do DAS? (Anexo IV recolhe a parte patronal por fora) */
export function cppNoDas(anexo: number): boolean {
  return anexo !== 4;
}

export interface LinhaCarga {
  rotulo: string;
  valor: number;
  /** de onde veio o número — o que torna o laudo auditável */
  origem: string;
}

export interface ResultadoRegime {
  regime: Regime;
  nome: string;
  /** carga total anual em R$ */
  total: number;
  /** carga como fração da receita */
  sobre_receita: number;
  composicao: LinhaCarga[];
  /** crédito de IBS/CBS que a empresa transfere ao cliente PJ */
  credito_ao_cliente: number;
  /** impedimentos/limites (ex.: acima do teto do Simples) */
  impedimento?: string;
  observacoes: string[];
}

export interface ResultadoComparativo {
  regimes: ResultadoRegime[];
  /** o de menor carga entre os elegíveis */
  menor?: ResultadoRegime;
  /** diferença anual entre o melhor e o atual, quando aplicável */
  premissas: Premissas;
  entrada: EntradaComparativo;
}

const TETO_SIMPLES = 4800000;
const TETO_PRESUMIDO = 78000000;

/** IRPJ + adicional sobre uma base anual */
function irpjComAdicional(base: number, p: Premissas): { irpj: number; adicional: number } {
  const irpj = base * p.irpj;
  const excedente = Math.max(base - p.limite_adicional, 0);
  return { irpj, adicional: excedente * p.adicional_irpj };
}

/** IBS + CBS líquidos de crédito, sobre a receita */
function ibsCbsLiquido(e: EntradaComparativo, p: Premissas) {
  const aliq = p.cbs + p.ibs;
  const debito = e.receita * aliq;
  const credito = e.receita * e.compras_credito * aliq;
  return { aliq, debito, credito, liquido: Math.max(debito - credito, 0) };
}

/* ------------------------------------------------- receita por atividade -- */

const fmtPct = (v: number, casas = 2) => (v * 100).toFixed(casas).replace(".", ",");

/**
 * As fatias da receita. Sem `atividades`, uma fatia só, montada do `anexo`, do
 * `setor` e das presunções das premissas — exatamente o que o motor fazia antes.
 * Com elas, as participações são normalizadas para somar 100%: a tela não deixa
 * passar fora disso, mas o laudo não pode escalar um número em silêncio, e por
 * isso `receitaSegregada` diz quando houve mais de uma fatia.
 */
export function fatiasDaReceita(e: EntradaComparativo, p: Premissas): AtividadeDaReceita[] {
  const validas = (e.atividades ?? []).filter((a) => a && a.share > 0);
  if (validas.length === 0) {
    return [
      {
        rotulo: ROTULO_SETOR[e.setor] ?? e.setor,
        anexo: e.anexo,
        share: 1,
        tributo: tributoEstadualMunicipal(e.setor),
        presuncao_irpj: p.presuncao_irpj,
        presuncao_csll: p.presuncao_csll,
      },
    ];
  }
  const soma = validas.reduce((t, a) => t + a.share, 0);
  return validas.map((a) => ({ ...a, share: a.share / soma }));
}

/** a receita está dividida entre atividades diferentes? */
export function receitaSegregada(e: EntradaComparativo): boolean {
  return (e.atividades ?? []).filter((a) => a && a.share > 0).length > 1;
}

/** CPP fora do DAS: só a parte da folha que corresponde à receita do Anexo IV */
function cppForaDoDas(e: EntradaComparativo, p: Premissas, fatias: AtividadeDaReceita[]): LinhaCarga | null {
  const shareIV = fatias.filter((f) => !cppNoDas(f.anexo)).reduce((t, f) => t + f.share, 0);
  if (shareIV <= 0) return null;
  if (shareIV >= 0.9999) {
    return {
      rotulo: "CPP patronal (fora do DAS)",
      valor: e.folha * p.cpp,
      origem: `Anexo IV não inclui a contribuição patronal — ${fmtPct(p.cpp, 1)}% sobre a folha`,
    };
  }
  return {
    rotulo: "CPP patronal (fora do DAS)",
    valor: e.folha * shareIV * p.cpp,
    origem: `Anexo IV não inclui a contribuição patronal — ${fmtPct(p.cpp, 1)}% sobre a parte da folha proporcional à receita do Anexo IV (${fmtPct(shareIV, 0)}%). Premissa: a folha não está separada por atividade`,
  };
}

/** ICMS e ISS: uma linha por tributo, cada um sobre a parte da receita que o paga */
function tributosLocais(e: EntradaComparativo, p: Premissas, fatias: AtividadeDaReceita[]): LinhaCarga[] {
  const linhas: LinhaCarga[] = [];
  (["icms", "iss"] as const).forEach((qual) => {
    const share = fatias.filter((f) => f.tributo === qual).reduce((t, f) => t + f.share, 0);
    if (share <= 0) return;
    const aliq = qual === "icms" ? p.icms : p.iss;
    linhas.push({
      rotulo: qual === "icms" ? "ICMS" : "ISS",
      valor: e.receita * share * aliq,
      origem:
        share >= 0.9999
          ? `${fmtPct(aliq, 1)}% — segue cheio até 2029`
          : `${fmtPct(aliq, 1)}% sobre ${fmtPct(share, 0)}% da receita — segue cheio até 2029`,
    });
  });
  return linhas;
}

/* ------------------------------------------------------------ SIMPLES ----- */

function simplesPuro(e: EntradaComparativo, p: Premissas): ResultadoRegime {
  const fatias = fatiasDaReceita(e, p);
  const segregada = fatias.length > 1;
  const composicao: LinhaCarga[] = fatias.map((f) => {
    const efetiva = aliquotaEfetivaSimples(f.anexo, e.receita) ?? 0;
    return segregada
      ? {
          rotulo: `DAS · ${f.rotulo} (Anexo ${f.anexo})`,
          valor: e.receita * f.share * efetiva,
          origem: `${fmtPct(f.share, 0)}% da receita a ${fmtPct(efetiva)}%, alíquota efetiva do Anexo ${f.anexo} sobre a RBT12 da empresa inteira`,
        }
      : {
          rotulo: "DAS (unificado)",
          valor: e.receita * efetiva,
          origem: `alíquota efetiva de ${fmtPct(efetiva)}% sobre a RBT12, Anexo ${f.anexo}`,
        };
  });

  const cpp = cppForaDoDas(e, p, fatias);
  if (cpp) composicao.push(cpp);
  const total = composicao.reduce((t, l) => t + l.valor, 0);

  return {
    regime: "simples_puro",
    nome: "Simples Nacional (unificado)",
    total,
    sobre_receita: e.receita ? total / e.receita : 0,
    composicao,
    credito_ao_cliente: 0,
    impedimento: e.receita > TETO_SIMPLES ? "Receita acima do teto do Simples (R$ 4,8 milhões)." : undefined,
    observacoes: [
      "O cliente PJ não aproveita crédito integral de IBS/CBS — é a fraqueza comercial deste regime a partir de 2027.",
    ],
  };
}

function simplesHibrido(e: EntradaComparativo, p: Premissas): ResultadoRegime {
  const fatias = fatiasDaReceita(e, p);
  const segregada = fatias.length > 1;
  const { aliq, debito, credito, liquido } = ibsCbsLiquido(e, p);

  const composicao: LinhaCarga[] = fatias.map((f) => {
    const efetiva = aliquotaEfetivaSimples(f.anexo, e.receita) ?? 0;
    const ddas = dDASefetivo(f.anexo, e.receita);
    const reduzido = Math.max(e.receita * f.share * (efetiva - ddas.das), 0);
    const conta = `DAS de ${fmtPct(efetiva)}% menos a fatia que virou CBS (${fmtPct(ddas.das)}%)`;
    return segregada
      ? { rotulo: `DAS reduzido · ${f.rotulo} (Anexo ${f.anexo})`, valor: reduzido, origem: `${fmtPct(f.share, 0)}% da receita: ${conta}` }
      : { rotulo: "DAS reduzido", valor: reduzido, origem: conta };
  });
  composicao.push(
    {
      rotulo: "IBS + CBS (débito)",
      valor: debito,
      origem: `${fmtPct(aliq)}% sobre a receita`,
    },
    {
      rotulo: "Crédito de compras",
      valor: -credito,
      origem: `${(e.compras_credito * 100).toFixed(0)}% da receita em compras com crédito`,
    }
  );

  const dasReduzido = composicao.slice(0, fatias.length).reduce((t, l) => t + l.valor, 0);
  let total = dasReduzido + liquido;
  const cpp = cppForaDoDas(e, p, fatias);
  if (cpp) {
    composicao.push(segregada ? cpp : { rotulo: "CPP patronal (fora do DAS)", valor: cpp.valor, origem: "Anexo IV" });
    total += cpp.valor;
  }

  return {
    regime: "simples_hibrido",
    nome: "Simples com IBS/CBS por fora (híbrido)",
    total,
    sobre_receita: e.receita ? total / e.receita : 0,
    composicao,
    credito_ao_cliente: debito,
    impedimento: e.receita > TETO_SIMPLES ? "Receita acima do teto do Simples (R$ 4,8 milhões)." : undefined,
    observacoes: [
      "O cliente PJ passa a aproveitar crédito integral — é a contrapartida comercial que justifica o custo.",
      "A opção é exercida em janela e vale por semestre.",
    ],
  };
}

/* ---------------------------------------------------------- PRESUMIDO ----- */

function presumido(e: EntradaComparativo, p: Premissas): ResultadoRegime {
  const fatias = fatiasDaReceita(e, p);
  const segregada = fatias.length > 1;
  /* com uma fatia só, as presunções são as das premissas, como sempre */
  const presIrpj = fatias.reduce((t, f) => t + f.share * f.presuncao_irpj, 0);
  const presCsll = fatias.reduce((t, f) => t + f.share * f.presuncao_csll, 0);
  const baseIrpj = e.receita * presIrpj;
  const baseCsll = e.receita * presCsll;
  const { irpj, adicional } = irpjComAdicional(baseIrpj, p);
  const csll = baseCsll * p.csll;
  const { aliq, debito, credito, liquido } = ibsCbsLiquido(e, p);
  const cpp = e.folha * p.cpp;
  const locais = tributosLocais(e, p, fatias);
  const estadual = locais.reduce((t, l) => t + l.valor, 0);

  const presTexto = (campo: "presuncao_irpj" | "presuncao_csll", media: number) =>
    segregada
      ? `presunção média de ${fmtPct(media, 1)}% da receita (${fatias.map((f) => `${fmtPct(f[campo], 0)}% sobre ${f.rotulo.toLowerCase()}`).join(", ")})`
      : `presunção de ${(media * 100).toFixed(0)}% da receita`;

  const composicao: LinhaCarga[] = [
    { rotulo: "IRPJ", valor: irpj, origem: `${(p.irpj * 100).toFixed(0)}% sobre ${presTexto("presuncao_irpj", presIrpj)}` },
    { rotulo: "Adicional de IRPJ", valor: adicional, origem: `${(p.adicional_irpj * 100).toFixed(0)}% sobre o que excede R$ ${p.limite_adicional.toLocaleString("pt-BR")} de base no ano` },
    { rotulo: "CSLL", valor: csll, origem: `${(p.csll * 100).toFixed(0)}% sobre ${presTexto("presuncao_csll", presCsll)}` },
    { rotulo: "IBS + CBS (débito)", valor: debito, origem: `${fmtPct(aliq)}% sobre a receita` },
    { rotulo: "Crédito de compras", valor: -credito, origem: `${(e.compras_credito * 100).toFixed(0)}% da receita em compras com crédito` },
    ...locais,
    { rotulo: "CPP patronal", valor: cpp, origem: `${fmtPct(p.cpp, 1)}% sobre a folha` },
  ];

  const total = irpj + adicional + csll + liquido + estadual + cpp;

  return {
    regime: "presumido",
    nome: "Lucro Presumido",
    total,
    sobre_receita: e.receita ? total / e.receita : 0,
    composicao,
    credito_ao_cliente: debito,
    impedimento: e.receita > TETO_PRESUMIDO ? "Receita acima do limite do Lucro Presumido (R$ 78 milhões)." : undefined,
    observacoes: [
      "A partir de 2027 a CBS substitui PIS/Cofins: quem tinha 3,65% cumulativo e compra pouco tende a sentir aumento.",
      "IRPJ e CSLL seguem pela presunção, em paralelo ao IBS/CBS — são dois sistemas convivendo.",
    ],
  };
}

/* --------------------------------------------------------------- REAL ----- */

function real(e: EntradaComparativo, p: Premissas): ResultadoRegime {
  const fatias = fatiasDaReceita(e, p);
  const lucro = Math.max(e.receita * e.margem_lucro, 0);
  const { irpj, adicional } = irpjComAdicional(lucro, p);
  const csll = lucro * p.csll;
  const { aliq, debito, credito, liquido } = ibsCbsLiquido(e, p);
  const cpp = e.folha * p.cpp;
  const locais = tributosLocais(e, p, fatias);
  const estadual = locais.reduce((t, l) => t + l.valor, 0);

  const composicao: LinhaCarga[] = [
    { rotulo: "IRPJ", valor: irpj, origem: `${(p.irpj * 100).toFixed(0)}% sobre lucro de ${(e.margem_lucro * 100).toFixed(0)}% da receita` },
    { rotulo: "Adicional de IRPJ", valor: adicional, origem: `${(p.adicional_irpj * 100).toFixed(0)}% sobre o lucro que excede R$ ${p.limite_adicional.toLocaleString("pt-BR")} no ano` },
    { rotulo: "CSLL", valor: csll, origem: `${(p.csll * 100).toFixed(0)}% sobre o lucro` },
    { rotulo: "IBS + CBS (débito)", valor: debito, origem: `${fmtPct(aliq)}% sobre a receita` },
    { rotulo: "Crédito de compras", valor: -credito, origem: `${(e.compras_credito * 100).toFixed(0)}% da receita em compras com crédito` },
    ...locais,
    { rotulo: "CPP patronal", valor: cpp, origem: `${fmtPct(p.cpp, 1)}% sobre a folha` },
  ];

  const total = irpj + adicional + csll + liquido + estadual + cpp;

  return {
    regime: "real",
    nome: "Lucro Real",
    total,
    sobre_receita: e.receita ? total / e.receita : 0,
    composicao,
    credito_ao_cliente: debito,
    observacoes: [
      "Faz sentido quando a margem é baixa: tributa lucro efetivo, não presumido.",
      "Exige escrituração completa — o custo de conformidade não entra nesta conta.",
    ],
  };
}

/* ---------------------------------------------------------- comparar ----- */

export function compararRegimes(
  entrada: EntradaComparativo,
  premissas: Premissas = PREMISSAS_PADRAO
): ResultadoComparativo {
  const regimes = [
    simplesPuro(entrada, premissas),
    simplesHibrido(entrada, premissas),
    presumido(entrada, premissas),
    real(entrada, premissas),
  ];

  const elegiveis = regimes.filter((r) => !r.impedimento);
  const menor = elegiveis.length
    ? elegiveis.reduce((a, b) => (b.total < a.total ? b : a))
    : undefined;

  return { regimes, menor, premissas, entrada };
}

/** premissas ajustadas ao setor (presunções corretas) */
export function premissasDoSetor(setor: Setor, base: Premissas = PREMISSAS_PADRAO): Premissas {
  const pr = PRESUNCAO_POR_SETOR[setor];
  return { ...base, presuncao_irpj: pr.irpj, presuncao_csll: pr.csll };
}

export const ROTULO_SETOR: Record<Setor, string> = {
  comercio: "Comércio",
  industria: "Indústria",
  servicos: "Serviços",
  transporte_carga: "Transporte de carga",
  construcao: "Construção civil",
};

/** anexo provável do Simples a partir do setor (ponto de partida) */
export function anexoDoSetor(setor: Setor): number {
  switch (setor) {
    case "comercio":
      return 1;
    case "industria":
      return 2;
    case "construcao":
      return 4;
    case "transporte_carga":
      return 3;
    default:
      return 3;
  }
}

/** fator R: folha ≥ 28% da receita mantém o serviço no Anexo III */
export function fatorR(receita: number, folha: number): number {
  return receita > 0 ? folha / receita : 0;
}

export const TETOS = { simples: TETO_SIMPLES, presumido: TETO_PRESUMIDO };
