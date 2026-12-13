# Dynamic programming, greedy, bit manipulation, strings.
P = []

P.append(dict(
    id="climbing-stairs", title="Climbing Stairs", lc="climbing-stairs", difficulty="Easy", pattern="p-dp", priority=2,
    statement="""You climb `n` steps, 1 or 2 at a time. How many distinct ways can you reach the top?""",
    entry="climb_stairs",
    starter='''def climb_stairs(n):
    pass
''',
    solution='''def climb_stairs(n):
    a, b = 1, 1  # ways to reach step i-2, i-1
    for _ in range(n - 1):
        a, b = b, a + b
    return b
''',
    explain="ways(i) = ways(i−1) + ways(i−2): Fibonacci. Two variables are enough. O(n) time, O(1) space.",
    hints=["How can you arrive at step i?", "From i−1 or i−2, so add those counts.", "You only need the last two values."],
    tests=[([2], 2), ([3], 3), ([1], 1), ([5], 8), ([10], 89)],
))

P.append(dict(
    id="house-robber", title="House Robber", lc="house-robber", difficulty="Medium", pattern="p-dp", priority=2,
    statement="""Houses in a row hold `nums[i]` money. You can't take from two neighbouring houses. Return the most you can take.""",
    entry="rob",
    starter='''def rob(nums):
    pass
''',
    solution='''def rob(nums):
    take = skip = 0
    for x in nums:
        take, skip = skip + x, max(take, skip)
    return max(take, skip)
''',
    explain="At each house: take it (best so far without the previous house + x) or skip it (best so far either way). Two running values. O(n), O(1).",
    hints=["Decide house by house: take or skip.",
           "If you take house i you must have skipped i−1.",
           "best(i) = max(best(i−1), best(i−2) + nums[i])."],
    tests=[([[1, 2, 3, 1]], 4), ([[2, 7, 9, 3, 1]], 12), ([[]], 0), ([[5]], 5), ([[2, 1, 1, 2]], 4)],
))

P.append(dict(
    id="coin-change", title="Coin Change", lc="coin-change", difficulty="Medium", pattern="p-dp", priority=2,
    statement="""Return the fewest coins (unlimited supply of each value in `coins`) that add up to `amount`, or -1 if impossible.""",
    entry="coin_change",
    starter='''def coin_change(coins, amount):
    pass
''',
    solution='''def coin_change(coins, amount):
    INF = amount + 1
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != INF else -1
''',
    explain="dp[a] = fewest coins for amount a = 1 + min(dp[a − c]). Bottom-up from 0. Greedy (biggest coin first) fails for coins like [1, 3, 4] and 6. O(amount × coins).",
    hints=["Greedy fails: try coins [1,3,4], amount 6.",
           "Let dp[a] be the answer for amount a.",
           "dp[a] = min over coins c of dp[a − c] + 1."],
    tests=[([[1, 2, 5], 11], 3), ([[2], 3], -1), ([[1], 0], 0), ([[1, 3, 4], 6], 2), ([[186, 419, 83, 408], 6249], 20)],
))

P.append(dict(
    id="lis", title="Longest Increasing Subsequence", lc="longest-increasing-subsequence", difficulty="Medium", pattern="p-dp", priority=2,
    statement="""Return the length of the longest strictly increasing subsequence (not necessarily contiguous) of `nums`. Can you do O(n log n)?""",
    entry="length_of_lis",
    starter='''def length_of_lis(nums):
    pass
''',
    solution='''def length_of_lis(nums):
    tails = []  # tails[i] = smallest tail of an increasing run of length i+1
    for x in nums:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
''',
    explain="O(n^2) DP: lis[i] = 1 + max(lis[j]) for j < i with nums[j] < nums[i]. Faster: keep the smallest possible tail for each length and binary-search where x goes. O(n log n).",
    hints=["Start with O(n^2): best length ending at each index.",
           "For speed, think about the smallest tail value for each run length.",
           "bisect_left into that tails list; replace or append."],
    tests=[([[10, 9, 2, 5, 3, 7, 101, 18]], 4), ([[0, 1, 0, 3, 2, 3]], 4), ([[7, 7, 7, 7]], 1), ([[]], 0), ([[4, 10, 4, 3, 8, 9]], 3)],
))

