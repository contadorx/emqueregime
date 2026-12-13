// Gera plugin/em-que-regime/assets/motor-abertura.js a partir de motor/lib (esbuild).
// Uso: npx -y esbuild@0.28.2 --version && node motor/empacotar-abertura.mjs
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const esbuild = process.env.ESBUILD || "esbuild";
execFileSync(esbuild, [
  path.join(raiz, "motor/entrada-abertura.ts"), "--bundle", "--format=iife", "--global-name=EmQueRegime",
  "--minify", "--target=es2019", "--legal-comments=none",
  "--outfile=" + path.join(raiz, "plugin/em-que-regime/assets/motor-abertura.js"),
], { stdio: "inherit" });
