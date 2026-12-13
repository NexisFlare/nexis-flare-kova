#!/bin/bash
# Futtatás: bash run_all.sh   (opcionális: TZ=UTC bash run_all.sh)
# Előfeltétel: a v0.3 tesztmappa logic.js-e (bash /workspace/kapu_v03_test/run_all.sh generálja; itt automatikusan újragenerálja)
cd "$(dirname "$0")" && node /workspace/kapu_v03_test/extract.js >/dev/null && node extract.js >/dev/null
OUT=$( (node test_pure.js; node test_dom.js) 2>&1 )
echo "$OUT" | grep -E '^(FAIL|UNCAUGHT|REJ|CATCH)'
OK=$(echo "$OUT" | grep -c '^OK')
FAIL=$(echo "$OUT" | grep -c '^FAIL')
echo "TZ=${TZ:-(box)}  ÖSSZESEN: $OK OK, $FAIL FAIL"