P.append(dict(
    id="word-break", title="Word Break", lc="word-break", difficulty="Medium", pattern="p-dp", priority=2,
    statement="""Can `s` be split into a sequence of words from `words`? Words can be reused.""",
    entry="word_break",
    starter='''def word_break(s, words):
    pass
''',
    solution='''def word_break(s, words):
    wordset = set(words)
    lens = {len(w) for w in wordset}
    ok = [True] + [False] * len(s)  # ok[i]: s[:i] can be split
    for i in range(1, len(s) + 1):
        ok[i] = any(L <= i and ok[i - L] and s[i - L:i] in wordset for L in lens)
    return ok[len(s)]
''',
    explain="ok[i] is True if some word ends at i and ok[i − len(word)] is True. Only try lengths that exist in the dictionary. O(n × distinct word lengths).",
    hints=["Plain recursion re-checks the same suffixes many times.",
           "ok[i] = can the first i characters be split?",
           "ok[i] is true if ok[j] is true and s[j:i] is a word."],
    tests=[(["leetcode", ["leet", "code"]], True), (["applepenapple", ["apple", "pen"]], True), (["catsandog", ["cats", "dog", "sand", "and", "cat"]], False), (["", ["a"]], True), (["aaaaaaab", ["a", "aa", "aaa"]], False)],
))

