#!/bin/bash
# up.sh : commit changed files to the repo and print upsert variables
cd /tmp/v15/t; git add -A; F=$(git diff --cached --name-only --diff-filter=AM ${1:-base})
D=/home/user/njavi02/kohi-v15; mkdir -p $D/theme $D/scripts; for f in $F; do mkdir -p $D/theme/$(dirname $f); cp $f $D/theme/$f; done; cp /tmp/v15/*.py /tmp/v15/*.js /tmp/v15/*.sh $D/scripts/
git commit -qm "$(date +%s)"; cd /home/user/njavi02; git add kohi-v15; git commit -qm "KOHI V15: catálogo, estados y próximos lanzamientos

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_016bnCzTB3NsG3M3SJiwzZfD"; git push -q origin HEAD 2>&1 | tail -1
echo "SHA $(git rev-parse HEAD)"; echo "$F"
