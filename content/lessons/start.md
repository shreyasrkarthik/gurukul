@@@ id=start-how | title=How this gurukul works
## TLDR
- Every page has a **TLDR** (5 minutes) and a **Deep dive** (15–30 minutes). Read the TLDR first; go deep when you need to.
- **Camps** on the Kurukshetra map are modules. Finish lessons to earn **XP** and climb ranks: Shishya → Dhanurdhara → Rathi → Atirathi → Maharathi.
- The **Akhara** (dojo) runs real Python in your browser. Solve problems against tests. Hints from Drona cost a little XP; viewing the answer earns none.
- The **Chakravyuha** is a timed mock: coding, system design or behavioral. Getting in is easy; the point is getting out.
- **Itihasa** (your stories, numbers, company tracks) is locked with your passphrase. It's encrypted, so the public repo shows only gibberish.
- Progress lives in this browser. Use **Export** on your profile to back it up or move it to another device.

## Deep dive
### Why it's built this way
Most prep fails in one of two ways: you read a lot and can't produce an answer under pressure, or you grind problems without knowing why a pattern works. This site pairs the two. Each concept page ends with problems that use it, and each problem links back to its pattern.

### The daily loop that works
1. **Pick a sankalpa** (a daily goal) on the home page. It's small on purpose.
2. **Read one TLDR** in an area you're weak in.
3. **Solve one or two problems** in the Akhara, timed. Say your approach out loud before you type.
4. **Once a week, enter the Chakravyuha** for a full timed mock.

### How XP works
| Action | XP |
|---|---|
| Read a TLDR (mark it) | 10 |
| Finish a deep dive | 20 |
| Solve a problem (Easy / Medium / Hard) | 20 / 40 / 70 |
| Each Drona hint used | −20% of that problem's XP |
| Viewing the answer | no XP for that problem |
| Finish a Chakravyuha round | 100 |
| Daily sankalpa | 50 |

### Ranks
These are the Mahabharata's warrior grades, roughly "how many fighters one person can hold off":
- **Shishya** (student): 0 XP
- **Dhanurdhara** (archer): 300 XP
- **Rathi** (chariot warrior): 1,000 XP
- **Atirathi** (beyond a rathi): 2,500 XP
- **Maharathi** (great chariot warrior): 5,000 XP

### Astras
Astras are badges for finishing a camp or hitting a milestone. They're just for fun, but they also show at a glance which areas you've covered.

### Honest limits
- Progress is saved in this browser only (no server, because GitHub Pages is static). Export it now and then.
- The Python runner is real CPython (Pyodide) with the standard library. There's no numpy, and that's fine because interviews don't allow it either.
- System design pages are written in plain words and follow Hello Interview's topic map. They link to Hello Interview for the full version; they don't copy it.

@@@ id=start-loop | title=What an interview loop looks like
## TLDR
- A typical senior/staff loop has **4–6 rounds**: 1–2 coding, 1–2 system design, 1 behavioral/hiring manager, sometimes a domain or project deep dive.
- **Coding** tests clear thinking and clean code under time. Patterns matter more than memorized answers.
- **System design** tests whether you can scope a vague problem and defend trade-offs. At Staff it often decides the level.
- **Behavioral** tests scope and judgment. Weak behavioral answers are the most common reason for being down-leveled.
- **Senior vs Staff:** a Senior is judged on their own execution; a Staff engineer on how many other people and systems got better because of their work.

## Deep dive
### The usual rounds
- **Recruiter screen (30 min):** background, level, logistics. Ask what each round covers and which level the loop is calibrated for.
- **Technical screen (45–60 min):** one or two coding problems, sometimes on HackerRank or CoderPad.
- **Onsite or virtual loop:**
  - *Coding (1–2 rounds):* medium to hard problems. Explain, code, test.
  - *System design (1–2 rounds):* "Design X". 45–60 minutes.
  - *Behavioral / hiring manager:* past projects, conflict, failure, leadership.
  - *Project deep dive (common at Staff):* you present one system you built; they probe it hard.
  - *Domain round (team-specific):* for example data engineering, ML or infrastructure.

