# Trees, heaps, graphs, backtracking.
P = []

P.append(dict(
    id="level-order", title="Binary Tree Level Order Traversal", lc="binary-tree-level-order-traversal", difficulty="Medium", pattern="p-trees", priority=2,
    statement="""Return the tree's values level by level, left to right. Trees in tests are level-order lists with `None` for gaps.""",
    entry="level_order",
    runner='''def __run__(arr):
    return level_order(build_tree(arr))
''',
    starter='''# class TreeNode: val, left, right  (already defined)
def level_order(root):
    pass
''',
    solution='''def level_order(root):
    if not root:
        return []
    out, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            n = q.popleft()
            level.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        out.append(level)
    return out
''',
    explain="BFS with a queue; process exactly len(queue) nodes per round so each round is one level. O(n).",
    hints=["Breadth-first search visits nodes level by level.",
           "At the start of each round, the queue holds exactly one level.",
           "Loop `for _ in range(len(q))` to drain one level."],
    tests=[([[3, 9, 20, None, None, 15, 7]], [[3], [9, 20], [15, 7]]), ([[1]], [[1]]), ([[]], []), ([[1, 2, 3, 4, None, None, 5]], [[1], [2, 3], [4, 5]])],
))

P.append(dict(
    id="validate-bst", title="Validate Binary Search Tree", lc="validate-binary-search-tree", difficulty="Medium", pattern="p-trees", priority=2,
    statement="""Return True if the tree is a valid BST: every node's left subtree holds only smaller values and its right subtree only larger values (strictly).""",
    entry="is_valid_bst",
    runner='''def __run__(arr):
    return is_valid_bst(build_tree(arr))
''',
    starter='''def is_valid_bst(root):
    pass
''',
    solution='''def is_valid_bst(root, lo=-math.inf, hi=math.inf):
    if not root:
        return True
    if not lo < root.val < hi:
        return False
    return is_valid_bst(root.left, lo, root.val) and is_valid_bst(root.right, root.val, hi)
''',
    explain="Comparing a node only with its children is the classic bug. Pass down the allowed (low, high) range instead. O(n). Alternative: in-order traversal must be strictly increasing.",
    hints=["Checking node vs. its direct children isn't enough. Why? (Try [5,4,6,null,null,3,7].)",
           "Each node must fit inside a range set by its ancestors.",
           "Recurse with (low, high); left child gets high = node.val."],
    tests=[([[2, 1, 3]], True), ([[5, 1, 4, None, None, 3, 6]], False), ([[5, 4, 6, None, None, 3, 7]], False), ([[2, 2, 2]], False), ([[1]], True)],
))

