@@@ id=p-arrays-hashing | title=Arrays & hashing | problems=two-sum,group-anagrams,longest-consecutive,task-scheduler-ii
## TLDR
- A **dict/set** turns "have I seen X?" from O(n) into O(1). That's the most common speed-up in interviews.
- Use it to **find a partner** (Two Sum), **group by a key** (anagrams), or **count** (Counter).
- Pick the key carefully: sorted word, letter-count tuple, `(row, col)`, `value - target`.
- Cost: O(n) extra memory. Say it when you state complexity.
- Signal: brute force is "for each item, scan the others". Replace the inner scan with a lookup.

## Deep dive
### The core move
```python
seen = {}
for i, x in enumerate(nums):
    if need(x) in seen:      # O(1) instead of scanning
        ...
    seen[x] = i
```
Ask "what would I need to already know to answer this item instantly?" and store exactly that.

### Choosing a key
| Problem | Key |
|---|---|
| Two Sum | the value, to find `target - x` |
| Group anagrams | sorted word, or a 26-count tuple |
| Longest consecutive | the set of values (check `x - 1` to find run starts) |
| Grid problems | `(r, c)` tuples |
| Prefix sums | the running sum |

Keys must be hashable: tuples, not lists.

### Counter and defaultdict
```python
from collections import Counter, defaultdict
Counter("banana")           # {'a': 3, 'n': 2, 'b': 1}
groups = defaultdict(list)  # no KeyError on first append
```

### Pitfalls
- Inserting before checking (Two Sum would pair x with itself).
- Using a list as a dict key (TypeError). Convert to tuple.
- Forgetting that hash maps are O(1) on average, O(n) worst case. Mention it only if asked.

@@@ id=p-two-pointers | title=Two pointers | problems=container-water,three-sum,trapping-rain-water,maximize-greatness,sort-colors,string-compression
## TLDR
- Two indexes move through the data instead of a nested loop: **O(n) instead of O(n²)**.
- **Opposite ends** (sorted arrays, containers): move the pointer that can't possibly do better.
- **Same direction** (read/write, fast/slow): one scans, one writes or lags.
- Usually needs **sorted** input or a clear reason one side can be discarded.
- Say the invariant out loud: "everything left of `l` is already handled."

## Deep dive
### Opposite ends
```python
l, r = 0, len(a) - 1
while l < r:
    s = a[l] + a[r]
    if s == target: ...
    elif s < target: l += 1   # need bigger
    else: r -= 1              # need smaller
```
Works because the array is sorted: moving `l` right can only increase the sum.

For **Container With Most Water**, the shorter line limits the area, so moving the taller line can never help. Always justify why a move is safe.

### Read/write pointers (in-place)
```python
write = 0
for read in range(len(a)):
    if keep(a[read]):
        a[write] = a[read]
        write += 1
```
Used by Move Zeroes, Remove Duplicates, String Compression.

### Three-way partition (Dutch flag)
Three pointers (`lo`, `i`, `hi`) split the array into `<`, `=`, `>` regions in one pass. When you swap with `hi`, don't advance `i`: the incoming value hasn't been checked.

### k-Sum
3Sum = sort + fix one value + two-pointer pair. 4Sum = fix two values. Skip duplicates by comparing with the previous value.

### Pitfalls
- Off-by-one: `l < r` vs `l <= r`.
- Forgetting to skip duplicates, which gives repeated triplets.
- Using two pointers on unsorted data without a reason it's safe.

@@@ id=p-sliding-window | title=Sliding window | problems=longest-substring-no-repeat,char-replacement,min-window-substring
## TLDR
- For **contiguous** subarrays/substrings that satisfy a condition: longest, shortest, count.
- **Grow** the right edge every step; **shrink** the left edge while the window breaks the rule.
- Keep window state in a Counter or dict so each step is O(1). Each index enters and leaves once: **O(n)**.
- Fixed-size windows: add the new item, drop the item that fell off.
- It breaks with **negative numbers** for sum conditions. Use prefix sums there.

