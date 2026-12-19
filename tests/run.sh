#!/usr/bin/env bash
# Runs every browser test against index.html. Screenshots and exports land in tests/out/.
set -u
cd "$(dirname "$0")"; mkdir -p out/ex; cd out
fail=0
for t in ../*.test.js; do
  printf '%-32s' "$(basename "$t")"
  if node "$t" > "$(basename "$t" .js).log" 2>&1 && grep -q "errors \[\]" "$(basename "$t" .js).log"; then echo ok; else echo FAILED; fail=1; fi
done
# Export check: needs LibreOffice, poppler-utils and python-pptx
if command -v soffice >/dev/null && command -v pdftotext >/dev/null; then
  node ../export-titles.js titles > export.log 2>&1 && python3 ../export-titles-check.py titles | tail -2
else echo "export-titles: skipped (install LibreOffice and poppler-utils to run it)"; fi
exit $fail
