@echo off
chcp 65001 >nul
echo ==^> Step 1/5: First XeLaTeX pass...
xelatex -synctex=1 -interaction=nonstopmode main.tex || goto :error

echo ==^> Step 2/5: Running BibTeX8...
bibtex8 -W -c cp1256fa main

echo ==^> Step 3/5: Building glossaries and acronyms...
if exist main.glo xindy -L persian-variant3 -C utf8 -I xindy -M main.xdy -t main.glg -o main.gls main.glo
if exist main.blo xindy -L persian-variant3 -C utf8 -I xindy -M main.xdy -t main.blg -o main.bls main.blo
if exist main.acn xindy -L english -C utf8 -I xindy -M main.xdy -t main.alg -o main.acr main.acn

echo ==^> Step 4/5: Building index...
if exist main.idx makeindex main.idx

echo ==^> Step 5/5: Final XeLaTeX passes...
xelatex -synctex=1 -interaction=nonstopmode main.tex || goto :error
xelatex -synctex=1 -interaction=nonstopmode main.tex || goto :error

echo ==^> Done! Output written to main.pdf
where qpdf >nul 2>&1 && (
  qpdf main.pdf --pages . 1-15 -- main-first-15-pages.pdf >nul 2>&1 && echo ==^> Created main-first-15-pages.pdf for UT Central Library clearance.
)
exit /b 0

:error
echo Build failed with error code %errorlevel%.
exit /b %errorlevel%