### What each round is really scoring
| Round | What they write in the feedback |
|---|---|
| Coding | Problem solving, code quality, testing, communication |
| System design | Scoping, trade-offs, depth in 1–2 areas, handling pushback |
| Behavioral | Scope, ownership, conflict handling, self-awareness |
| Deep dive | Real ownership ("I" vs "we"), depth, what you'd change |

### Senior vs Staff
- **Scope:** one system → problems that cross teams.
- **Problems:** solving well-defined problems → defining the problem.
- **Influence:** you don't gain authority at Staff (you still manage no one), but more people change what they do because of your work.
- **In stories:** lead with scope: how many teams, services, engineers or users it touched.

### Practical rules
- Ask the recruiter for the round list. Never walk into a loop without it.
- Join 10 minutes early. Test camera and mic the day before.
- Close every AI tool. Several companies disqualify you for outside tools.
- Send a thank-you note the same day, through the coordinator if that's how they work.

@@@ id=start-solve-aloud | title=Solving a coding problem out loud | problems=two-sum,merge-intervals
## TLDR
- **Restate** the problem and ask 2–3 clarifying questions (input size, duplicates, empty input, negatives).
- **Write 2–3 test cases first**, including one edge case.
- **Say the brute force and its cost**, then improve it. Name the pattern ("this is a sliding window").
- **Code cleanly:** good names, small helpers, no clever one-liners.
- **Walk through your tests by hand**, then state time and space complexity.
- Budget for a 45-minute round: 5 understand, 5 plan, 20 code, 10 test and discuss.

## Deep dive
### Why talking matters
The interviewer can only score what they can see. A silent correct solution scores worse than a talked-through solution with one bug you caught yourself. Thinking out loud also lets them nudge you before you sink 15 minutes into a wrong path.

### The script
1. **"Let me restate it…"** Check you understood. Repeat the example in your own words.
2. **"A few questions…"** How big is n? Can values be negative? Is the input sorted? What should I return if there's no answer?
3. **"Here are my test cases…"** A normal case, an edge case (empty, one element), and a tricky one (duplicates, all negative).
4. **"The brute force is… O(n²). We can do better because…"** This shows you see the baseline and the bottleneck.
5. **"This looks like [pattern] because [signal]."** See the pattern pages for signals.
6. **Code.** Narrate decisions, not keystrokes: "I'm using a dict so lookups are O(1)."
7. **Test by hand.** Trace a small example line by line. Fix bugs calmly.
8. **"Time is O(…), space is O(…). If the input were huge, I'd…"**

### Pattern signals cheat sheet
| You see… | Think… |
|---|---|
| "contiguous subarray/substring" + a condition | Sliding window, prefix sums |
| sorted array, "find a pair" | Two pointers, binary search |
| "minimum k such that…" with a yes/no check | Binary search on the answer |
| "next greater / warmer / bigger" | Monotonic stack |
| top/bottom k, running median, merge k things | Heap |
| grid, islands, shortest steps | BFS / DFS |
| dependencies, "order of tasks" | Topological sort |
| "all combinations / permutations / subsets" | Backtracking |
| "count ways", "min cost", overlapping choices | Dynamic programming |
| O(1) get/put with eviction | Hash map + linked list |

### When you're stuck
- Solve a smaller version by hand and watch what you do.
- Ask "what would I need to know to answer this instantly?" That's usually your data structure.
- Say it: "I'm stuck on X. I'm thinking about Y." Interviewers give hints to people who show their thinking.

@@@ id=start-sd-framework | title=The 45-minute system design framework | hello=/learn/system-design/in-a-hurry/delivery
## TLDR
- **Requirements (5 min):** 3–5 core functional requirements, plus non-functional ones (scale, latency, consistency, availability). Write them down.
- **Core entities and API (5 min):** the main nouns (User, Post, Ride…) and the endpoints that operate on them.
- **High-level design (10–15 min):** boxes and arrows that satisfy each functional requirement, one by one.
- **Deep dives (15 min):** make the design meet the non-functional requirements: scale, failure, hot spots. This is where Staff candidates win.
- **Wrap up (2–5 min):** bottlenecks, what you'd change at 10× scale, what you'd monitor.
- Do rough estimates only when they change a decision. Don't do math for show.

