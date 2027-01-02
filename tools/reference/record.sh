#!/bin/bash
# Record the fixed set from one checkout. usage: tools/reference/record.sh <checkout> <out dir> [port]
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); root=$(cd "$1" && pwd); port=${3:-5321}
[ -e "$2" ] && { echo "$2 exists already"; exit 2; }
mkdir -p "$2"; out=$(cd "$2" && pwd); export PORT=$port PLAYWRIGHT=${PLAYWRIGHT:-playwright}
node "$here/serve.mjs" "$root" "$port" > "$out/server.log" 2>&1 & server=$!
trap 'kill $server 2>/dev/null || true' EXIT
for _ in $(seq 60); do grep -q up "$out/server.log" && break; kill -0 $server || { cat "$out/server.log"; exit 1; }; sleep 0.5; done
# The first load after a cold start can differ: warm the server with one short sound that is thrown away.
echo '[{"name":"warm","piece":"wtc1f02","player":0,"solo":"mix","secs":2}]' > "$out/warm.json"
node "$here/../refactor/render-seeded.cjs" "$out/warm" "$out/warm.json" > /dev/null
pids=()
for i in 0 1 2; do
  node -e 'const j=require(process.argv[1]);require("fs").writeFileSync(process.argv[3],JSON.stringify(j.filter((_,k)=>k%3==process.argv[2])))' "$here/jobs.cjs" $i "$out/jobs$i.json"
  node "$here/../refactor/render-seeded.cjs" "$out/audio" "$out/jobs$i.json" > "$out/audio$i.log" 2>&1 & pids+=($!)
done
node "$here/screens.cjs" "$out/screens" > "$out/screens.log" 2>&1 & pids+=($!)
fail=0; for p in "${pids[@]}"; do wait "$p" || fail=1; done
node "$here/../refactor/stage-hash.cjs" > "$out/backdrops.json" 2> "$out/backdrops.log" || fail=1
grep -h pageerror "$out"/*.log || true
[ $fail = 0 ] || { tail -n 8 "$out"/*.log; exit 1; }
