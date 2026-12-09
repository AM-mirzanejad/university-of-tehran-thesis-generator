#!/usr/bin/env bash
set -euo pipefail

echo "==> Step 1/5: First XeLaTeX pass..."
xelatex -synctex=1 -interaction=nonstopmode main.tex

echo "==> Step 2/5: Running BibTeX8..."
bibtex8 -W -c cp1256fa main || true

echo "==> Step 3/5: Building glossaries & acronyms with xindy..."
if command -v xindy >/dev/null 2>&1; then
  [ -f main.glo ] && xindy -L persian-variant3 -C utf8 -I xindy -M main.xdy -t main.glg -o main.gls main.glo || true
  [ -f main.blo ] && xindy -L persian-variant3 -C utf8 -I xindy -M main.xdy -t main.blg -o main.bls main.blo || true
  [ -f main.acn ] && xindy -L english -C utf8 -I xindy -M main.xdy -t main.alg -o main.acr main.acn || true
else
  echo "Warning: xindy not found; skipping glossary generation."
fi

echo "==> Step 4/5: Building index..."
if command -v makeindex >/dev/null 2>&1 && [ -f main.idx ]; then
  makeindex main.idx || true
fi

echo "==> Step 5/5: Final XeLaTeX passes..."
xelatex -synctex=1 -interaction=nonstopmode main.tex
xelatex -synctex=1 -interaction=nonstopmode main.tex

echo "==> Done! Output written to main.pdf"
