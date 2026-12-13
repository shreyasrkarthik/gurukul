# Arrays, hashing, prefix sums, two pointers, sliding window.
# Statements are written in our own words; the LeetCode link has the official text.
P = []

P.append(dict(
    id="two-sum", title="Two Sum", lc="two-sum", difficulty="Easy", pattern="p-arrays-hashing", priority=1,
    statement="""Given a list of numbers `nums` and a `target`, return the indices `[i, j]` (i < j) of the two numbers that add up to `target`. Exactly one pair works, and you can't use the same index twice.""",
    entry="two_sum",
    starter='''def two_sum(nums, target):
    pass
''',
    solution='''def two_sum(nums, target):
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
''',
    explain="One pass with a hash map from value to index. For each number, check whether its partner `target - x` was already seen. O(n) time, O(n) space.",
    hints=["A brute force checks every pair: O(n^2). What would let you find the partner of x instantly?",
           "Store numbers you've already passed in a dict: value -> index.",
           "Check for `target - x` before inserting x, so you never pair x with itself."],
    tests=[([[2, 7, 11, 15], 9], [0, 1]), ([[3, 2, 4], 6], [1, 2]), ([[3, 3], 6], [0, 1]),
           ([[-1, -2, -3, -4, -5], -8], [2, 4]), ([[0, 4, 3, 0], 0], [0, 3])],
))

P.append(dict(
    id="group-anagrams", title="Group Anagrams", lc="group-anagrams", difficulty="Medium", pattern="p-arrays-hashing", priority=1,
    statement="""Group the words in `strs` so that words made of exactly the same letters end up together. Return the groups in any order (order inside a group doesn't matter either).""",
    entry="group_anagrams", mode="unordered_deep",
    starter='''def group_anagrams(strs):
    pass
''',
    solution='''def group_anagrams(strs):
    groups = defaultdict(list)
    for w in strs:
        key = [0] * 26
        for ch in w:
            key[ord(ch) - 97] += 1
        groups[tuple(key)].append(w)
    return list(groups.values())
''',
    explain="Anagrams share the same letter counts. Use a 26-length count tuple (or the sorted word) as a dict key. O(n·k) with counts, O(n·k log k) with sorting.",
    hints=["What do two anagrams have in common that you could use as a dict key?",
           "Sorting each word gives a key: 'eat' and 'tea' both become 'aet'.",
           "A tuple of 26 letter counts avoids the sort and is hashable."],
    tests=[([["eat", "tea", "tan", "ate", "nat", "bat"]], [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]),
           ([[""]], [[""]]), ([["a"]], [["a"]]), ([["ab", "ba", "abc", "cab", "x"]], [["ab", "ba"], ["abc", "cab"], ["x"]])],
))

P.append(dict(
    id="top-k-frequent", title="Top K Frequent Elements", lc="top-k-frequent-elements", difficulty="Medium", pattern="p-heaps", priority=1,
    statement="""Return the `k` values that appear most often in `nums`, in any order. The answer is guaranteed to be unique.""",
    entry="top_k_frequent", mode="unordered",
    starter='''def top_k_frequent(nums, k):
    pass
''',
    solution='''def top_k_frequent(nums, k):
    count = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]  # index = frequency
    for v, c in count.items():
        buckets[c].append(v)
    out = []
    for c in range(len(buckets) - 1, 0, -1):
        for v in buckets[c]:
            out.append(v)
            if len(out) == k:
                return out
    return out
''',
    explain="Count with a hash map, then either keep a size-k min-heap (O(n log k)) or bucket by frequency (O(n)), since a frequency can't exceed n.",
    hints=["Start by counting how often each value appears.",
           "A min-heap of size k keeps the k biggest counts seen so far.",
           "Bucket sort trick: frequencies are between 1 and n, so make n+1 buckets."],
    tests=[([[1, 1, 1, 2, 2, 3], 2], [1, 2]), ([[1], 1], [1]), ([[4, 4, 4, 5, 5, 6, 6, 6, 6], 2], [6, 4]),
           ([[-1, -1, 2, 3, 3, 3], 1], [3])],
))