## Deep dive
### The template (variable size)
```python
left = 0
state = Counter()
best = 0
for right, x in enumerate(s):
    state[x] += 1                     # 1. add right
    while window_is_invalid(state):   # 2. shrink until valid
        state[s[left]] -= 1
        left += 1
    best = max(best, right - left + 1)  # 3. record
```
For **shortest** windows, flip it: shrink while the window is *valid*, recording the best each time.

### Keeping the check O(1)
- "No repeats": map char → last index, jump `left` past the repeat.
- "Covers t": track a single `missing` count instead of comparing two Counters.
- "At most k replacements": `length - max_count <= k`.

### Fixed-size window
```python
total = sum(a[:k])
for i in range(k, len(a)):
    total += a[i] - a[i - k]
```

### Monotonic deque (Sliding Window Maximum)
Keep indices in a deque with decreasing values; pop from the back while the new value is bigger, and pop from the front when the index leaves the window. The front is always the max. O(n).

### When not to use it
If shrinking the window doesn't reliably fix the condition (negatives in sums), the window idea fails. Use **prefix sums + hash map** instead (Subarray Sum Equals K).

@@@ id=p-prefix-sum | title=Prefix sums | problems=subarray-sum-k,product-except-self
## TLDR
- `prefix[i]` = sum of the first i items. Any slice sum is `prefix[j] - prefix[i]`: **O(1) per range query**.
- **Count slices with sum k:** keep a Counter of prefix sums seen; look up `running - k`. Works with negatives.
- Same idea works for products (left and right products), XOR, and counts.
- Start the Counter with `{0: 1}` so slices starting at index 0 are counted.
- 2D version: prefix over a matrix gives any rectangle sum in O(1).

## Deep dive
### Range sums
```python
prefix = [0]
for x in nums:
    prefix.append(prefix[-1] + x)
# sum of nums[i:j] = prefix[j] - prefix[i]
```

### Counting subarrays with a target sum
```python
seen = Counter({0: 1})
running = count = 0
for x in nums:
    running += x
    count += seen[running - k]
    seen[running] += 1
```
Why it works: a slice ending here sums to k exactly when an earlier prefix equals `running - k`.

### Left/right products
Product of Array Except Self is two prefix passes: products to the left, then multiply by products to the right.

### XOR prefixes
XOR undoes itself, so `pref[i] ^ pref[i-1] = arr[i]`, and `pref[j] ^ pref[i]` is the XOR of a range.

### Variants to recognize
- "Subarray sum divisible by k": key = `running % k`.
- "Equal number of 0s and 1s": map 0 → −1, then look for a prefix seen before (sum 0).
- "Number of Ways to Split Array": compare a prefix with `total - prefix`.

@@@ id=p-stack | title=Stacks & monotonic stacks | problems=valid-parentheses,daily-temperatures,decode-string,asteroid-collision
## TLDR
- A **stack** handles anything nested or "most recent first": brackets, undo, parsing, DFS.
- A **monotonic stack** keeps values in increasing or decreasing order. It answers **"next greater/smaller element"** for every item in O(n).
- Pattern: while the new item beats the top, pop and resolve the top's answer.
- Store **indices**, not values, when you need distances.
- Each item is pushed and popped once, so the total is O(n) even with a while loop inside.

## Deep dive
### Matching and nesting
Push openers; on a closer, pop and check. For Decode String, push the context (`text so far`, `repeat count`) on `[` and combine on `]`.

### Next greater element
```python
ans = [-1] * n
stack = []                  # indices, values decreasing
for i, x in enumerate(a):
    while stack and a[stack[-1]] < x:
        ans[stack.pop()] = x    # x is the next greater for that index
    stack.append(i)
```
- For "days until warmer", store `i - j` instead of `x`.
- For a circular array (Next Greater Element II), loop `2n` times using `i % n`.

