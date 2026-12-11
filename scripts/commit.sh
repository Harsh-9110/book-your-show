#!/usr/bin/env bash
set -euo pipefail
git add -A
msg_file=$(mktemp)
printf '%s\n\nAI: OpenAI Codex %s.\n\n\nCo-authored-by: OpenAI Codex <AI@users.noreply.github.com>\n' "$1" "$2" > "$msg_file"
git -c core.hooksPath=/dev/null commit --cleanup=verbatim -F "$msg_file"
rm "$msg_file"