P.append(dict(
    id="product-except-self", title="Product of Array Except Self", lc="product-of-array-except-self", difficulty="Medium", pattern="p-prefix-sum", priority=2,
    statement="""Return a list where position `i` holds the product of every number in `nums` except `nums[i]`. Don't use division, and aim for O(n) time.""",
    entry="product_except_self",
    starter='''def product_except_self(nums):
    pass
''',
    solution='''def product_except_self(nums):
    n = len(nums)
    out = [1] * n
    left = 1
    for i in range(n):
        out[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):
        out[i] *= right
        right *= nums[i]
    return out
''',
    explain="answer[i] = (product of everything left of i) × (product of everything right of i). Fill left products in one pass, multiply in right products in a second pass. O(n) time, O(1) extra space besides the output.",
    hints=["Split the product into two parts: what's to the left of i and what's to the right.",
           "A running 'prefix product' from the left gives the first part.",
           "Do a second pass from the right with a running 'suffix product'."],
    tests=[([[1, 2, 3, 4]], [24, 12, 8, 6]), ([[-1, 1, 0, -3, 3]], [0, 0, 9, 0, 0]), ([[2, 3]], [3, 2]),
           ([[0, 0]], [0, 0]), ([[5, 1, 1]], [1, 5, 5])],
))

