# Gurukul test harness. The same file runs in the browser (Pyodide worker)
# and in CI (scripts/export_problems.py), so "passes on the site" and
# "passes in CI" mean the same thing.
import collections, contextlib, copy, functools, heapq, io, itertools, json, math, bisect, random, time, traceback
from collections import Counter, OrderedDict, defaultdict, deque
from typing import Dict, List, Optional, Set, Tuple


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

    def __repr__(self):
        return f"ListNode({list_to_arr(self)})"


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

    def __repr__(self):
        return f"TreeNode({tree_to_arr(self)})"


def build_list(arr):
    head = cur = ListNode()
    for v in arr:
        cur.next = ListNode(v)
        cur = cur.next
    return head.next


def list_to_arr(node, limit=100000):
    out = []
    while node is not None and len(out) < limit:
        out.append(node.val)
        node = node.next
    if node is not None:
        raise ValueError("linked list looks like it has a cycle")
    return out


def build_tree(arr):
    """Level-order list (LeetCode style, None = missing) -> TreeNode."""
    if not arr or arr[0] is None:
        return None
    nodes = iter(arr)
    root = TreeNode(next(nodes))
    q = deque([root])
    while q:
        n = q.popleft()
        for side in ("left", "right"):
            try:
                v = next(nodes)
            except StopIteration:
                return root
            if v is not None:
                child = TreeNode(v)
                setattr(n, side, child)
                q.append(child)
    return root


def tree_to_arr(root):
    out, q = [], deque([root])
    while q:
        n = q.popleft()
        if n is None:
            out.append(None)
            continue
        out.append(n.val)
        q.append(n.left)
        q.append(n.right)
    while out and out[-1] is None:
        out.pop()
    return out


def find_node(root, val):
    stack = [root]
    while stack:
        n = stack.pop()
        if n is None:
            continue
        if n.val == val:
            return n
        stack += [n.left, n.right]
    return None


def run_ops(cls, ops, args):
    """LeetCode design-problem format: ops[0] is the constructor."""
    obj = cls(*args[0])
    out = [None]
    for op, a in zip(ops[1:], args[1:]):
        out.append(getattr(obj, op)(*a))
    return out


def _norm(x):
    if isinstance(x, tuple):
        x = list(x)
    if isinstance(x, list):
        return [_norm(v) for v in x]
    if isinstance(x, dict):
        return {k: _norm(v) for k, v in x.items()}
    return x


def _key(v):
    return json.dumps(v, sort_keys=True)


def _same(got, exp, mode):
    got = _norm(got)
    if mode == "exact":
        return got == exp
    if mode == "float":
        return isinstance(got, (int, float)) and abs(got - exp) < 1e-5
    if mode == "unordered":
        return isinstance(got, list) and sorted(map(_key, got)) == sorted(map(_key, exp))
    if mode == "unordered_deep":
        if not isinstance(got, list):
            return False
        g = sorted(_key(sorted(x) if isinstance(x, list) else x) for x in got)
        e = sorted(_key(sorted(x) if isinstance(x, list) else x) for x in exp)
        return g == e
    if mode.startswith("one_of"):
        return any(got == e for e in exp)
    return got == exp


PRELUDE = {
    "ListNode": ListNode, "TreeNode": TreeNode, "build_list": build_list, "list_to_arr": list_to_arr,
    "build_tree": build_tree, "tree_to_arr": tree_to_arr, "find_node": find_node, "run_ops": run_ops,
    "List": List, "Optional": Optional, "Dict": Dict, "Tuple": Tuple, "Set": Set,
    "collections": collections, "heapq": heapq, "math": math, "bisect": bisect, "itertools": itertools,
    "functools": functools, "random": random,
    "deque": deque, "defaultdict": defaultdict, "Counter": Counter, "OrderedDict": OrderedDict,
    "heappush": heapq.heappush, "heappop": heapq.heappop, "heapify": heapq.heapify,
    "lru_cache": functools.lru_cache, "cache": functools.cache, "inf": math.inf,
}


def _short_tb():
    lines = traceback.format_exc().strip().splitlines()
    # keep the user's frames, drop the harness frames
    keep = [l for l in lines if "harness" not in l and "<exec>" not in l]
    return "\n".join(keep[-6:])


def gk_run(user_code, runner_code, entry, tests_json, mode="exact"):
    tests = json.loads(tests_json)
    ns = dict(PRELUDE)
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        try:
            exec(compile(user_code, "solution.py", "exec"), ns)
            if runner_code:
                exec(compile(runner_code, "runner.py", "exec"), ns)
                fn = ns["__run__"]
            else:
                fn = ns.get(entry)
                if fn is None:
                    raise NameError(f"I couldn't find `{entry}` in your code. Keep the function name from the starter.")
        except Exception:
            return json.dumps({"compile_error": _short_tb(), "results": [], "stdout": buf.getvalue()[-4000:]})
        results = []
        for t in tests:
            args = copy.deepcopy(t["args"])
            t0 = time.perf_counter()
            err, got, ok = None, None, False
            try:
                got = fn(*args)
                ok = _same(got, t["expected"], mode)
            except Exception:
                err = _short_tb()
            ms = round((time.perf_counter() - t0) * 1000, 2)
            try:
                got_s = json.dumps(_norm(got), default=repr)
            except Exception:
                got_s = repr(got)
            results.append({"ok": ok, "got": got_s, "expected": json.dumps(t["expected"]),
                            "args": json.dumps(t["args"])[:300], "error": err, "ms": ms})
    return json.dumps({"compile_error": None, "results": results, "stdout": buf.getvalue()[-4000:]})


def gk_exec(user_code):
    """Free run: execute code and return printed output."""
    ns = dict(PRELUDE)
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        try:
            exec(compile(user_code, "scratch.py", "exec"), ns)
            err = None
        except Exception:
            err = _short_tb()
    return json.dumps({"stdout": buf.getvalue()[-8000:], "error": err})
