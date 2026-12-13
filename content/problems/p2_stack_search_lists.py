# Stacks, binary search, linked lists, design problems.
P = []

P.append(dict(
    id="valid-parentheses", title="Valid Parentheses", lc="valid-parentheses", difficulty="Easy", pattern="p-stack", priority=1,
    statement="""`s` contains only `()[]{}`. Return True if every opening bracket is closed by the same type, in the right order.""",
    entry="is_valid",
    starter='''def is_valid(s):
    pass
''',
    solution='''def is_valid(s):
    pair = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pair:
            if not stack or stack.pop() != pair[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
''',
    explain="Push openers; on a closer, the top of the stack must be its matching opener. Valid only if the stack ends empty. O(n).",
    hints=["The most recent unclosed bracket must close first. Which structure is last-in, first-out?",
           "Map each closer to its opener.",
           "Don't forget leftovers: '((' is invalid."],
    tests=[(["()"], True), (["()[]{}"], True), (["(]"], False), (["([)]"], False), (["{[]}"], True), (["(("], False), (["]"], False)],
))

P.append(dict(
    id="daily-temperatures", title="Daily Temperatures", lc="daily-temperatures", difficulty="Medium", pattern="p-stack", priority=2,
    statement="""For each day in `temps`, how many days until a warmer day? Use 0 if none comes.""",
    entry="daily_temperatures",
    starter='''def daily_temperatures(temps):
    pass
''',
    solution='''def daily_temperatures(temps):
    out = [0] * len(temps)
    stack = []  # indices with no warmer day found yet (temps decreasing)
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            out[j] = i - j
        stack.append(i)
    return out
''',
    explain="Monotonic decreasing stack of indices still waiting for a warmer day. Each new day resolves every cooler day on top. Each index is pushed and popped once: O(n).",
    hints=["Brute force looks ahead from each day: O(n^2).",
           "Keep the days that are still 'waiting' on a stack.",
           "When today is warmer than the top, the top's answer is found."],
    tests=[([[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0]), ([[30, 40, 50, 60]], [1, 1, 1, 0]), ([[30, 60, 90]], [1, 1, 0]), ([[50, 40, 30]], [0, 0, 0])],
))

P.append(dict(
    id="decode-string", title="Decode String", lc="decode-string", difficulty="Medium", pattern="p-stack", priority=1,
    statement="""Expand an encoded string where `k[text]` means `text` repeated k times. Encodings can nest, e.g. `3[a2[c]]` → `accaccacc`.""",
    entry="decode_string",
    starter='''def decode_string(s):
    pass
''',
    solution='''def decode_string(s):
    stack = []
    cur, num = "", 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == "[":
            stack.append((cur, num))
            cur, num = "", 0
        elif ch == "]":
            prev, k = stack.pop()
            cur = prev + cur * k
        else:
            cur += ch
    return cur
''',
    explain="On '[' save (text so far, repeat count) and start fresh; on ']' pop and build prev + current×k. Numbers can be multi-digit. O(output size).",
    hints=["Nesting means you need to remember the outer context. Stack!",
           "Push the string-so-far and the count when you see '['.",
           "Numbers can have more than one digit (e.g. 10[a])."],
    tests=[(["3[a]2[bc]"], "aaabcbc"), (["3[a2[c]]"], "accaccacc"), (["2[abc]3[cd]ef"], "abcabccdcdcdef"), (["10[a]"], "aaaaaaaaaa"), (["abc"], "abc")],
))

P.append(dict(
    id="asteroid-collision", title="Asteroid Collision", lc="asteroid-collision", difficulty="Medium", pattern="p-stack", priority=1,
    statement="""Each number is an asteroid: size = absolute value, sign = direction (+ right, − left). When a right-mover meets a left-mover, the smaller explodes; equal sizes both explode. Return what's left.""",
    entry="asteroid_collision",
    starter='''def asteroid_collision(asteroids):
    pass
''',
    solution='''def asteroid_collision(asteroids):
    stack = []
    for a in asteroids:
        alive = True
        while alive and a < 0 and stack and stack[-1] > 0:
            if stack[-1] < -a:
                stack.pop()
            elif stack[-1] == -a:
                stack.pop()
                alive = False
            else:
                alive = False
        if alive:
            stack.append(a)
    return stack
''',
    explain="Only a left-mover hitting a right-mover on top of the stack collides. Resolve collisions in a loop. O(n).",
    hints=["Which pairs can actually collide? (Order and directions matter.)",
           "Keep survivors on a stack; a new left-mover fights the stack top.",
           "Loop: it might destroy several asteroids in a row."],
    tests=[([[5, 10, -5]], [5, 10]), ([[8, -8]], []), ([[10, 2, -5]], [10]), ([[-2, -1, 1, 2]], [-2, -1, 1, 2]), ([[1, -2, -2, -2]], [-2, -2, -2])],
))

P.append(dict(
    id="min-stack", title="Min Stack", lc="min-stack", difficulty="Medium", pattern="p-design", priority=2,
    statement="""Design `MinStack` with `push(x)`, `pop()`, `top()` and `getMin()`, all O(1). Tests use LeetCode's ops format: a list of method names and a list of argument lists.""",
    entry="MinStack",
    runner='''def __run__(ops, args):
    return run_ops(MinStack, ops, args)
''',
    starter='''class MinStack:
    def __init__(self):
        pass

    def push(self, val):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def getMin(self):
        pass
''',
    solution='''class MinStack:
    def __init__(self):
        self.s = []  # (value, min so far)

    def push(self, val):
        self.s.append((val, min(val, self.s[-1][1]) if self.s else val))

    def pop(self):
        self.s.pop()

    def top(self):
        return self.s[-1][0]

    def getMin(self):
        return self.s[-1][1]
''',
    explain="Store each value together with the minimum at that depth. Popping restores the previous minimum for free. O(1) everything.",
    hints=["After a pop, how would you know the new minimum?",
           "Remember the minimum *at each level* of the stack.",
           "Push pairs (value, min_so_far)."],
    tests=[([["MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin"], [[], [-2], [0], [-3], [], [], [], []]], [None, None, None, None, -3, None, 0, -2]),
           ([["MinStack", "push", "push", "getMin", "pop", "getMin"], [[], [1], [1], [], [], []]], [None, None, None, 1, None, 1])],
))

P.append(dict(
    id="circular-queue", title="Design Circular Queue", lc="design-circular-queue", difficulty="Medium", pattern="p-design", priority=1,
    statement="""Design `MyCircularQueue(k)`, a fixed-size ring buffer with `enQueue(v)`, `deQueue()` (both return True/False), `Front()`, `Rear()` (return -1 when empty), `isEmpty()` and `isFull()`.""",
    entry="MyCircularQueue",
    runner='''def __run__(ops, args):
    return run_ops(MyCircularQueue, ops, args)
''',
    starter='''class MyCircularQueue:
    def __init__(self, k):
        pass

    def enQueue(self, value):
        pass

    def deQueue(self):
        pass

    def Front(self):
        pass

    def Rear(self):
        pass

    def isEmpty(self):
        pass

    def isFull(self):
        pass
''',
    solution='''class MyCircularQueue:
    def __init__(self, k):
        self.buf = [0] * k
        self.head = 0
        self.size = 0

    def enQueue(self, value):
        if self.isFull():
            return False
        self.buf[(self.head + self.size) % len(self.buf)] = value
        self.size += 1
        return True

    def deQueue(self):
        if self.isEmpty():
            return False
        self.head = (self.head + 1) % len(self.buf)
        self.size -= 1
        return True

    def Front(self):
        return -1 if self.isEmpty() else self.buf[self.head]

    def Rear(self):
        return -1 if self.isEmpty() else self.buf[(self.head + self.size - 1) % len(self.buf)]

    def isEmpty(self):
        return self.size == 0

    def isFull(self):
        return self.size == len(self.buf)
''',
    explain="Fixed array + head index + size. Tail = (head + size) mod k. Keeping `size` avoids the classic 'is head == tail full or empty?' ambiguity. All O(1).",
    hints=["Use a fixed list and wrap indices with % k.",
           "Track head and a size counter rather than head and tail.",
           "Rear is at (head + size - 1) % k."],
    tests=[([["MyCircularQueue", "enQueue", "enQueue", "enQueue", "enQueue", "Rear", "isFull", "deQueue", "enQueue", "Rear"],
             [[3], [1], [2], [3], [4], [], [], [], [4], []]], [None, True, True, True, False, 3, True, True, True, 4]),
           ([["MyCircularQueue", "Front", "deQueue", "isEmpty", "enQueue", "Front"], [[1], [], [], [], [9], []]], [None, -1, False, True, True, 9])],
))

P.append(dict(
    id="lru-cache", title="LRU Cache", lc="lru-cache", difficulty="Medium", pattern="p-design", priority=1,
    statement="""Design `LRUCache(capacity)` with `get(key)` (value or -1) and `put(key, value)`, both O(1). When full, `put` evicts the least recently used key. A `get` or `put` counts as a use.

One of the most frequently asked problems anywhere. Be able to write it with a hand-made doubly linked list, not only `OrderedDict`.""",
    entry="LRUCache",
    runner='''def __run__(ops, args):
    return run_ops(LRUCache, ops, args)
''',
    starter='''class LRUCache:
    def __init__(self, capacity):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass
''',
    solution='''class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val = key, val
        self.prev = self.next = None


class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.map = {}
        self.head, self.tail = Node(), Node()  # head.next = most recent
        self.head.next, self.tail.prev = self.tail, self.head

    def _remove(self, n):
        n.prev.next, n.next.prev = n.next, n.prev

    def _add_front(self, n):
        n.prev, n.next = self.head, self.head.next
        self.head.next.prev = n
        self.head.next = n

    def get(self, key):
        if key not in self.map:
            return -1
        n = self.map[key]
        self._remove(n)
        self._add_front(n)
        return n.val

    def put(self, key, value):
        if key in self.map:
            self._remove(self.map[key])
        n = Node(key, value)
        self.map[key] = n
        self._add_front(n)
        if len(self.map) > self.cap:
            lru = self.tail.prev
            self._remove(lru)
            del self.map[lru.key]
''',
    explain="Hash map for O(1) lookup + doubly linked list for O(1) reordering. Sentinel head/tail nodes remove edge cases. Most recent at the front; evict from the back. Store the key in the node so eviction can delete it from the map.",
    hints=["You need O(1) lookup AND O(1) 'move to most recent'. One structure can't do both.",
           "Dict key -> node; doubly linked list ordered by recency.",
           "Use dummy head and tail nodes; keep the key in each node for eviction."],
    tests=[([["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"],
             [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]], [None, None, None, 1, None, -1, None, -1, 3, 4]),
           ([["LRUCache", "put", "put", "put", "get"], [[1], [1, 1], [1, 5], [2, 2], [1]]], [None, None, None, None, -1]),
           ([["LRUCache", "put", "put", "get", "put", "get", "get"], [[2], [2, 1], [1, 1], [2], [4, 1], [1], [2]]], [None, None, None, 1, None, -1, 1])],
))

P.append(dict(
    id="search-rotated", title="Search in Rotated Sorted Array", lc="search-in-rotated-sorted-array", difficulty="Medium", pattern="p-binary-search", priority=1,
    statement="""A sorted list of distinct numbers was rotated at an unknown point (e.g. [4,5,6,7,0,1,2]). Return the index of `target`, or -1. O(log n).""",
    entry="search",
    starter='''def search(nums, target):
    pass
''',
    solution='''def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:  # left half sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:  # right half sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
''',
    explain="At every step one half is sorted. Check whether target lies inside that sorted half's range; if so go there, else go to the other half. O(log n).",
    hints=["Pick mid. Is at least one half guaranteed to be in sorted order?",
           "Compare nums[lo] with nums[mid] to find which half is sorted.",
           "If the target fits the sorted half's range, search there; otherwise the other half."],
    tests=[([[4, 5, 6, 7, 0, 1, 2], 0], 4), ([[4, 5, 6, 7, 0, 1, 2], 3], -1), ([[1], 0], -1), ([[1, 3], 3], 1), ([[5, 1, 3], 5], 0), ([[3, 1], 1], 1)],
))

P.append(dict(
    id="koko-bananas", title="Koko Eating Bananas", lc="koko-eating-bananas", difficulty="Medium", pattern="p-binary-search", priority=2,
    statement="""`piles[i]` bananas sit in pile i. Each hour Koko picks one pile and eats up to `k` bananas from it. Return the smallest integer `k` that lets her finish everything within `h` hours.""",
    entry="min_eating_speed",
    starter='''def min_eating_speed(piles, h):
    pass
''',
    solution='''def min_eating_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        k = (lo + hi) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours <= h:
            hi = k
        else:
            lo = k + 1
    return lo
''',
    explain="Binary search on the answer: if speed k works, every faster speed works too (monotonic). Check a speed in O(n); search range 1..max(piles). O(n log max).",
    hints=["If speed k is fast enough, is k+1 also fast enough?",
           "That monotonic yes/no means you can binary search over k.",
           "Hours for one pile at speed k = ceil(p / k) = (p + k - 1) // k."],
    tests=[([[3, 6, 7, 11], 8], 4), ([[30, 11, 23, 4, 20], 5], 30), ([[30, 11, 23, 4, 20], 6], 23), ([[1], 1], 1), ([[1000000000], 2], 500000000)],
))

P.append(dict(
    id="find-peak", title="Find Peak Element", lc="find-peak-element", difficulty="Medium", pattern="p-binary-search", priority=1,
    statement="""Return the index of any element strictly bigger than its neighbours (treat outside the list as −∞). Neighbouring values are never equal. O(log n).""",
    entry="find_peak_element", mode="one_of",
    runner='''def __run__(nums):
    i = find_peak_element(nums)
    ok = 0 <= i < len(nums) and (i == 0 or nums[i] > nums[i-1]) and (i == len(nums)-1 or nums[i] > nums[i+1])
    return ok
''',
    starter='''def find_peak_element(nums):
    pass
''',
    solution='''def find_peak_element(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1  # uphill to the right: a peak exists there
        else:
            hi = mid
    return lo
''',
    explain="If nums[mid] < nums[mid+1] you're on an uphill slope, so a peak must exist to the right; otherwise one exists at mid or to the left. O(log n). (The test accepts any valid peak.)",
    hints=["Sorting is not needed. Think about slopes.",
           "Compare nums[mid] with nums[mid+1].",
           "Walk 'uphill' by halving the range."],
    tests=[([[1, 2, 3, 1]], [True]), ([[1, 2, 1, 3, 5, 6, 4]], [True]), ([[1]], [True]), ([[2, 1]], [True]), ([[1, 2]], [True])],
))

P.append(dict(
    id="reverse-list", title="Reverse Linked List", lc="reverse-linked-list", difficulty="Easy", pattern="p-linked-list", priority=1,
    statement="""Reverse a singly linked list and return the new head. (The test turns lists into `ListNode`s for you.)""",
    entry="reverse_list",
    runner='''def __run__(arr):
    return list_to_arr(reverse_list(build_list(arr)))
''',
    starter='''# class ListNode: val, next   (already defined)
def reverse_list(head):
    pass
''',
    solution='''def reverse_list(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev
''',
    explain="Walk the list flipping each `next` pointer to the previous node. Three pointers: prev, cur, next. O(n) time, O(1) space.",
    hints=["You need to remember the node behind you.",
           "Save cur.next before you overwrite it.",
           "At the end, prev is the new head."],
    tests=[([[1, 2, 3, 4, 5]], [5, 4, 3, 2, 1]), ([[1, 2]], [2, 1]), ([[]], []), ([[7]], [7])],
))

P.append(dict(
    id="rotate-list", title="Rotate List", lc="rotate-list", difficulty="Medium", pattern="p-linked-list", priority=1,
    statement="""Rotate a linked list to the right by `k` places (k can be larger than the length).""",
    entry="rotate_right",
    runner='''def __run__(arr, k):
    return list_to_arr(rotate_right(build_list(arr), k))
''',
    starter='''def rotate_right(head, k):
    pass
''',
    solution='''def rotate_right(head, k):
    if not head or not head.next:
        return head
    n, tail = 1, head
    while tail.next:
        tail = tail.next
        n += 1
    k %= n
    if k == 0:
        return head
    tail.next = head  # make a ring
    new_tail = head
    for _ in range(n - k - 1):
        new_tail = new_tail.next
    new_head = new_tail.next
    new_tail.next = None
    return new_head
''',
    explain="Find the length and the tail, reduce k mod n, close the list into a ring, then cut it n−k nodes from the start. O(n).",
    hints=["Rotating by the length gives the same list. Reduce k first.",
           "You'll need the length and the last node.",
           "Join tail to head, then break the ring at the right spot."],
    tests=[([[1, 2, 3, 4, 5], 2], [4, 5, 1, 2, 3]), ([[0, 1, 2], 4], [2, 0, 1]), ([[], 3], []), ([[1, 2], 2], [1, 2]), ([[1], 99], [1])],
))

P.append(dict(
    id="add-two-numbers", title="Add Two Numbers", lc="add-two-numbers", difficulty="Medium", pattern="p-linked-list", priority=1,
    statement="""Two non-negative numbers are stored as linked lists of digits in reverse order (342 is 2→4→3). Return their sum in the same format.""",
    entry="add_two_numbers",
    runner='''def __run__(a, b):
    return list_to_arr(add_two_numbers(build_list(a), build_list(b)))
''',
    starter='''def add_two_numbers(l1, l2):
    pass
''',
    solution='''def add_two_numbers(l1, l2):
    dummy = cur = ListNode()
    carry = 0
    while l1 or l2 or carry:
        s = carry + (l1.val if l1 else 0) + (l2.val if l2 else 0)
        carry, digit = divmod(s, 10)
        cur.next = ListNode(digit)
        cur = cur.next
        l1 = l1.next if l1 else None
        l2 = l2.next if l2 else None
    return dummy.next
''',
    explain="Grade-school addition from the lowest digit, carrying as you go. Loop while either list or a carry remains. A dummy head keeps the code clean. O(max(m, n)).",
    hints=["The digits are already lowest-first, which is the order you add in.",
           "Keep a carry; use divmod(s, 10).",
           "Don't forget a final carry (5 + 5 = 10 → [0, 1])."],
    tests=[([[2, 4, 3], [5, 6, 4]], [7, 0, 8]), ([[0], [0]], [0]), ([[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], [8, 9, 9, 9, 0, 0, 0, 1]), ([[5], [5]], [0, 1])],
))

P.append(dict(
    id="reorder-list", title="Reorder List", lc="reorder-list", difficulty="Medium", pattern="p-linked-list", priority=1,
    statement="""Reorder L0→L1→…→Ln into L0→Ln→L1→Ln-1→L2→… in place (change links, not values).""",
    entry="reorder_list",
    runner='''def __run__(arr):
    head = build_list(arr)
    reorder_list(head)
    return list_to_arr(head)
''',
    starter='''def reorder_list(head):
    """Modify the list in place. Return nothing."""
    pass
''',
    solution='''def reorder_list(head):
    if not head:
        return
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    second, slow.next = slow.next, None
    prev = None
    while second:
        second.next, prev, second = prev, second, second.next
    first, second = head, prev
    while second:
        a, b = first.next, second.next
        first.next, second.next = second, a
        first, second = a, b
''',
    explain="Three classic moves: find the middle (slow/fast), reverse the second half, then weave the two halves. O(n) time, O(1) space.",
    hints=["The answer alternates between the front and the back.",
           "Split at the middle with slow/fast pointers.",
           "Reverse the second half, then merge the halves one node at a time."],
    tests=[([[1, 2, 3, 4]], [1, 4, 2, 3]), ([[1, 2, 3, 4, 5]], [1, 5, 2, 4, 3]), ([[1]], [1]), ([[1, 2]], [1, 2])],
))

P.append(dict(
    id="copy-random-list", title="Copy List with Random Pointer", lc="copy-list-with-random-pointer", difficulty="Medium", pattern="p-linked-list", priority=1,
    statement="""Each node has `val`, `next` and `random` (any node or None). Return a deep copy: new nodes only, with the same structure.

Test format: a list of `[val, random_index]` pairs; the runner builds the nodes and checks your copy has fresh nodes and the same shape.""",
    entry="copy_random_list",
    runner='''class Node:
    def __init__(self, val, next=None, random=None):
        self.val, self.next, self.random = val, next, random

def __run__(pairs):
    nodes = [Node(v) for v, _ in pairs]
    for i, (_, r) in enumerate(pairs):
        if i + 1 < len(nodes): nodes[i].next = nodes[i + 1]
        nodes[i].random = nodes[r] if r is not None else None
    head = nodes[0] if nodes else None
    copy = copy_random_list(head)
    out, seen, cur = [], [], copy
    while cur:
        if any(cur is n for n in nodes):
            return "reused an original node"
        seen.append(cur); cur = cur.next
    for n in seen:
        ri = None
        if n.random is not None:
            ri = next((j for j, m in enumerate(seen) if m is n.random), "random points outside the copy")
        out.append([n.val, ri])
    return out
''',
    starter='''# class Node: val, next, random  (the runner defines it)
def copy_random_list(head):
    pass
''',
    solution='''def copy_random_list(head):
    old_to_new = {None: None}
    cur = head
    while cur:
        old_to_new[cur] = type(cur)(cur.val)
        cur = cur.next
    cur = head
    while cur:
        old_to_new[cur].next = old_to_new[cur.next]
        old_to_new[cur].random = old_to_new[cur.random]
        cur = cur.next
    return old_to_new[head]
''',
    explain="Two passes with a map old→new: first create every copy, then wire next and random through the map. O(n) time and space. (An O(1)-space trick interleaves copies into the original list.)",
    hints=["The hard part is random: it can point forward to a node you haven't copied yet.",
           "First pass: create all copies and remember old -> new.",
           "Second pass: set next and random using that map."],
    tests=[([[[7, None], [13, 0], [11, 4], [10, 2], [1, 0]]], [[7, None], [13, 0], [11, 4], [10, 2], [1, 0]]),
           ([[[1, 1], [2, 1]]], [[1, 1], [2, 1]]), ([[]], []), ([[[3, None], [3, 0], [3, None]]], [[3, None], [3, 0], [3, None]])],
))

P.append(dict(
    id="merge-k-lists", title="Merge k Sorted Lists", lc="merge-k-sorted-lists", difficulty="Hard", pattern="p-heaps", priority=1,
    statement="""Merge `k` sorted linked lists into one sorted list.""",
    entry="merge_k_lists",
    runner='''def __run__(arrs):
    return list_to_arr(merge_k_lists([build_list(a) for a in arrs]))
''',
    starter='''def merge_k_lists(lists):
    pass
''',
    solution='''def merge_k_lists(lists):
    heap = [(n.val, i, n) for i, n in enumerate(lists) if n]
    heapq.heapify(heap)
    dummy = cur = ListNode()
    while heap:
        _, i, n = heapq.heappop(heap)
        cur.next = n
        cur = n
        if n.next:
            heapq.heappush(heap, (n.next.val, i, n.next))
    return dummy.next
''',
    explain="Min-heap holding the current head of each list. Pop the smallest, push its successor. The index i breaks ties so nodes are never compared. O(N log k).",
    hints=["You always need the smallest of k current heads.",
           "A min-heap gives that in O(log k).",
           "Push tuples (val, list_index, node); the index avoids comparing nodes on ties."],
    tests=[([[[1, 4, 5], [1, 3, 4], [2, 6]]], [1, 1, 2, 3, 4, 4, 5, 6]), ([[]], []), ([[[]]], []), ([[[2], [], [1]]], [1, 2])],
))
