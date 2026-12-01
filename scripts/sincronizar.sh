#!/usr/bin/env bash
# Traz a interface do clipflow-main, que é o dono dela: a tela e a API que ela consome
# mudam no mesmo PR, lá. Aqui fica a cópia, com o commit de origem registrado.
#
#   bash scripts/sincronizar.sh [caminho-do-clipflow-main]
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
ORIGEM=${1:-${CLIPFLOW_MAIN:-../clipflow-main}}

[[ -d "$ORIGEM/frontend/src" ]] || { echo "não achei a interface em $ORIGEM/frontend" >&2; exit 1; }
[[ -z "$(git status --porcelain -- frontend)" ]] || { echo "frontend/ tem mudança não commitada" >&2; exit 1; }

# Só o que está versionado lá: nada de node_modules, dist nem arquivo solto.
git rm -rq --ignore-unmatch frontend
mkdir -p frontend
git -C "$ORIGEM" archive HEAD:frontend | tar -x -C frontend
git -C "$ORIGEM" rev-parse HEAD > frontend/ORIGEM
echo "interface do commit $(cut -c1-7 frontend/ORIGEM)"