### Largest Rectangle in Histogram
Keep an increasing stack of bar indices. When a shorter bar arrives, pop: the popped bar's rectangle spans from the new stack top + 1 to i − 1. Append a 0-height bar at the end to flush the stack.

### Simulation
Asteroid Collision and Simplify Path are "stack as the current state" problems. Decide carefully which pairs interact (only a left-mover meeting a right-mover on top).

@@@ id=p-binary-search | title=Binary search (including on the answer) | problems=search-rotated,koko-bananas,find-peak
## TLDR
- Halves the search space each step: **O(log n)**. Needs something **monotonic**: sorted data or a yes/no check that flips once.
- **On an array:** find a target, the first/last position, an insertion point (`bisect`).
- **On the answer:** "smallest speed/capacity/days such that it works". Binary search the value and check it in O(n).
- Use one template consistently. `lo < hi` with `hi = mid` or `lo = mid + 1` avoids infinite loops.
- Rotated arrays: one half is always sorted. Decide which, then check whether the target is in it.

## Deep dive
### The template I recommend
```python
lo, hi = low_bound, high_bound
while lo < hi:
    mid = (lo + hi) // 2
    if ok(mid):     # mid works -> answer is mid or smaller
        hi = mid
    else:
        lo = mid + 1
return lo           # smallest value where ok() is True
```
This finds the **first True** in a False…False True…True sequence. Most binary search problems reduce to it.

### Binary search on the answer
Koko: `ok(k)` = "can she finish within h hours at speed k?" If k works, k+1 works too, so the checks are monotonic. Range is 1..max(piles). Total O(n log max).
Same shape: ship packages within D days, split array largest sum, minimum days to make bouquets.

### Python helpers
```python
import bisect
bisect.bisect_left(a, x)   # first index with a[i] >= x
bisect.bisect_right(a, x)  # first index with a[i] > x
```

### Peak finding
Not sorted, but there's still a direction: if `a[mid] < a[mid+1]` you're going uphill, so a peak exists to the right.

### Pitfalls
- `while lo <= hi` with `hi = mid` loops forever. Match your loop condition to your updates.
- Overflow isn't a concern in Python, but mention `lo + (hi - lo) // 2` if they ask about Java/C++.

@@@ id=p-linked-list | title=Linked lists | problems=reverse-list,rotate-list,add-two-numbers,reorder-list,copy-random-list,find-duplicate
## TLDR
- Use a **dummy head** node so you never special-case the first node.
- **Fast/slow pointers** find the middle, detect cycles, and find the cycle start (Floyd).
- **Reversal** is three pointers: `prev`, `cur`, `next`. Know it cold.
- Many medium problems are combinations: find middle + reverse + merge (Reorder List, Palindrome List).
- Draw the boxes and arrows before you change pointers. Save `next` before you overwrite it.

## Deep dive
### Reverse
```python
prev = None
while cur:
    nxt = cur.next
    cur.next = prev
    prev, cur = cur, nxt
return prev
```
Reversing a sub-range (Reverse Linked List II) is the same with a fixed node before the range.

### Middle and cycles
```python
slow = fast = head
while fast and fast.next:
    slow, fast = slow.next, fast.next.next
```
- Middle: `slow` when the loop ends.
- Cycle: `slow is fast` at some point.
- Cycle start: after they meet, reset one to head; step both by one; they meet at the start. **Find the Duplicate Number** is this trick on an array (i → nums[i]).

### Dummy head
```python
dummy = cur = ListNode()
...  # append with cur.next = node; cur = cur.next
return dummy.next
```

### Deep copy with extra pointers
For Copy List with Random Pointer, map old → new in a dict (two passes), or interleave copies (A → A' → B → B') for O(1) extra space.

