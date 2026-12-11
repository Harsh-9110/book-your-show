#!/usr/bin/env bash
set -u
phase=$1
name=$2
workspace=${3:-backend}
if [ "$workspace" = backend ]; then
  node scripts/local-postgres.mjs npm test -w backend -- --coverage=false > "docs/tdd/$name-$phase.txt" 2>&1
else
  npm test -w frontend -- --coverage.enabled=false > "docs/tdd/$name-$phase.txt" 2>&1
fi
result=$?
tail -32 "docs/tdd/$name-$phase.txt"
if [ "$phase" = red ]; then test "$result" -ne 0; else test "$result" -eq 0; fi
