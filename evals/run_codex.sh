#!/bin/bash
# Codex로 시나리오를 실행한다. 사용: evals/run_codex.sh <iteration-dir> <config> [동시 실행 수]
# 각 <iteration>/eval-*/<config>/run-1/full-prompt.txt 를 실행하고 outputs/·codex.log·timing.json을 남긴다.
# 저장소 안에서 돌리면 Codex가 루트 AGENTS.md를 읽어 설치된 스킬 시험이 되지 않는다. 그래서 저장소 밖 임시 폴더에서 돌린 뒤 결과를 옮긴다.
# full-prompt.txt의 {IN}은 임시 입력 폴더로 바뀐다.
it=$(cd "$1" && pwd); cfg=$2; n=${3:-5}; i=0
run() {
  t=$(mktemp -d "${TMPDIR:-/tmp}/yue-eval.XXXXXX"); cp -R "$1/inputs" "$t/inputs"; mkdir "$t/outputs"; sed "s#{IN}#$t/inputs#g" "$1/full-prompt.txt" > "$t/prompt.txt"
  cd "$t/outputs" || return; s=$(date +%s); home=""
  case "$1" in *eval-17-*) home="$(dirname "$it")/cli-0.1.1";; esac
  ROADMUSIC_STUDIO_AUTO_OPEN=0 ${home:+env ROAD_MUSIC_HOME="$home"} timeout 1800 codex exec --skip-git-repo-check --ephemeral -s workspace-write -C . --add-dir "$t/inputs" -o last.md - < ../prompt.txt > ../codex.log 2>&1
  echo "{\"exit\":$?,\"total_tokens\":$(grep -A1 -i 'tokens used' ../codex.log | tail -1 | tr -dc 0-9 | sed 's/^$/0/'),\"total_duration_seconds\":$(( $(date +%s)-s ))}" > ../timing.json
  rsync -a "$t/outputs/" "$1/outputs/"; cp "$t/codex.log" "$t/timing.json" "$1/"; rm -rf "$t"
}
for d in "$it"/eval-*/"$cfg"/run-1; do run "$d" & i=$((i+1)); [ $((i%n)) -eq 0 ] && wait; done
wait; echo "$cfg 완료"
