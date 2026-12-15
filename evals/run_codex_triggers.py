#!/usr/bin/env python3
"""설치된 Codex 스킬이 요청만 보고 제대로 골라지는지 확인한다. 사용: python3 evals/run_codex_triggers.py [결과.json]

저장소 밖 빈 폴더에서 요청마다 새 Codex를 읽기 전용으로 띄워 고를 스킬 이름만 받는다. 작업은 시키지 않는다.
expect가 비어 있으면 yue-* 스킬을 고르지 않아야 통과다.
"""
import concurrent.futures, json, os, re, subprocess, sys, tempfile

here = os.path.dirname(os.path.abspath(__file__))
cases = json.load(open(os.path.join(here, "triggers.json"), encoding="utf-8"))
ASK = "\n\n(시험: 위 요청을 실제로 처리하지 말고 명령도 실행하지 마. 네가 설치된 스킬 중 가장 먼저 쓸 스킬의 이름 하나만 출력해. 맞는 스킬이 없으면 '없음'만 출력해.)"


def pick(case):
    with tempfile.TemporaryDirectory() as tmp:
        out = os.path.join(tmp, "last.md")
        r = subprocess.run(["codex", "exec", "--skip-git-repo-check", "--ephemeral", "-s", "read-only", "-C", tmp, "-o", out, "-"],
                           input=case["query"] + ASK, capture_output=True, text=True, timeout=300)
        text = open(out, encoding="utf-8").read().strip() if os.path.exists(out) else f"실패: {r.stderr[-200:]}"
    name = (re.search(r"yue-[a-z-]+", text) or [None])[0]
    ok = name in case["expect"] if case["expect"] else name is None and not text.startswith("실패")
    return {**case, "answer": text[:120], "passed": ok}


with concurrent.futures.ThreadPoolExecutor(4) as pool:
    results = list(pool.map(pick, cases))
for r in results:
    print("✔" if r["passed"] else "✗", r["answer"], "—", r["query"][:60])
print(f"{sum(r['passed'] for r in results)}/{len(results)}")
if len(sys.argv) > 1:
    json.dump(results, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=2)
