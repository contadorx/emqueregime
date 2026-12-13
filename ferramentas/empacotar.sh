#!/usr/bin/env bash
# Gera dist/em-que-regime-tema.zip e dist/em-que-regime-plugin.zip para enviar pelo painel do WordPress.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist
(cd tema && zip -qr ../dist/em-que-regime-tema.zip em-que-regime)
(cd plugin && zip -qr ../dist/em-que-regime-plugin.zip em-que-regime -x 'em-que-regime/testes/*')
ls -la dist