### Pitfalls
- Losing the rest of the list by overwriting `next` too early.
- Not cutting the list (`slow.next = None`) when splitting, which creates a cycle.

@@@ id=p-trees | title=Trees: DFS & BFS | problems=level-order,validate-bst,lca-binary-tree,diameter-tree,serialize-tree
## TLDR
- **DFS (recursion)** for anything computed from children: height, diameter, path sums, validation.
- **BFS (queue)** for anything about levels: level order, right side view, minimum depth.
- Pattern for DFS: decide **what the function returns** upward and **what global answer** you update on the way.
- BST problems: pass down **(low, high)** bounds, or use the fact that in-order traversal is sorted.
- Serialize with pre-order plus null markers; rebuild with an iterator.

## Deep dive
### Return up, update global
```python
best = 0
def depth(node):
    nonlocal best
    if not node: return 0
    l, r = depth(node.left), depth(node.right)
    best = max(best, l + r)     # answer that "bends" here
    return 1 + max(l, r)        # what the parent needs
```
Diameter, maximum path sum and balanced-tree checks all use this shape.

### BFS by level
```python
q = deque([root])
while q:
    for _ in range(len(q)):   # exactly one level
        node = q.popleft()
        ...
```

### BSTs
- Valid BST: every node must fit inside a range from its ancestors, not just beat its children.
- LCA in a BST: walk down; if both values are smaller go left, both bigger go right, else you're at the split.
- k-th smallest: in-order traversal, stop at k.

### LCA in a general binary tree
Return the node if it's p or q. If both subtrees return something, the current node is the LCA.

### Recursion depth
Python's default limit is ~1000. For deep skewed trees, mention an iterative version with an explicit stack.

@@@ id=p-heaps | title=Heaps & top-k | problems=top-k-frequent,kth-largest,median-stream,last-stone-weight,merge-k-lists
## TLDR
- A heap gives the **smallest item in O(1)** and push/pop in **O(log n)**. Python's `heapq` is a **min-heap**; negate values for a max-heap.
- **Top k largest:** keep a size-k *min*-heap. O(n log k).
- **Merge k sorted things:** heap of the current head of each.
- **Running median:** two heaps (max-heap lower half, min-heap upper half).
- Push tuples `(priority, tiebreak, item)` so items are never compared directly.

## Deep dive
### heapq basics
```python
import heapq
h = []
heapq.heappush(h, (dist, node))
d, node = heapq.heappop(h)
heapq.heapify(lst)            # O(n)
heapq.nlargest(k, nums)       # fine in practice
```

### Top k
Keep k items. When the heap grows past k, pop the smallest. What remains is the k largest, and `h[0]` is the k-th largest. If frequencies are bounded by n, **bucket sort** gives O(n).

### Two heaps for the median
- `lo`: max-heap (store negatives) with the smaller half.
- `hi`: min-heap with the larger half.
- Push into `lo`, move its max to `hi`, rebalance so `lo` has equal or one more.

### Scheduling with heaps
- Meeting Rooms II: min-heap of end times.
- Task Scheduler: max-heap of remaining counts plus a cooldown queue (or the counting formula).
- Maximum events attended: sort by start, heap of end days.

### Quickselect
Average O(n) for the k-th element, worst case O(n²). Mention it as the alternative to a heap; implement a heap unless asked.

