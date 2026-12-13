"""Validate every dojo problem and export site/data/problems.json.

For each problem:
  * the reference solution must pass every test (through the SAME harness the browser uses),
  * the starter must compile and must NOT pass (so a blank submit can't earn XP),
  * required fields must be present.
Exit code 1 on any failure, so CI blocks a bad deploy.
"""
import glob, json, os, runpy, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
harness = {}
exec(open(os.path.join(ROOT, "site/js/harness.py")).read(), harness)

REQUIRED = ["id", "title", "lc", "difficulty", "pattern", "statement", "entry", "starter", "solution", "explain", "hints", "tests"]
problems, errors, ids = [], [], set()

for path in sorted(glob.glob(os.path.join(ROOT, "content/problems/*.py"))):
    for p in runpy.run_path(path)["P"]:
        pid = p.get("id", "?")
        missing = [k for k in REQUIRED if k not in p]
        if missing:
            errors.append(f"{pid}: missing {missing}")
            continue
        if pid in ids:
            errors.append(f"{pid}: duplicate id")
        ids.add(pid)
        if len(p["hints"]) < 2:
            errors.append(f"{pid}: needs at least 2 hints")
        tests = [{"args": a, "expected": e} for a, e in p["tests"]]
        mode = p.get("mode", "exact")
        runner = p.get("runner", "")
        res = json.loads(harness["gk_run"](p["solution"], runner, p["entry"], json.dumps(tests), mode))
        if res["compile_error"]:
            errors.append(f"{pid}: solution error\n{res['compile_error']}")
        else:
            for i, r in enumerate(res["results"]):
                if not r["ok"]:
                    errors.append(f"{pid}: test {i} failed args={r['args']} got={r['got']} expected={r['expected']} err={r['error']}")
        res = json.loads(harness["gk_run"](p["starter"], runner, p["entry"], json.dumps(tests), mode))
        if res["compile_error"]:
            errors.append(f"{pid}: starter does not compile\n{res['compile_error']}")
        elif all(r["ok"] for r in res["results"]):
            errors.append(f"{pid}: starter already passes all tests")
        problems.append({
            "id": pid, "title": p["title"], "lc": p["lc"], "difficulty": p["difficulty"], "pattern": p["pattern"],
            "priority": p.get("priority", 0), "statement": p["statement"], "entry": p["entry"], "runner": runner,
            "mode": mode, "starter": p["starter"], "solution": p["solution"], "explain": p["explain"],
            "hints": p["hints"], "tests": tests,
        })

if errors:
    print("\n".join(errors))
    print(f"\nFAILED: {len(errors)} problem error(s)")
    sys.exit(1)

os.makedirs(os.path.join(ROOT, "site/data"), exist_ok=True)
with open(os.path.join(ROOT, "site/data/problems.json"), "w") as f:
    json.dump(problems, f, separators=(",", ":"))
print(f"OK: {len(problems)} problems, {sum(len(p['tests']) for p in problems)} tests, all reference solutions pass")