## Deep dive
### 1. Requirements
Split them in two:
- **Functional:** "Users can post a short link and be redirected." Keep it to the top 3; park the rest out loud ("I'll leave analytics out of scope").
- **Non-functional:** turn adjectives into numbers. "Low latency" → "redirect p99 under 100 ms". "Highly available" → "reads must work even if writes are degraded". Ask about scale: daily active users, reads vs writes, data size.

Name the **CAP choice** early when it matters: a ticket booking system needs strong consistency for seats; a news feed can be eventually consistent.

### 2. Core entities and API
List the nouns you'll store. Then sketch the API:
```
POST /urls        {long_url, alias?}  -> {short_code}
GET  /{short_code}                    -> 302 redirect
```
Prefer REST unless there's a reason for something else (real-time push → WebSockets/SSE, internal high-throughput → gRPC). Take the user's identity from the auth token, never from the request body.

### 3. High-level design
Walk each functional requirement through the system: client → load balancer / API gateway → service → database/cache/queue. Keep it simple first. A design that works for 1,000 users beats a half-finished design for a billion.

### 4. Deep dives
Pick 2–3 places where the simple design breaks:
- **Scale:** which component hits a limit first? Shard, cache, or add a queue.
- **Hot spots:** a celebrity's post, a flash sale, a viral link.
- **Consistency and contention:** two people booking the last seat.
- **Failure:** what happens when a service or region dies? Retries, idempotency, dead-letter queues.

Lead the deep dives yourself at senior+ levels. Don't wait to be asked.

### 5. Wrap up
"At 10× I'd shard X by Y; I'd watch metrics A and B; the biggest risk is Z." Leave the interviewer with a clear list of trade-offs you made on purpose.

### Common mistakes
- Jumping to boxes before agreeing on requirements.
- Naming technologies without saying why ("Kafka because we need replay and per-key ordering", not just "Kafka").
- Spending 10 minutes on back-of-envelope math that changes nothing.
- Going wide on every component instead of deep on the hard one.

@@@ id=start-behavioral | title=Behavioral answers that land (CARL)
## TLDR
- Use **CARL**: **C**ontext (2–3 lines), **A**ction (most of the time, said with "I"), **R**esult (numbers), **L**earning (what you do differently now).
- Prepare **6–8 strong stories** and map each to many question types. You don't need 40 stories.
- Every story needs **one hard decision** and **one number**.
- Say what **you** did versus the team. Interviewers specifically listen for this.
- Keep each story to **2–3 minutes**, then let them dig in. Have the follow-ups ready.

## Deep dive
### Why CARL over STAR
STAR (Situation, Task, Action, Result) is fine, but people over-spend on Situation and Task. CARL compresses setup into Context and adds **Learning**, which is what senior interviewers use to judge self-awareness.

### The shape of a strong answer
- **Context:** "Our monitoring platform ran only on AWS; every team moving to GCP needed it there first."
- **Action:** 3–4 beats, each a decision: "I chose X over Y because…", "I found the real cause by…", "I pushed back on…"
- **Result:** numbers with units and dates. If a number isn't confirmed, don't say it.
- **Learning:** one concrete change in how you work now.

### Question types to cover
- **Technical depth:** hardest problem, a silent bug, a trade-off you accepted.
- **Impact:** biggest project, tight deadline, missed deadline, cost saved.
- **Working with others:** disagreement with a senior engineer, influence without authority, many stakeholders.
- **Ownership and pressure:** an incident you led, a mistake you made.
- **Staff signals:** set direction beyond your team, made others better, fixed a problem nobody asked you to fix.
- **Growth:** feedback you received, a weakness, what you'd do differently.

### Traps
- **"We" all the way through.** Use "we" for context, "I" for actions.
- **No conflict in a conflict story.** Name the disagreement and how it was resolved.
- **Blaming people.** Especially for failure stories. Lead with what you changed.
- **Unsupported numbers.** One made-up number can sink a whole story when they probe it.

Your own story bank, mapped to questions, is in **Itihasa** (unlock with your passphrase).
