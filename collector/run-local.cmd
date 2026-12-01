@echo off
cd /d "%~dp0.."
git pull --rebase --autostash -q
node collector\collect.mjs > collector\last-run.log 2>&1
git add site/data site/shots snapshots
git diff --cached --quiet || git commit -q -m "data: local run"
git push -q