P.append(dict(
    id="longest-consecutive", title="Longest Consecutive Sequence", lc="longest-consecutive-sequence", difficulty="Medium", pattern="p-arrays-hashing", priority=1,
    statement="""Given an unsorted list `nums`, return the length of the longest run of consecutive integers (like 4, 5, 6, 7) that can be formed from its values. Aim for O(n).""",
    entry="longest_consecutive",
    starter='''def longest_consecutive(nums):
    pass
''',
    solution='''def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:  # x starts a run
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best
''',
    explain="Put everything in a set. Only start counting from numbers that begin a run (x-1 not present); each number is then visited a constant number of times. O(n).",
    hints=["Sorting works in O(n log n). Can a set do better?",
           "Which numbers are the 'start' of a run?",
           "Only walk forward from x when x-1 is not in the set."],
    tests=[([[100, 4, 200, 1, 3, 2]], 4), ([[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], 9), ([[]], 0), ([[1, 2, 0, 1]], 3),
           ([[9, -1, -2, 10]], 2)],
))

P.append(dict(
    id="subarray-sum-k", title="Subarray Sum Equals K", lc="subarray-sum-equals-k", difficulty="Medium", pattern="p-prefix-sum", priority=2,
    statement="""Count how many contiguous, non-empty slices of `nums` add up to exactly `k`. Numbers can be negative.""",
    entry="subarray_sum",
    starter='''def subarray_sum(nums, k):
    pass
''',
    solution='''def subarray_sum(nums, k):
    seen = Counter({0: 1})  # prefix sum -> how many times seen
    total = count = 0
    for x in nums:
        total += x
        count += seen[total - k]
        seen[total] += 1
    return count
''',
    explain="sum(i..j) = prefix[j] - prefix[i-1]. While scanning, count earlier prefixes equal to `prefix - k`. Negatives break sliding window, which is why prefix sums + a hash map are needed. O(n).",
    hints=["Why doesn't a sliding window work here? (Think about negative numbers.)",
           "A slice sum is the difference of two prefix sums.",
           "Keep a Counter of prefix sums seen so far; start it with {0: 1}."],
    tests=[([[1, 1, 1], 2], 2), ([[1, 2, 3], 3], 2), ([[1, -1, 0], 0], 3), ([[3, 4, 7, 2, -3, 1, 4, 2], 7], 4), ([[5], 4], 0)],
))

P.append(dict(
    id="find-duplicate", title="Find the Duplicate Number", lc="find-the-duplicate-number", difficulty="Medium", pattern="p-linked-list", priority=1,
    statement="""`nums` has n+1 numbers, each between 1 and n, so at least one value repeats. There is exactly one repeated value (it may repeat many times). Return it without changing `nums` and with O(1) extra space.""",
    entry="find_duplicate",
    starter='''def find_duplicate(nums):
    pass
''',
    solution='''def find_duplicate(nums):
    slow = fast = nums[0]
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = nums[0]
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow
''',
    explain="Treat i -> nums[i] as a linked list. A duplicate value means two arrows point to the same node: a cycle. Floyd's tortoise and hare finds the cycle entrance, which is the duplicate. O(n) time, O(1) space.",
    hints=["Constraints rule out sorting (modifies input) and sets (extra space).",
           "Think of each index pointing to index nums[i]. What shape does that make?",
           "Floyd's cycle detection: meet inside the cycle, then reset one pointer to the start."],
    tests=[([[1, 3, 4, 2, 2]], 2), ([[3, 1, 3, 4, 2]], 3), ([[3, 3, 3, 3, 3]], 3), ([[1, 1]], 1), ([[2, 5, 9, 6, 9, 3, 8, 9, 7, 1]], 9)],
))

P.append(dict(
    id="maximize-greatness", title="Maximize Greatness of an Array", lc="maximize-greatness-of-an-array", difficulty="Medium", pattern="p-two-pointers", priority=1,
    statement="""You may reorder `nums` into a new list `perm`. The 'greatness' is how many indices have `perm[i] > nums[i]`. Return the largest greatness possible.""",
    entry="maximize_greatness",
    starter='''def maximize_greatness(nums):
    pass
''',
    solution='''def maximize_greatness(nums):
    s = sorted(nums)
    i = 0  # smallest value not yet beaten
    for x in s:
        if x > s[i]:
            i += 1
    return i
''',
    explain="Sort. Greedily beat the smallest unbeaten value with the smallest value that is strictly bigger. Two pointers over the sorted list. O(n log n).",
    hints=["Order of the original doesn't matter — only which values get paired.",
           "Sort, then try to beat each small number with the next bigger one.",
           "One pointer for 'value to beat', one scanning candidates."],
    tests=[([[1, 3, 5, 2, 1, 3, 1]], 4), ([[1, 2, 3, 4]], 3), ([[1, 1, 1]], 0), ([[5]], 0), ([[2, 2, 3, 3]], 2)],
))

P.append(dict(
    id="container-water", title="Container With Most Water", lc="container-with-most-water", difficulty="Medium", pattern="p-two-pointers", priority=1,
    statement="""`height[i]` is a vertical line at x = i. Pick two lines that, with the x-axis, hold the most water. Return that amount (width × the shorter height).""",
    entry="max_area",
    starter='''def max_area(height):
    pass
''',
    solution='''def max_area(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        best = max(best, (r - l) * min(height[l], height[r]))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best
''',
    explain="Start with the widest pair. The shorter line limits the area, so moving the taller one inward can never help; move the shorter one. O(n).",
    hints=["Start with the two outermost lines.",
           "Which line is limiting the area right now?",
           "Move the pointer at the shorter line inward."],
    tests=[([[1, 8, 6, 2, 5, 4, 8, 3, 7]], 49), ([[1, 1]], 1), ([[4, 3, 2, 1, 4]], 16), ([[1, 2, 1]], 2)],
))

P.append(dict(
    id="three-sum", title="3Sum", lc="3sum", difficulty="Medium", pattern="p-two-pointers", priority=2,
    statement="""Return every unique triplet of values from `nums` that sums to 0. No duplicate triplets; order doesn't matter.""",
    entry="three_sum", mode="unordered_deep",
    starter='''def three_sum(nums):
    pass
''',
    solution='''def three_sum(nums):
    nums.sort()
    out = []
    for i in range(len(nums) - 2):
        if i and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                out.append([nums[i], nums[l], nums[r]])
                l += 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return out
''',
    explain="Sort, fix one value, then two-pointer the rest for a pair summing to its negative. Skip equal neighbours to avoid duplicates. O(n^2).",
    hints=["Sorting makes duplicates adjacent and enables two pointers.",
           "Fix nums[i]; now it's Two Sum (sorted) for -nums[i].",
           "Skip repeated values for i and for the left pointer after a hit."],
    tests=[([[-1, 0, 1, 2, -1, -4]], [[-1, -1, 2], [-1, 0, 1]]), ([[0, 1, 1]], []), ([[0, 0, 0, 0]], [[0, 0, 0]]),
           ([[-2, 0, 1, 1, 2]], [[-2, 0, 2], [-2, 1, 1]])],
))

P.append(dict(
    id="trapping-rain-water", title="Trapping Rain Water", lc="trapping-rain-water", difficulty="Hard", pattern="p-two-pointers", priority=1,
    statement="""`height` is an elevation map with bars of width 1. After rain, how many units of water sit on top of the bars?""",
    entry="trap",
    starter='''def trap(height):
    pass
''',
    solution='''def trap(height):
    l, r = 0, len(height) - 1
    lmax = rmax = water = 0
    while l < r:
        if height[l] < height[r]:
            lmax = max(lmax, height[l])
            water += lmax - height[l]
            l += 1
        else:
            rmax = max(rmax, height[r])
            water += rmax - height[r]
            r -= 1
    return water
''',
    explain="Water above bar i = min(tallest on left, tallest on right) − height[i]. Two pointers: whichever side has the smaller max is the limiting side, so settle that bar. O(n) time, O(1) space.",
    hints=["How much water sits above one bar? Think about the tallest bars on each side.",
           "Prefix-max and suffix-max arrays give an O(n)-space answer.",
           "Two pointers: the side with the smaller running max decides the water there."],
    tests=[([[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], 6), ([[4, 2, 0, 3, 2, 5]], 9), ([[]], 0), ([[3]], 0), ([[5, 4, 1, 2]], 1)],
))

P.append(dict(
    id="longest-substring-no-repeat", title="Longest Substring Without Repeating Characters", lc="longest-substring-without-repeating-characters",
    difficulty="Medium", pattern="p-sliding-window", priority=1,
    statement="""Return the length of the longest contiguous piece of `s` with no repeated character.""",
    entry="length_of_longest_substring",
    starter='''def length_of_longest_substring(s):
    pass
''',
    solution='''def length_of_longest_substring(s):
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
''',
    explain="Sliding window with a map of each character's last index. When a repeat lands inside the window, jump the left edge past it. O(n).",
    hints=["Keep a window [left, right] that has no repeats.",
           "When s[right] repeats inside the window, where must left move?",
           "Store each character's last seen index so left can jump directly."],
    tests=[(["abcabcbb"], 3), (["bbbbb"], 1), (["pwwkew"], 3), ([""], 0), (["abba"], 2), (["dvdf"], 3)],
))

P.append(dict(
    id="char-replacement", title="Longest Repeating Character Replacement", lc="longest-repeating-character-replacement",
    difficulty="Medium", pattern="p-sliding-window", priority=2,
    statement="""You may change up to `k` characters of the uppercase string `s`. Return the length of the longest piece that can be made of one repeated letter.""",
    entry="character_replacement",
    starter='''def character_replacement(s, k):
    pass
''',
    solution='''def character_replacement(s, k):
    count = Counter()
    left = top = best = 0
    for right, ch in enumerate(s):
        count[ch] += 1
        top = max(top, count[ch])
        while (right - left + 1) - top > k:
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
''',
    explain="A window is fixable if (window length − count of its most common letter) ≤ k. Grow right; shrink left when that breaks. The running max count never needs to decrease for the answer to stay correct. O(n).",
    hints=["For a given window, how many changes does it need?",
           "Changes needed = length − (count of the most frequent letter).",
           "Shrink from the left while changes needed > k."],
    tests=[(["ABAB", 2], 4), (["AABABBA", 1], 4), (["A", 0], 1), (["ABCDE", 1], 2), (["AAAA", 0], 4)],
))

P.append(dict(
    id="min-window-substring", title="Minimum Window Substring", lc="minimum-window-substring", difficulty="Hard", pattern="p-sliding-window", priority=2,
    statement="""Return the shortest piece of `s` that contains every character of `t` (with counts, so duplicates in `t` matter). Return "" if none exists. The answer is unique.""",
    entry="min_window",
    starter='''def min_window(s, t):
    pass
''',
    solution='''def min_window(s, t):
    need = Counter(t)
    missing = len(t)
    left = 0
    best = (float("inf"), 0, 0)
    for right, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if right - left + 1 < best[0]:
                best = (right - left + 1, left, right + 1)
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    return "" if best[0] == float("inf") else s[best[1]:best[2]]
''',
    explain="Expand right until the window covers t (track 'missing' count), then shrink left as far as it stays valid, recording the best. Each index enters and leaves once: O(|s| + |t|).",
    hints=["Keep counts of what t still needs.",
           "Track a single 'missing' number so you know instantly when the window is valid.",
           "Once valid, shrink from the left while it stays valid; record the smallest."],
    tests=[(["ADOBECODEBANC", "ABC"], "BANC"), (["a", "a"], "a"), (["a", "aa"], ""), (["ab", "b"], "b"), (["aaflslflsldkalskaaa", "aaa"], "aaa")],
))

P.append(dict(
    id="dot-product-sparse", title="Dot Product of Two Sparse Vectors", lc="dot-product-of-two-sparse-vectors", difficulty="Medium",
    pattern="p-design", priority=1,
    statement="""Build a `SparseVector` class. `SparseVector(nums)` stores a mostly-zero vector efficiently, and `v1.dotProduct(v2)` returns the dot product. (The test calls `dot(a, b)`, which builds both vectors and multiplies them.)

Follow-up worth saying out loud: what if only one vector is sparse?""",
    entry="SparseVector",
    runner='''def __run__(a, b):
    return SparseVector(a).dotProduct(SparseVector(b))
''',
    starter='''class SparseVector:
    def __init__(self, nums):
        pass

    def dotProduct(self, vec):
        pass
''',
    solution='''class SparseVector:
    def __init__(self, nums):
        self.pairs = [(i, x) for i, x in enumerate(nums) if x]

    def dotProduct(self, vec):
        i = j = total = 0
        a, b = self.pairs, vec.pairs
        while i < len(a) and j < len(b):
            if a[i][0] == b[j][0]:
                total += a[i][1] * b[j][1]
                i += 1
                j += 1
            elif a[i][0] < b[j][0]:
                i += 1
            else:
                j += 1
        return total
''',
    explain="Store only (index, value) pairs for non-zeros. Merge the two sorted pair lists with two pointers. O(a + b). If one vector is dense, binary-search the sparse one's indices into it instead: O(a log b).",
    hints=["Most entries are zero. What's the minimum you need to store?",
           "Keep (index, value) pairs sorted by index.",
           "Walk both pair lists together like the merge step of merge sort."],
    tests=[([[1, 0, 0, 2, 3], [0, 3, 0, 4, 0]], 8), ([[0, 1, 0, 0, 0], [0, 0, 0, 0, 2]], 0), ([[0, 1, 0, 0, 2, 0, 0], [1, 0, 0, 0, 3, 0, 4]], 6), ([[0], [0]], 0)],
))

P.append(dict(
    id="merge-intervals", title="Merge Intervals", lc="merge-intervals", difficulty="Medium", pattern="p-intervals", priority=1,
    statement="""Merge all overlapping `[start, end]` intervals and return the result sorted by start. Touching intervals like [1,4] and [4,5] count as overlapping.""",
    entry="merge",
    starter='''def merge(intervals):
    pass
''',
    solution='''def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out
''',
    explain="Sort by start. Each interval either extends the last merged one (start ≤ its end) or starts a new one. O(n log n). Same shape as sessionizing events: sort by time, merge gaps under a threshold.",
    hints=["Sort first. What does sorting by start guarantee?",
           "Compare each interval only with the last one in your output.",
           "Extend the end with max(), not with the new end (think [1,10],[2,3])."],
    tests=[([[[1, 3], [2, 6], [8, 10], [15, 18]]], [[1, 6], [8, 10], [15, 18]]), ([[[1, 4], [4, 5]]], [[1, 5]]),
           ([[[1, 10], [2, 3], [4, 5]]], [[1, 10]]), ([[[5, 6], [1, 2]]], [[1, 2], [5, 6]])],
))

P.append(dict(
    id="meeting-rooms-ii", title="Meeting Rooms II", lc="meeting-rooms-ii", difficulty="Medium", pattern="p-intervals", priority=2,
    statement="""Given meetings as `[start, end]`, return the fewest rooms needed so no two overlapping meetings share a room. A meeting ending at 10 frees its room for one starting at 10.""",
    entry="min_meeting_rooms",
    starter='''def min_meeting_rooms(intervals):
    pass
''',
    solution='''def min_meeting_rooms(intervals):
    ends = []  # min-heap of end times of rooms in use
    for s, e in sorted(intervals):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)
        else:
            heapq.heappush(ends, e)
    return len(ends)
''',
    explain="Sort by start; keep a min-heap of end times. If the earliest-ending room is free by this start, reuse it; otherwise open a room. Heap size = answer. O(n log n). Alternative: sweep line over sorted starts and ends.",
    hints=["Process meetings in start order.",
           "You need to know the earliest time any room frees up.",
           "A min-heap of end times answers that in O(log n)."],
    tests=[([[[0, 30], [5, 10], [15, 20]]], 2), ([[[7, 10], [2, 4]]], 1), ([[[1, 5], [5, 10]]], 1), ([[[1, 10], [2, 9], [3, 8]]], 3), ([[]], 0)],
))

P.append(dict(
    id="insert-interval", title="Insert Interval", lc="insert-interval", difficulty="Medium", pattern="p-intervals", priority=2,
    statement="""`intervals` is sorted and non-overlapping. Insert `new` and merge where needed; return the sorted, non-overlapping result.""",
    entry="insert",
    starter='''def insert(intervals, new):
    pass
''',
    solution='''def insert(intervals, new):
    out, i, n = [], 0, len(intervals)
    s, e = new
    while i < n and intervals[i][1] < s:
        out.append(intervals[i]); i += 1
    while i < n and intervals[i][0] <= e:
        s, e = min(s, intervals[i][0]), max(e, intervals[i][1]); i += 1
    out.append([s, e])
    out.extend(intervals[i:])
    return out
''',
    explain="Three phases: copy intervals entirely before `new`, merge everything that overlaps it, copy the rest. O(n).",
    hints=["The input is already sorted — no need to sort again.",
           "Which intervals end before the new one starts?",
           "Merge all intervals that start before the new one ends."],
    tests=[([[[1, 3], [6, 9]], [2, 5]], [[1, 5], [6, 9]]), ([[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], [[1, 2], [3, 10], [12, 16]]),
           ([[], [5, 7]], [[5, 7]]), ([[[1, 5]], [6, 8]], [[1, 5], [6, 8]])],
))
