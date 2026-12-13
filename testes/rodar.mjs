/**
 * O RODADOR DO PACOTE — compila os módulos e roda as suítes puras.
 *
 *     node testes/rodar.mjs
 *
 * É a versão condensada do `testes/rodar-tudo.mjs` do repositório de origem,
 * que tem 569 verificações e precisa do repositório inteiro (ele audita rotas,
 * telas e migrations). Aqui rodam as suítes que dependem SÓ dos módulos deste
 * pacote — é essa a propriedade que faz o motor ser portável.
 *
 * O compilador não escreve a extensão nos imports e o Node ESM exige: por isso
 * o passo que acrescenta `.js`. Sem ele a suíte morre com ERR_MODULE_NOT_FOUND,
 * que parece teste quebrado e é só extensão faltando.
 */
import { execSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TMP = path.join(RAIZ, ".tmp-testes");
const TSC = process.env.TSC || "npx tsc";

fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

console.log("── compilando os módulos ──");
try {
  /* o config PURO, de propósito: nenhuma suíte usa `motor-hash`, que é o único
     módulo que toca a plataforma. Assim o pacote roda sem instalar nada além do
     TypeScript — e isso é a prova de portabilidade, não só conveniência. */
  execSync(`${TSC} -p motor/tsconfig.json --outDir "${TMP}" --declaration false --noEmit false`,
    { cwd: RAIZ, stdio: "pipe" });
} catch (e) {
  console.error("não compilou:\n" + (e.stdout || e.message || "").toString().slice(0, 1600));
  console.error("\nPrecisa só do TypeScript: npm i -D typescript   (ou TSC=caminho/do/tsc node testes/rodar.mjs)");
  process.exit(1);
}

/* o compilador emite em motor/lib/*.js — traz para a raiz do TMP */
const emitido = path.join(TMP, "lib");
if (fs.existsSync(emitido)) {
  for (const f of fs.readdirSync(emitido)) fs.renameSync(path.join(emitido, f), path.join(TMP, f));
  fs.rmSync(emitido, { recursive: true, force: true });
}
for (const f of fs.readdirSync(TMP).filter((x) => x.endsWith(".js"))) {
  const p = path.join(TMP, f);
  fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/from "(\.\/[\w/-]+)"/g, 'from "$1.js"'));
}

const suites = fs.readdirSync(path.join(RAIZ, "testes")).filter((f) => f.endsWith(".test.mjs")).sort();
let falhas = 0, total = 0;
console.log(`── ${suites.length} suítes ──`);
for (const s of suites) {
  fs.copyFileSync(path.join(RAIZ, "testes", s), path.join(TMP, s));
  const r = spawnSync("node", [s], { cwd: TMP, encoding: "utf8" });
  const saida = (r.stdout || "") + (r.stderr || "");
  const n = (saida.match(/^ok:/gm) || []).length;
  total += n;
  if (r.status === 0) console.log(`  ok    ${s.padEnd(26)} ${n} asserções`);
  else {
    falhas++;
    console.log(`  FALHA ${s.padEnd(26)} ${n} asserções`);
    saida.split("\n").filter((l) => l.startsWith("FALHOU")).slice(0, 4).forEach((l) => console.log("        " + l));
  }
}
console.log(falhas === 0
  ? `\nTUDO PASSOU — ${total} asserções em ${suites.length} suítes`
  : `\n${falhas} SUÍTE(S) COM FALHA — ${total} asserções`);
process.exit(falhas ? 1 : 0);