P.append(dict(
    id="lca-binary-tree", title="Lowest Common Ancestor of a Binary Tree", lc="lowest-common-ancestor-of-a-binary-tree", difficulty="Medium", pattern="p-trees", priority=2,
    statement="""Return the lowest node that has both `p` and `q` as descendants (a node counts as its own descendant). Values are unique; the test passes values and returns your node's value.""",
    entry="lowest_common_ancestor",
    runner='''def __run__(arr, p, q):
    root = build_tree(arr)
    n = lowest_common_ancestor(root, find_node(root, p), find_node(root, q))
    return n.val if n else None
''',
    starter='''def lowest_common_ancestor(root, p, q):
    pass
''',
    solution='''def lowest_common_ancestor(root, p, q):
    if root is None or root is p or root is q:
        return root
    left = lowest_common_ancestor(root.left, p, q)
    right = lowest_common_ancestor(root.right, p, q)
    if left and right:
        return root
    return left or right
''',
    explain="Post-order: return p or q when found. If both sides return something, the current node is where the paths split: the LCA. O(n).",
    hints=["Search both subtrees for p and q.",
           "If one is found on the left and the other on the right, what is the current node?",
           "Return whichever side found something."],
    tests=[([[3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 5, 1], 3), ([[3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 5, 4], 5), ([[1, 2], 1, 2], 1)],
))

P.append(dict(
    id="diameter-tree", title="Diameter of Binary Tree", lc="diameter-of-binary-tree", difficulty="Easy", pattern="p-trees", priority=2,
    statement="""Return the number of edges on the longest path between any two nodes. The path doesn't have to pass through the root.""",
    entry="diameter",
    runner='''def __run__(arr):
    return diameter(build_tree(arr))
''',
    starter='''def diameter(root):
    pass
''',
    solution='''def diameter(root):
    best = 0
    def depth(n):
        nonlocal best
        if not n:
            return 0
        l, r = depth(n.left), depth(n.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    depth(root)
    return best
''',
    explain="For each node, the longest path through it is depth(left) + depth(right). Compute depths bottom-up and keep a global best. O(n).",
    hints=["The longest path 'bends' at some node.",
           "Through a node, path length = left depth + right depth.",
           "Return depth upward; update a running max on the way."],
    tests=[([[1, 2, 3, 4, 5]], 3), ([[1, 2]], 1), ([[1]], 0), ([[1, 2, None, 3, 4, 5, None, None, 6]], 4)],
))

P.append(dict(
    id="serialize-tree", title="Serialize and Deserialize Binary Tree", lc="serialize-and-deserialize-binary-tree", difficulty="Hard", pattern="p-trees", priority=2,
    statement="""Write `serialize(root) -> str` and `deserialize(s) -> root` so that a tree survives the round trip. Any format is fine. The test round-trips a tree and compares shapes.""",
    entry="serialize",
    runner='''def __run__(arr):
    s = serialize(build_tree(arr))
    if not isinstance(s, str):
        return "serialize must return a string"
    return tree_to_arr(deserialize(s))
''',
    starter='''def serialize(root):
    pass

def deserialize(data):
    pass
''',
    solution='''def serialize(root):
    out = []
    def go(n):
        if not n:
            out.append("#")
            return
        out.append(str(n.val))
        go(n.left)
        go(n.right)
    go(root)
    return ",".join(out)

def deserialize(data):
    vals = iter(data.split(","))
    def go():
        v = next(vals)
        if v == "#":
            return None
        n = TreeNode(int(v))
        n.left = go()
        n.right = go()
        return n
    return go()
''',
    explain="Pre-order with a marker for empty children fully describes the shape. Deserialize by reading tokens in the same order with an iterator. O(n) both ways.",
    hints=["Pre-order alone is ambiguous. What extra information pins down the shape?",
           "Write a marker like '#' for every missing child.",
           "Rebuild by consuming tokens in the same pre-order with an iterator."],
    tests=[([[1, 2, 3, None, None, 4, 5]], [1, 2, 3, None, None, 4, 5]), ([[]], []), ([[-1, 0, 1]], [-1, 0, 1]), ([[1, None, 2, None, 3]], [1, None, 2, None, 3])],
))

P.append(dict(
    id="kth-largest", title="Kth Largest Element in an Array", lc="kth-largest-element-in-an-array", difficulty="Medium", pattern="p-heaps", priority=2,
    statement="""Return the k-th largest value in `nums` (in sorted order, not the k-th distinct). Try to beat a full sort.""",
    entry="find_kth_largest",
    starter='''def find_kth_largest(nums, k):
    pass
''',
    solution='''def find_kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]
''',
    explain="Keep a min-heap of the k largest seen; its top is the answer. O(n log k). Quickselect averages O(n) but is O(n^2) worst-case; mention both.",
    hints=["Sorting is O(n log n). Do you need everything sorted?",
           "Keep only the k biggest values seen so far.",
           "A size-k min-heap: its smallest element is the k-th largest."],
    tests=[([[3, 2, 1, 5, 6, 4], 2], 5), ([[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], 4), ([[1], 1], 1), ([[-1, -1], 2], -1)],
))

P.append(dict(
    id="median-stream", title="Find Median from Data Stream", lc="find-median-from-data-stream", difficulty="Hard", pattern="p-heaps", priority=2,
    statement="""Design `MedianFinder` with `addNum(x)` and `findMedian()` (a float; average of the two middle values when the count is even).""",
    entry="MedianFinder", mode="exact",
    runner='''def __run__(ops, args):
    return run_ops(MedianFinder, ops, args)
''',
    starter='''class MedianFinder:
    def __init__(self):
        pass

    def addNum(self, num):
        pass

    def findMedian(self):
        pass
''',
    solution='''class MedianFinder:
    def __init__(self):
        self.lo = []  # max-heap (negated): smaller half
        self.hi = []  # min-heap: larger half

    def addNum(self, num):
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def findMedian(self):
        if len(self.lo) > len(self.hi):
            return float(-self.lo[0])
        return (-self.lo[0] + self.hi[0]) / 2
''',
    explain="Two heaps: a max-heap for the lower half and a min-heap for the upper half, balanced so the lower half has equal or one more. The median sits on the tops. add O(log n), find O(1).",
    hints=["You only ever need the middle one or two values.",
           "Split values into a lower half and an upper half.",
           "Max-heap for the lower half (negate values in Python), min-heap for the upper."],
    tests=[([["MedianFinder", "addNum", "addNum", "findMedian", "addNum", "findMedian"], [[], [1], [2], [], [3], []]], [None, None, None, 1.5, None, 2.0]),
           ([["MedianFinder", "addNum", "findMedian", "addNum", "findMedian", "addNum", "findMedian"], [[], [5], [], [-1], [], [10], []]], [None, None, 5.0, None, 2.0, None, 5.0])],
))

P.append(dict(
    id="last-stone-weight", title="Last Stone Weight", lc="last-stone-weight", difficulty="Easy", pattern="p-heaps", priority=1,
    statement="""Repeatedly smash the two heaviest stones. Equal weights both vanish; otherwise the heavier one keeps the difference. Return the last stone's weight, or 0.""",
    entry="last_stone_weight",
    starter='''def last_stone_weight(stones):
    pass
''',
    solution='''def last_stone_weight(stones):
    h = [-s for s in stones]
    heapq.heapify(h)
    while len(h) > 1:
        a, b = -heapq.heappop(h), -heapq.heappop(h)
        if a != b:
            heapq.heappush(h, -(a - b))
    return -h[0] if h else 0
''',
    explain="Max-heap (negate in Python). Pop two, push the difference if non-zero. O(n log n).",
    hints=["You repeatedly need the two largest values.",
           "Python's heapq is a min-heap; store negatives.",
           "Stop when one or zero stones remain."],
    tests=[([[2, 7, 4, 1, 8, 1]], 1), ([[1]], 1), ([[2, 2]], 0), ([[10, 4, 2, 10]], 2)],
))

P.append(dict(
    id="task-scheduler", title="Task Scheduler", lc="task-scheduler", difficulty="Medium", pattern="p-greedy", priority=2,
    statement="""Each letter in `tasks` is a 1-unit task. The same letter must be at least `n` units apart (idle slots allowed). Return the minimum total time.""",
    entry="least_interval",
    starter='''def least_interval(tasks, n):
    pass
''',
    solution='''def least_interval(tasks, n):
    counts = Counter(tasks).values()
    top = max(counts)
    tied = sum(1 for c in counts if c == top)
    return max(len(tasks), (top - 1) * (n + 1) + tied)
''',
    explain="The most frequent task sets the skeleton: (top−1) frames of size n+1, plus one slot per task tied for top. If there are enough other tasks to fill every gap, the answer is just len(tasks). O(n).",
    hints=["Which task forces the most idle time?",
           "Lay out the most frequent task with n gaps between copies.",
           "Answer = max(len(tasks), (max_count - 1) * (n + 1) + number_of_tasks_with_max_count)."],
    tests=[([["A", "A", "A", "B", "B", "B"], 2], 8), ([["A", "C", "A", "B", "D", "B"], 1], 6), ([["A", "A", "A", "B", "B", "B"], 3], 10), ([["A", "A", "A", "B", "B", "B"], 0], 6)],
))

P.append(dict(
    id="task-scheduler-ii", title="Task Scheduler II", lc="task-scheduler-ii", difficulty="Medium", pattern="p-arrays-hashing", priority=1,
    statement="""Tasks must run in the given order, one per day. After doing task type t, you must wait at least `space` days before doing type t again (you may take break days). Return the number of days needed.""",
    entry="task_scheduler_ii",
    starter='''def task_scheduler_ii(tasks, space):
    pass
''',
    solution='''def task_scheduler_ii(tasks, space):
    day = 0
    last = {}
    for t in tasks:
        day += 1
        if t in last and day - last[t] <= space:
            day = last[t] + space + 1
        last[t] = day
    return day
''',
    explain="Simulate with a map of 'last day this type ran'. If it's too soon, jump the day forward to last + space + 1. O(n).",
    hints=["Order is fixed, so just simulate day by day.",
           "Remember the last day each task type ran.",
           "Instead of adding breaks one by one, jump straight to the earliest allowed day."],
    tests=[([[1, 2, 1, 2, 3, 1], 3], 9), ([[5, 8, 8, 5], 2], 6), ([[1, 1, 1], 0], 3), ([[1], 5], 1)],
))

P.append(dict(
    id="number-of-islands", title="Number of Islands", lc="number-of-islands", difficulty="Medium", pattern="p-graphs", priority=1,
    statement="""`grid` is made of "1" (land) and "0" (water). Count the islands: groups of land connected up, down, left or right.""",
    entry="num_islands",
    starter='''def num_islands(grid):
    pass
''',
    solution='''def num_islands(grid):
    if not grid:
        return 0
    R, C = len(grid), len(grid[0])
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "1":
                count += 1
                stack = [(r, c)]
                grid[r][c] = "0"
                while stack:
                    i, j = stack.pop()
                    for x, y in ((i+1, j), (i-1, j), (i, j+1), (i, j-1)):
                        if 0 <= x < R and 0 <= y < C and grid[x][y] == "1":
                            grid[x][y] = "0"
                            stack.append((x, y))
    return count
''',
    explain="Scan cells; each unvisited land cell starts a new island, then flood-fill it (DFS/BFS) so it isn't counted again. O(R·C). Use an explicit stack to avoid recursion limits on big grids. Union-find also works.",
    hints=["Every time you find unvisited land, that's a new island.",
           "Flood-fill the whole island so you don't count it twice.",
           "Mark visited cells (e.g. set them to '0')."],
    tests=[([[["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]], 1),
           ([[["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]], 3),
           ([[["0"]]], 0), ([[["1", "0", "1"], ["0", "1", "0"], ["1", "0", "1"]]], 5)],
))

P.append(dict(
    id="rotting-oranges", title="Rotting Oranges", lc="rotting-oranges", difficulty="Medium", pattern="p-graphs", priority=2,
    statement="""0 = empty, 1 = fresh orange, 2 = rotten. Each minute, rotten oranges rot their fresh neighbours (up/down/left/right). Return the minutes until no fresh orange remains, or -1 if that never happens.""",
    entry="oranges_rotting",
    starter='''def oranges_rotting(grid):
    pass
''',
    solution='''def oranges_rotting(grid):
    R, C = len(grid), len(grid[0])
    q = deque()
    fresh = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == 2: q.append((r, c))
            elif grid[r][c] == 1: fresh += 1
    minutes = 0
    while q and fresh:
        for _ in range(len(q)):
            i, j = q.popleft()
            for x, y in ((i+1, j), (i-1, j), (i, j+1), (i, j-1)):
                if 0 <= x < R and 0 <= y < C and grid[x][y] == 1:
                    grid[x][y] = 2
                    fresh -= 1
                    q.append((x, y))
        minutes += 1
    return -1 if fresh else minutes
''',
    explain="Multi-source BFS: start the queue with every rotten orange at once; each BFS layer is one minute. Count fresh oranges to detect the unreachable case. O(R·C).",
    hints=["All rotten oranges spread at the same time.",
           "Put every rotten orange in the queue before starting BFS.",
           "One BFS level = one minute. Track how many fresh remain."],
    tests=[([[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], 4), ([[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], -1), ([[[0, 2]]], 0), ([[[1]]], -1)],
))

P.append(dict(
    id="course-schedule", title="Course Schedule", lc="course-schedule", difficulty="Medium", pattern="p-graphs", priority=2,
    statement="""There are `n` courses. Each pair `[a, b]` means you must take b before a. Return True if you can finish all courses (i.e. there's no cycle).""",
    entry="can_finish",
    starter='''def can_finish(n, prerequisites):
    pass
''',
    solution='''def can_finish(n, prerequisites):
    graph = defaultdict(list)
    indeg = [0] * n
    for a, b in prerequisites:
        graph[b].append(a)
        indeg[a] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    taken = 0
    while q:
        c = q.popleft()
        taken += 1
        for nxt in graph[c]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
    return taken == n
''',
    explain="Topological sort (Kahn's algorithm): repeatedly take courses with no remaining prerequisites. If some courses are never freed, there's a cycle. O(V + E). Same idea as scheduling DAG tasks in Airflow.",
    hints=["Model courses as a directed graph. What makes it impossible?",
           "Count incoming edges (prerequisites) per course.",
           "Kahn's algorithm: start with in-degree-0 courses; count how many you can take."],
    tests=[([2, [[1, 0]]], True), ([2, [[1, 0], [0, 1]]], False), ([3, []], True), ([4, [[1, 0], [2, 1], [3, 2], [1, 3]]], False), ([5, [[1, 4], [2, 4], [3, 1], [3, 2]]], True)],
))

P.append(dict(
    id="network-delay", title="Network Delay Time", lc="network-delay-time", difficulty="Medium", pattern="p-graphs", priority=2,
    statement="""`times[i] = [u, v, w]` is a directed edge from u to v taking w time. A signal starts at node `k` (nodes are 1..n). Return how long until every node has it, or -1 if some never do.""",
    entry="network_delay_time",
    starter='''def network_delay_time(times, n, k):
    pass
''',
    solution='''def network_delay_time(times, n, k):
    graph = defaultdict(list)
    for u, v, w in times:
        graph[u].append((v, w))
    dist = {}
    heap = [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if u in dist:
            continue
        dist[u] = d
        for v, w in graph[u]:
            if v not in dist:
                heapq.heappush(heap, (d + w, v))
    return max(dist.values()) if len(dist) == n else -1
''',
    explain="Dijkstra from k with a min-heap; the answer is the largest shortest distance. A node is final the first time it's popped. O(E log V).",
    hints=["You need the shortest time to each node; weights are non-negative.",
           "Dijkstra: always expand the closest unfinished node.",
           "Answer = max over all shortest distances (or -1 if any node is missing)."],
    tests=[([[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], 2), ([[[1, 2, 1]], 2, 1], 1), ([[[1, 2, 1]], 2, 2], -1), ([[[1, 2, 5], [1, 3, 1], [3, 2, 1]], 3, 1], 2)],
))

P.append(dict(
    id="subsets", title="Subsets", lc="subsets", difficulty="Medium", pattern="p-backtracking", priority=2,
    statement="""Return every subset of the distinct numbers in `nums` (including the empty set), in any order.""",
    entry="subsets", mode="unordered_deep",
    starter='''def subsets(nums):
    pass
''',
    solution='''def subsets(nums):
    out, path = [], []
    def go(i):
        if i == len(nums):
            out.append(path[:])
            return
        path.append(nums[i]); go(i + 1); path.pop()   # take it
        go(i + 1)                                       # skip it
    go(0)
    return out
''',
    explain="Each element is either in or out: a binary decision tree of depth n with 2^n leaves. Backtrack with one shared path and copy it at each leaf. O(n·2^n).",
    hints=["For each number there are two choices.",
           "Recurse on index i with 'take' and 'skip' branches.",
           "Append a copy of the path (path[:]) at the end."],
    tests=[([[1, 2, 3]], [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]), ([[0]], [[], [0]]), ([[]], [[]])],
))

P.append(dict(
    id="combination-sum", title="Combination Sum", lc="combination-sum", difficulty="Medium", pattern="p-backtracking", priority=2,
    statement="""Return every unique combination of `candidates` (distinct, positive) that sums to `target`. Each number can be reused any number of times.""",
    entry="combination_sum", mode="unordered_deep",
    starter='''def combination_sum(candidates, target):
    pass
''',
    solution='''def combination_sum(candidates, target):
    candidates.sort()
    out, path = [], []
    def go(start, remain):
        if remain == 0:
            out.append(path[:])
            return
        for i in range(start, len(candidates)):
            c = candidates[i]
            if c > remain:
                break
            path.append(c)
            go(i, remain - c)  # i, not i+1: reuse allowed
            path.pop()
    go(0, target)
    return out
''',
    explain="Backtrack with a start index so combinations come out in non-decreasing order (no duplicate orderings). Reuse by recursing with i, not i+1. Sorting lets you stop early.",
    hints=["How do you avoid [2,3] and [3,2] both appearing?",
           "Only allow choosing candidates at index >= the last choice.",
           "Recurse with the same index to allow reuse; prune when c > remaining."],
    tests=[([[2, 3, 6, 7], 7], [[2, 2, 3], [7]]), ([[2, 3, 5], 8], [[2, 2, 2, 2], [2, 3, 3], [3, 5]]), ([[2], 1], [])],
))

P.append(dict(
    id="restore-ip", title="Restore IP Addresses", lc="restore-ip-addresses", difficulty="Medium", pattern="p-backtracking", priority=1,
    statement="""Insert 3 dots into the digit string `s` to make every valid IPv4 address: four parts, each 0–255, no leading zeros (except "0" itself). Return them in any order.""",
    entry="restore_ip_addresses", mode="unordered",
    starter='''def restore_ip_addresses(s):
    pass
''',
    solution='''def restore_ip_addresses(s):
    out, parts = [], []
    def go(i):
        if len(parts) == 4:
            if i == len(s):
                out.append(".".join(parts))
            return
        for L in (1, 2, 3):
            seg = s[i:i + L]
            if len(seg) < L:
                break
            if (seg[0] == "0" and L > 1) or int(seg) > 255:
                continue
            parts.append(seg)
            go(i + L)
            parts.pop()
    go(0)
    return out
''',
    explain="Backtrack over segment lengths 1–3, skipping invalid segments (leading zero, > 255). Stop at four parts and accept only if all digits are used. At most 3^4 paths: effectively O(1).",
    hints=["Each part is 1 to 3 digits long. Try each length.",
           "Reject leading zeros like '01' and values over 255.",
           "Accept only when you have exactly 4 parts AND used every digit."],
    tests=[(["25525511135"], ["255.255.11.135", "255.255.111.35"]), (["0000"], ["0.0.0.0"]),
           (["101023"], ["1.0.10.23", "1.0.102.3", "10.1.0.23", "10.10.2.3", "101.0.2.3"]), (["1111111111111"], [])],
))

P.append(dict(
    id="generate-parentheses", title="Generate Parentheses", lc="generate-parentheses", difficulty="Medium", pattern="p-backtracking", priority=1,
    statement="""Return every well-formed string of `n` pairs of parentheses, in any order.""",
    entry="generate_parenthesis", mode="unordered",
    starter='''def generate_parenthesis(n):
    pass
''',
    solution='''def generate_parenthesis(n):
    out = []
    def go(s, opened, closed):
        if len(s) == 2 * n:
            out.append(s)
            return
        if opened < n:
            go(s + "(", opened + 1, closed)
        if closed < opened:
            go(s + ")", opened, closed + 1)
    go("", 0, 0)
    return out
''',
    explain="Build left to right. You may add '(' while fewer than n are open, and ')' only while closes < opens. That rule generates only valid strings. Count is the Catalan number.",
    hints=["Generate only valid strings instead of filtering all 2^(2n).",
           "Track how many '(' and ')' you've used.",
           "Add ')' only if it wouldn't close more than you've opened."],
    tests=[([3], ["((()))", "(()())", "(())()", "()(())", "()()()"]), ([1], ["()"]), ([2], ["(())", "()()"])],
))