@@@ id=p-graphs | title=Graphs: BFS, DFS, topological sort, Dijkstra, union-find | problems=number-of-islands,rotting-oranges,course-schedule,network-delay
## TLDR
- Build an **adjacency list** (`defaultdict(list)`) first. Grids are graphs with 4 neighbours.
- **BFS** = shortest path in unweighted graphs, and "minutes until" problems (multi-source BFS).
- **DFS** = connectivity, counting components, flood fill, cycle detection.
- **Topological sort** (Kahn's: in-degree 0 first) = dependency order; if you can't take every node, there's a cycle.
- **Dijkstra** (heap) = shortest path with non-negative weights. **Union-find** = dynamic connectivity, counting components.

## Deep dive
### Grid DFS (iterative)
```python
for x, y in ((i+1, j), (i-1, j), (i, j+1), (i, j-1)):
    if 0 <= x < R and 0 <= y < C and grid[x][y] == "1":
        grid[x][y] = "0"; stack.append((x, y))
```
Mark visited **when you push**, not when you pop, to avoid duplicates.

### Multi-source BFS
Rotting Oranges, "distance to nearest gate": start the queue with **all** sources; each BFS level is one time step.

### Topological sort (Kahn)
```python
indeg = [0] * n
for a, b in edges: graph[b].append(a); indeg[a] += 1
q = deque(i for i in range(n) if indeg[i] == 0)
order = []
while q:
    u = q.popleft(); order.append(u)
    for v in graph[u]:
        indeg[v] -= 1
        if indeg[v] == 0: q.append(v)
# len(order) < n  -> cycle
```
This is exactly how Airflow decides task order.

### Dijkstra
```python
dist = {}
h = [(0, src)]
while h:
    d, u = heapq.heappop(h)
    if u in dist: continue
    dist[u] = d
    for v, w in graph[u]:
        if v not in dist: heapq.heappush(h, (d + w, v))
```

### Union-find
```python
parent = list(range(n))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]; x = parent[x]
    return x
def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb: return False
    parent[ra] = rb; return True
```
Count components = n − successful unions.

@@@ id=p-intervals | title=Intervals | problems=merge-intervals,meeting-rooms-ii,insert-interval
## TLDR
- **Sort by start** first, almost always.
- **Merge:** compare each interval with the last merged one; overlap if `start <= last_end`.
- **How many overlap at once** (rooms, CPUs): min-heap of end times, or sweep over sorted starts and ends.
- **Insert into sorted intervals:** copy before, merge overlapping, copy after. O(n).
- Agree on whether touching intervals (`[1,2]`, `[2,3]`) overlap. It changes `<` vs `<=`.

## Deep dive
### Merge
```python
out = []
for s, e in sorted(intervals):
    if out and s <= out[-1][1]:
        out[-1][1] = max(out[-1][1], e)
    else:
        out.append([s, e])
```
Sessionizing events (group clicks with gaps under 30 minutes) is the same code with `s - last_end <= gap`.

### Sweep line
```python
events = sorted([(s, 1) for s, e in iv] + [(e, -1) for s, e in iv])
cur = best = 0
for _, delta in events:
    cur += delta; best = max(best, cur)
```
Sorting `(time, -1)` before `(time, +1)` means an end frees a room for a start at the same time.

### Non-overlapping (greedy)
"Remove the fewest intervals so the rest don't overlap": sort by **end**, keep intervals that start after the last kept end.

### Data engineering link
Late-arriving events, sessionization and SCD Type 2 validity ranges (`valid_from`, `valid_to`) are all interval reasoning.

@@@ id=p-backtracking | title=Backtracking | problems=subsets,combination-sum,restore-ip,generate-parentheses
## TLDR
- Explore a **decision tree**: choose, recurse, un-choose. Use one shared `path` list and copy it at the leaves.
- **Subsets:** take or skip each item. **Combinations:** loop from a `start` index. **Permutations:** track `used`.
- **Prune early**: stop branches that can't succeed (sum too big, invalid segment).
- Avoid duplicate results by sorting and skipping equal neighbours at the same depth.
- Cost is usually exponential. Say so, and say what pruning saves.

## Deep dive
### Template
```python
out, path = [], []
def go(start, state):
    if done(state):
        out.append(path[:]); return
    for i in range(start, len(choices)):
        if not valid(choices[i], state): continue
        path.append(choices[i])
        go(i + 1, new_state)     # i (not i+1) if reuse is allowed
        path.pop()
go(0, initial)
```

### Which variant?
| Problem | Loop shape |
|---|---|
| Subsets | take/skip, or loop from start and record every node |
| Combination Sum (reuse) | recurse with `i` |
| Combinations without reuse | recurse with `i + 1` |
| Permutations | loop over all, skip `used[i]` |
| With duplicates | sort, then `if i > start and a[i] == a[i-1]: continue` |

### Constraint problems
Restore IP, Generate Parentheses, Word Search, N-Queens: the work is in `valid()`. For parentheses, the rule "close only if closes < opens" means you only ever generate valid strings.

### Word Search tip
Mark the cell as visited by changing it in place (`board[r][c] = "#"`) and restore it after recursing.

@@@ id=p-dp | title=Dynamic programming | problems=climbing-stairs,house-robber,coin-change,lis,word-break,max-subarray,lcs,unique-paths
## TLDR
- DP = recursion with overlapping subproblems, solved once each. Ask: **what is the state?** and **what choices lead to it?**
- Write the recurrence in words first: "best up to i = max(skip i, take i + best up to i−2)".
- **Top-down** (`@lru_cache`) is fastest to write; **bottom-up** is easier to optimize for space.
- Common shapes: 1D over an array (robber, stairs), 2D over two strings (LCS, edit distance), knapsack/coins over an amount, grids.
- Often only the last row or last two values are needed, so space drops to O(n) or O(1).

## Deep dive
### A 4-step method
1. **State:** what do I need to know to answer a smaller version? (`i`, or `(i, j)`, or `amount`.)
2. **Recurrence:** how does the answer for this state depend on smaller states?
3. **Base cases:** the smallest states (empty string, amount 0).
4. **Order:** compute states so dependencies are ready (left to right, top to bottom).

### Top-down
```python
from functools import lru_cache
@lru_cache(None)
def best(i):
    if i >= n: return 0
    return max(best(i + 1), nums[i] + best(i + 2))
```

### The families
| Family | Example | Recurrence |
|---|---|---|
| Fibonacci-like | Climbing Stairs | `f(i) = f(i-1) + f(i-2)` |
| Take/skip | House Robber | `max(f(i-1), f(i-2) + x)` |
| Unbounded knapsack | Coin Change | `min over c of f(a-c) + 1` |
| Prefix split | Word Break | `ok[i] = any(ok[j] and s[j:i] in words)` |
| Two sequences | LCS, Edit Distance | match → diagonal + 1; else max/min of neighbours |
| Grid | Unique Paths, Min Path Sum | from top + from left |
| Kadane | Maximum Subarray | `cur = max(x, cur + x)` |

### LIS in O(n log n)
Keep `tails[k]` = smallest tail of an increasing subsequence of length k+1; `bisect_left` each number into it.

### Greedy vs DP
If a simple local rule can be proven optimal (Jump Game, Best Time to Buy/Sell), greedy wins. If you can find a counterexample for greedy (coins [1,3,4], amount 6), it's DP.

@@@ id=p-greedy | title=Greedy | problems=best-time-stock,jump-game,task-scheduler,maximize-greatness
## TLDR
- Make the **locally best choice** and never undo it. Fast and simple, but only correct when you can argue it.
- Classic signals: "minimum number of…", "maximum number of non-overlapping…", single pass with a running best.
- Common forms: **running min/max** (stock), **farthest reach** (jump game), **sort then pair** (greatness, assign cookies), **interval scheduling by end time**.
- Prove it with an **exchange argument**: swapping any optimal answer's choice for the greedy choice doesn't make it worse.
- If you can find a counterexample, switch to DP.

## Deep dive
### Running best
```python
low, best = inf, 0
for p in prices:
    low = min(low, p)
    best = max(best, p - low)
```

### Farthest reach
Jump Game: track the farthest index reachable; fail if you stand beyond it. Jump Game II (fewest jumps): BFS by "levels" of reach.

### Sort then match
Maximize Greatness: sort, and beat each smallest value with the smallest bigger value. Two pointers over the sorted list.

### Counting formulas
Task Scheduler: the most frequent task builds the frame `(max_count - 1) * (n + 1) + ties`; the answer is the max of that and the task count.

### How to defend greedy in an interview
"Suppose an optimal solution picks something else first. If I swap in my greedy choice, the rest still works and the result is no worse. So greedy is optimal." One or two sentences is enough.

@@@ id=p-bits | title=Bit manipulation | problems=missing-number,reverse-bits,prefix-xor,min-ops-reduce-int
## TLDR
- `x & 1` = lowest bit. `x >> 1` = drop it. `x & (x - 1)` = clear the lowest set bit. `x & -x` = isolate it.
- **XOR**: `a ^ a = 0`, `a ^ 0 = a`, order doesn't matter. Pairs cancel, so XOR finds the odd one out.
- Power of two: `x > 0 and x & (x - 1) == 0`.
- Count set bits: `bin(x).count("1")` or loop `x &= x - 1`.
- Python ints are unbounded. For 32-bit problems, mask with `& 0xFFFFFFFF` and loop exactly 32 times.

## Deep dive
### Cheat sheet
| Goal | Code |
|---|---|
| test bit i | `(x >> i) & 1` |
| set bit i | `x | (1 << i)` |
| clear bit i | `x & ~(1 << i)` |
| lowest set bit | `x & -x` |
| clear lowest set bit | `x & (x - 1)` |

### XOR tricks
- Missing Number: XOR all indices and values; the missing one survives.
- Single Number: XOR everything.
- Prefix XOR: `pref[i] ^ pref[i-1] = arr[i]`.

### Counting Bits (DP + bits)
`bits[i] = bits[i >> 1] + (i & 1)`.

### Minimum operations with powers of two
Look at the lowest two bits: `…01` costs one subtraction; `…11` (a run of ones) is cheaper to clear by adding 1.

### Why it shows up
Hardware- and systems-adjacent teams like questions that check you're comfortable with binary representation. They're usually easy if you know the cheat sheet.

@@@ id=p-design | title=Design-a-class problems (LRU & friends) | problems=lru-cache,lfu-cache,min-stack,circular-queue,insert-delete-getrandom,dot-product-sparse
## TLDR
- These test **combining data structures** to hit O(1) per operation.
- **LRU cache:** hash map + doubly linked list (recency order). One of the most frequently asked problems anywhere.
- **LFU cache:** hash maps for value and frequency + an ordered bucket per frequency + a `min_freq` pointer.
- **Min stack:** store `(value, min_so_far)`. **Circular queue:** array + head + size.
- **Insert/Delete/GetRandom:** list + value→index map; delete by swapping with the last element.

## Deep dive
### LRU from scratch
- `map: key -> node`, list ordered most-recent → least-recent.
- Sentinel `head` and `tail` nodes remove all edge cases.
- `get`: move the node to the front. `put`: insert at the front; if over capacity, remove `tail.prev` and delete its key from the map (so the node must store its key).
- Mention `OrderedDict.move_to_end` as the Python shortcut, but be ready to write the linked list.

### LFU
- `val[key]`, `freq[key]`, `buckets[f] = OrderedDict` of keys with that frequency, in LRU order.
- On use: move the key from bucket f to f+1; if bucket f empties and f was the minimum, min += 1.
- On insert of a new key: min_freq = 1.

### Talk about concurrency
Interviewers at infra teams often ask "what if many threads call this?" Answers: one lock around operations (simple), lock striping / sharded caches (scale), or a lock-free design (only if you know it). Mention that Redis is single-threaded per shard for exactly this reason.

### Hit Counter / Logger Rate Limiter
Queue of timestamps (drop those older than the window) or a fixed array of 300 buckets keyed by `t % 300`. Both are small rate-limiter designs.
