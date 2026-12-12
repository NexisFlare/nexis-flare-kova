#!/bin/bash
# Futtatás: bash run_all.sh   (opcionális: TZ=UTC bash run_all.sh)
cd "$(dirname "$0")" && node extract.js >/dev/null
OUT=$( (node test_pure.js; node test_dom.js; node test_pure_v03.js; node test_dom_v03.js) 2>&1 )
echo "$OUT" | grep -E '^(FAIL|UNCAUGHT|REJ|CATCH)'
OK=$(echo "$OUT" | grep -c '^OK')
FAIL=$(echo "$OUT" | grep -c '^FAIL')
echo "TZ=${TZ:-(box)}  ÖSSZESEN: $OK OK, $FAIL FAIL"