P.append(dict(
    id="max-subarray", title="Maximum Subarray", lc="maximum-subarray", difficulty="Medium", pattern="p-dp", priority=1,
    statement="""Return the largest sum of any non-empty contiguous slice of `nums`.""",
    entry="max_sub_array",
    starter='''def max_sub_array(nums):
    pass
''',
    solution='''def max_sub_array(nums):
    best = cur = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best
''',
    explain="Kadane: the best slice ending here either extends the previous one or starts fresh at x. Track the overall best. O(n). All-negative input returns the largest single number.",
    hints=["What's the best slice that ends exactly at index i?",
           "Either extend the previous best slice or start over at nums[i].",
           "Keep a global maximum; start from nums[0] so all-negative input works."],
    tests=[([[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6), ([[1]], 1), ([[5, 4, -1, 7, 8]], 23), ([[-3, -1, -2]], -1)],
))

P.append(dict(
    id="lcs", title="Longest Common Subsequence", lc="longest-common-subsequence", difficulty="Medium", pattern="p-dp", priority=2,
    statement="""Return the length of the longest subsequence (order kept, gaps allowed) shared by `a` and `b`.""",
    entry="longest_common_subsequence",
    starter='''def longest_common_subsequence(a, b):
    pass
''',
    solution='''def longest_common_subsequence(a, b):
    prev = [0] * (len(b) + 1)
    for ch in a:
        cur = [0]
        for j, bj in enumerate(b):
            cur.append(prev[j] + 1 if ch == bj else max(prev[j + 1], cur[j]))
        prev = cur
    return prev[-1]
''',
    explain="2D DP: if the characters match, 1 + diagonal; else max(up, left). Only the previous row is needed. O(m·n) time, O(n) space.",
    hints=["Compare the last characters of the two prefixes.",
           "Match → 1 + LCS of both prefixes shortened. No match → best of dropping one character.",
           "Fill a (m+1) x (n+1) table; one row is enough."],
    tests=[(["abcde", "ace"], 3), (["abc", "abc"], 3), (["abc", "def"], 0), (["bsbininm", "jmjkbkjkv"], 1), (["", "a"], 0)],
))

P.append(dict(
    id="unique-paths", title="Unique Paths", lc="unique-paths", difficulty="Medium", pattern="p-dp", priority=1,
    statement="""A robot starts at the top-left of an `m × n` grid and moves only right or down. How many paths reach the bottom-right?""",
    entry="unique_paths",
    starter='''def unique_paths(m, n):
    pass
''',
    solution='''def unique_paths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for j in range(1, n):
            row[j] += row[j - 1]
    return row[-1]
''',
    explain="paths(r, c) = paths(r−1, c) + paths(r, c−1). One rolling row. O(m·n). (Closed form: C(m+n−2, m−1).)",
    hints=["How can you enter a cell?", "From above or from the left.", "Roll one row: row[j] += row[j-1]."],
    tests=[([3, 7], 28), ([3, 2], 3), ([1, 1], 1), ([10, 10], 48620)],
))

P.append(dict(
    id="best-time-stock", title="Best Time to Buy and Sell Stock", lc="best-time-to-buy-and-sell-stock", difficulty="Easy", pattern="p-greedy", priority=1,
    statement="""`prices[i]` is a stock price on day i. Buy once and sell once later. Return the best profit, or 0.""",
    entry="max_profit",
    starter='''def max_profit(prices):
    pass
''',
    solution='''def max_profit(prices):
    low, best = float("inf"), 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best
''',
    explain="Track the lowest price so far; the best sale today is price − lowest. One pass, O(n).",
    hints=["For each selling day, which buying day is best?", "The cheapest day before it.", "Keep a running minimum."],
    tests=[([[7, 1, 5, 3, 6, 4]], 5), ([[7, 6, 4, 3, 1]], 0), ([[2, 4, 1]], 2), ([[1]], 0)],
))

P.append(dict(
    id="jump-game", title="Jump Game", lc="jump-game", difficulty="Medium", pattern="p-greedy", priority=1,
    statement="""From index i you can jump up to `nums[i]` steps forward. Starting at index 0, can you reach the last index?""",
    entry="can_jump",
    starter='''def can_jump(nums):
    pass
''',
    solution='''def can_jump(nums):
    reach = 0
    for i, x in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + x)
    return True
''',
    explain="Greedy: track the farthest index reachable so far. If you ever stand beyond it, you're stuck. O(n).",
    hints=["You don't need to know the exact path.", "Track the farthest index you can reach.", "If i > farthest, you can't get here."],
    tests=[([[2, 3, 1, 1, 4]], True), ([[3, 2, 1, 0, 4]], False), ([[0]], True), ([[1, 0, 1]], False)],
))

P.append(dict(
    id="missing-number", title="Missing Number", lc="missing-number", difficulty="Easy", pattern="p-bits", priority=1,
    statement="""`nums` holds n distinct numbers from 0..n, so exactly one is missing. Return it in O(n) time and O(1) space.""",
    entry="missing_number",
    starter='''def missing_number(nums):
    pass
''',
    solution='''def missing_number(nums):
    x = len(nums)
    for i, v in enumerate(nums):
        x ^= i ^ v
    return x
''',
    explain="XOR every index 0..n with every value; pairs cancel (a ^ a = 0) and only the missing number remains. Sum formula n(n+1)/2 − sum also works.",
    hints=["What's special about a ^ a?", "XOR all indices and all values together.", "Start with n, since indices only go to n−1."],
    tests=[([[3, 0, 1]], 2), ([[0, 1]], 2), ([[9, 6, 4, 2, 3, 5, 7, 0, 1]], 8), ([[1]], 0)],
))

P.append(dict(
    id="reverse-bits", title="Reverse Bits", lc="reverse-bits", difficulty="Easy", pattern="p-bits", priority=1,
    statement="""Reverse the bits of a 32-bit unsigned integer `n` and return the result as an integer.""",
    entry="reverse_bits",
    starter='''def reverse_bits(n):
    pass
''',
    solution='''def reverse_bits(n):
    out = 0
    for _ in range(32):
        out = (out << 1) | (n & 1)
        n >>= 1
    return out
''',
    explain="Peel the lowest bit of n with n & 1 and push it onto out from the right, 32 times. O(32). Follow-up for many calls: cache answers per byte and combine.",
    hints=["n & 1 gives the lowest bit.", "Shift out left and add that bit; shift n right.", "Do it exactly 32 times, even if n becomes 0."],
    tests=[([43261596], 964176192), ([4294967293], 3221225471), ([0], 0), ([1], 2147483648)],
))

P.append(dict(
    id="prefix-xor", title="Find The Original Array of Prefix Xor", lc="find-the-original-array-of-prefix-xor", difficulty="Medium", pattern="p-bits", priority=1,
    statement="""`pref[i]` equals `arr[0] ^ arr[1] ^ … ^ arr[i]`. Recover `arr`.""",
    entry="find_array",
    starter='''def find_array(pref):
    pass
''',
    solution='''def find_array(pref):
    return [pref[0]] + [pref[i] ^ pref[i - 1] for i in range(1, len(pref))]
''',
    explain="pref[i] ^ pref[i−1] cancels everything except arr[i], because XOR undoes itself. O(n).",
    hints=["XOR is its own inverse: (a ^ b) ^ b = a.", "Compare pref[i] with pref[i−1].", "arr[i] = pref[i] ^ pref[i−1]."],
    tests=[([[5, 2, 0, 3, 1]], [5, 7, 2, 3, 2]), ([[13]], [13]), ([[0, 0, 0]], [0, 0, 0])],
))

P.append(dict(
    id="min-ops-reduce-int", title="Minimum Operations to Reduce an Integer to 0", lc="minimum-operations-to-reduce-an-integer-to-0",
    difficulty="Medium", pattern="p-bits", priority=1,
    statement="""In one operation you may add or subtract any power of 2 to/from `n`. Return the fewest operations to reach 0.""",
    entry="min_operations",
    starter='''def min_operations(n):
    pass
''',
    solution='''def min_operations(n):
    ops = 0
    while n:
        if n & 1 == 0:
            n >>= 1
        elif n & 3 == 3:   # ...11: adding 1 clears a run of ones
            n += 1
            ops += 1
        else:              # ...01: subtract the lone 1
            n -= 1
            ops += 1
    return ops
''',
    explain="Look at the low bits. A lone 1 (…01) costs one subtraction. A run of ones (…11) is cheaper to clear by adding 1, which carries into one higher bit. Greedy per bit: O(log n).",
    hints=["Write n in binary. What does one operation do to it?",
           "A single 1 bit costs one operation. What about a run like 0111?",
           "For a run of ones, add 1 (it collapses into one bit higher)."],
    tests=[([39], 3), ([54], 3), ([1], 1), ([7], 2), ([8], 1)],
))

P.append(dict(
    id="string-compression", title="String Compression", lc="string-compression", difficulty="Medium", pattern="p-two-pointers", priority=1,
    statement="""Compress the character list `chars` in place: each run becomes the character followed by its length (only if length > 1, written digit by digit). Return the new length. The test reads the first `length` characters back.""",
    entry="compress",
    runner='''def __run__(chars):
    n = compress(chars)
    return chars[:n]
''',
    starter='''def compress(chars):
    pass
''',
    solution='''def compress(chars):
    write = read = 0
    while read < len(chars):
        ch, start = chars[read], read
        while read < len(chars) and chars[read] == ch:
            read += 1
        chars[write] = ch
        write += 1
        if read - start > 1:
            for d in str(read - start):
                chars[write] = d
                write += 1
    return write
''',
    explain="Read pointer scans runs; write pointer fills the compressed output, which never overtakes the read pointer. O(n), O(1) extra.",
    hints=["Use a read pointer and a write pointer.", "Find each run's length with the read pointer.", "Write the char, then the digits of the count if > 1."],
    tests=[([["a", "a", "b", "b", "c", "c", "c"]], ["a", "2", "b", "2", "c", "3"]), ([["a"]], ["a"]),
           ([["a", "b", "b", "b", "b", "b", "b", "b", "b", "b", "b", "b", "b"]], ["a", "b", "1", "2"])],
))

P.append(dict(
    id="sort-colors", title="Sort Colors", lc="sort-colors", difficulty="Medium", pattern="p-two-pointers", priority=1,
    statement="""`nums` holds only 0, 1 and 2. Sort it in place in one pass, without a library sort. (The test returns the list after your call.)""",
    entry="sort_colors",
    runner='''def __run__(nums):
    sort_colors(nums)
    return nums
''',
    starter='''def sort_colors(nums):
    pass
''',
    solution='''def sort_colors(nums):
    lo, i, hi = 0, 0, len(nums) - 1
    while i <= hi:
        if nums[i] == 0:
            nums[lo], nums[i] = nums[i], nums[lo]
            lo += 1; i += 1
        elif nums[i] == 2:
            nums[hi], nums[i] = nums[i], nums[hi]
            hi -= 1      # don't advance i: the swapped-in value is unchecked
        else:
            i += 1
''',
    explain="Dutch national flag: three regions (0s | 1s | unknown | 2s). Swap 0s to the front, 2s to the back. Don't advance i after swapping with hi. O(n), one pass.",
    hints=["Counting sort is two passes. Can you do one?",
           "Keep a boundary for 0s at the front and 2s at the back.",
           "After swapping a 2 to the back, re-check the value that came in."],
    tests=[([[2, 0, 2, 1, 1, 0]], [0, 0, 1, 1, 2, 2]), ([[2, 0, 1]], [0, 1, 2]), ([[0]], [0]), ([[2, 2, 0, 0]], [0, 0, 2, 2])],
))

P.append(dict(
    id="insert-delete-getrandom", title="Insert Delete GetRandom O(1)", lc="insert-delete-getrandom-o1", difficulty="Medium", pattern="p-design", priority=1,
    statement="""Design `RandomizedSet` with `insert(val)` and `remove(val)` (return True if the set changed) and `getRandom()` (a uniformly random current element). All average O(1). The test checks that `getRandom` returns a current member.""",
    entry="RandomizedSet",
    runner='''def __run__(ops, args):
    obj = RandomizedSet(*args[0])
    members, out = set(), [None]
    for op, a in zip(ops[1:], args[1:]):
        r = getattr(obj, op)(*a)
        if op == "insert" and r: members.add(a[0])
        if op == "remove" and r: members.discard(a[0])
        out.append(("member" if r in members else f"not a member: {r}") if op == "getRandom" else r)
    return out
''',
    starter='''class RandomizedSet:
    def __init__(self):
        pass

    def insert(self, val):
        pass

    def remove(self, val):
        pass

    def getRandom(self):
        pass
''',
    solution='''class RandomizedSet:
    def __init__(self):
        self.vals = []
        self.pos = {}

    def insert(self, val):
        if val in self.pos:
            return False
        self.pos[val] = len(self.vals)
        self.vals.append(val)
        return True

    def remove(self, val):
        if val not in self.pos:
            return False
        i, last = self.pos[val], self.vals[-1]
        self.vals[i], self.pos[last] = last, i   # move last into the hole
        self.vals.pop()
        del self.pos[val]
        return True

    def getRandom(self):
        return random.choice(self.vals)
''',
    explain="A list gives O(1) random choice; a dict value→index gives O(1) lookup. To remove from the middle in O(1), move the last element into the hole and pop.",
    hints=["random.choice needs a list. Removing from a list's middle is O(n)…",
           "…unless you swap the element with the last one first.",
           "Keep a dict from value to its index in the list."],
    tests=[([["RandomizedSet", "insert", "remove", "insert", "getRandom", "remove", "insert", "getRandom"], [[], [1], [2], [2], [], [1], [2], []]],
            [None, True, False, True, "member", True, False, "member"])],
))

P.append(dict(
    id="lfu-cache", title="LFU Cache", lc="lfu-cache", difficulty="Hard", pattern="p-design", priority=2,
    statement="""Design `LFUCache(capacity)` with O(1) `get` and `put`. When full, evict the least frequently used key; break ties by least recently used. `get` and `put` on an existing key both count as a use.""",
    entry="LFUCache",
    runner='''def __run__(ops, args):
    return run_ops(LFUCache, ops, args)
''',
    starter='''class LFUCache:
    def __init__(self, capacity):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass
''',
    solution='''class LFUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.val = {}
        self.freq = {}
        self.buckets = defaultdict(OrderedDict)  # freq -> keys in LRU order
        self.minf = 0

    def _touch(self, key):
        f = self.freq[key]
        del self.buckets[f][key]
        if not self.buckets[f]:
            del self.buckets[f]
            if self.minf == f:
                self.minf += 1
        self.freq[key] = f + 1
        self.buckets[f + 1][key] = None

    def get(self, key):
        if key not in self.val:
            return -1
        self._touch(key)
        return self.val[key]

    def put(self, key, value):
        if self.cap == 0:
            return
        if key in self.val:
            self.val[key] = value
            self._touch(key)
            return
        if len(self.val) == self.cap:
            old, _ = self.buckets[self.minf].popitem(last=False)
            if not self.buckets[self.minf]:
                del self.buckets[self.minf]
            del self.val[old], self.freq[old]
        self.val[key], self.freq[key] = value, 1
        self.buckets[1][key] = None
        self.minf = 1
''',
    explain="Map key→value, key→frequency, and frequency→ordered keys (LRU within a frequency). Track the minimum frequency; a brand-new key always resets it to 1. Every operation is O(1).",
    hints=["Like LRU, but grouped by frequency.",
           "Keep a bucket per frequency, each an OrderedDict in recency order.",
           "Track min frequency; inserting a new key sets it back to 1."],
    tests=[([["LFUCache", "put", "put", "get", "put", "get", "get", "put", "get", "get", "get"],
             [[2], [1, 1], [2, 2], [1], [3, 3], [2], [3], [4, 4], [1], [3], [4]]], [None, None, None, 1, None, -1, 3, None, -1, 3, 4]),
           ([["LFUCache", "put", "get"], [[0], [0, 0], [0]]], [None, None, -1])],
))
