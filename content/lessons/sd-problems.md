@@@ id=d-bitly | title=Design a URL shortener (Bitly) | hello=/learn/system-design/problem-breakdowns/bitly
## TLDR
- **Requirements:** create short code for a long URL (optional custom alias, expiry); redirect fast. Reads ≫ writes (~100:1).
- **Code generation:** a global counter (Redis INCR or ID ranges per server) encoded in **base62** gives short, unique codes without collisions. Hashing + collision checks also works.
- **Redirect path:** cache code → URL in Redis/CDN; return **302** (keeps analytics) or 301 (browser caches forever).
- **Storage:** one table `code → long_url, user, expires_at`. Billions of rows still fit a sharded KV store or Postgres.
- **Deep dives:** uniqueness at scale, hot links, analytics without slowing redirects (log clicks to a queue).

## Deep dive
### API
```
POST /urls {long_url, alias?, expires_at?} -> {short_url}
GET /{code} -> 302 Location: long_url
```

### Generating codes
- **Counter + base62:** 7 base62 chars = 62^7 ≈ 3.5 trillion codes. Hand each app server a **block of IDs** (e.g. 1,000 at a time) from Redis/DB so the counter isn't hit per request. Downside: sequential codes are guessable; add a reversible shuffle if that matters.
- **Hash (MD5/SHA) of URL, take 7 chars:** check for collisions with a conditional insert; retry with a salt.
- **Custom alias:** conditional insert (`INSERT … ON CONFLICT DO NOTHING`), and fail if taken.

### Scale
100M new URLs/month ≈ 40 writes/sec. Redirects maybe 10K/sec with spikes. Redis cache in front of the DB answers most redirects; a CDN can serve the hottest.

### Analytics
Don't write to the DB on every click. Emit a click event to Kafka; aggregate asynchronously.

### Trade-offs to say
302 vs 301 (analytics vs caching), counter vs hash (no collisions vs no coordination), expiring links (TTL + lazy cleanup).

@@@ id=d-rate-limiter | title=Design a distributed rate limiter | hello=/learn/system-design/problem-breakdowns/distributed-rate-limiter
## TLDR
- **Where:** at the API gateway, keyed by user ID, API key or IP. Return **429** with `Retry-After`.
- **Algorithms:** fixed window (simple, bursty at edges), sliding window log (exact, memory-heavy), sliding window counter (good approximation), **token bucket** (allows bursts, most common).
- **State in Redis**, updated atomically (Lua script or INCR + EXPIRE). One network hop per request.
- **Scale:** shard keys across Redis Cluster; optionally a local in-memory pre-check to cut Redis calls.
- **Failure policy:** if Redis is down, **fail open** (allow) for most APIs, fail closed for sensitive ones.

## Deep dive
### Token bucket
Each key has `tokens` and `last_refill`. On request: add `rate × elapsed`, cap at `capacity`, allow if tokens ≥ 1 and subtract one. Store both fields in a Redis hash and update them in one Lua script for atomicity.

### Sliding window counter
`count = current_window + previous_window × overlap_fraction`. Two counters per key; accurate enough and cheap.

### Configuration
Rules per endpoint and tier (`free: 100/min`, `pro: 1000/min`) in a config store; gateways cache the rules.

### Multi-region
Limits per region (simpler, slightly over-permissive globally) or async sync of counters. Exact global limits need cross-region coordination and add latency; usually not worth it.

### Coding cousins
Logger Rate Limiter and Design Hit Counter are the small, in-memory versions of this design.

@@@ id=d-news-feed | title=Design a news feed | hello=/learn/system-design/problem-breakdowns/fb-news-feed
## TLDR
- **Requirements:** post, follow, see a feed of followees' posts newest first, paginated. Eventual consistency is fine.
- **Core choice:** **fan-out on write** (precompute each follower's feed) vs **fan-out on read** (merge at read time). Use a **hybrid**: precompute for normal users, merge celebrity posts at read time.
- **Storage:** posts in a DB (sharded by post or author); follow graph in a KV/graph store; feeds as lists of post IDs in Redis.
- **Pagination:** cursor by timestamp/post ID.
- **Deep dives:** celebrity fan-out, feed cache misses for inactive users, ranking (optional).

## Deep dive
### Write path
1. User posts → store in Posts DB.
2. Emit `post_created` to Kafka.
3. Fan-out workers fetch the author's followers and push the post ID into each follower's feed list in Redis (trim to ~1,000 items).
4. Authors with more than ~100K followers skip fan-out.

### Read path
1. Read the precomputed feed (post IDs) from Redis.
2. Merge recent posts from followed celebrities.
3. Hydrate post IDs → post content (batch get, cached).

### Edge cases
- Inactive users: don't keep their feed hot; rebuild on login.
- Unfollow: filter at read time; clean up lazily.
- Deleted posts: filter during hydration.

### Numbers
500M DAU × 10 feed reads/day ≈ 60K reads/sec. Fan-out writes: 100M posts/day × 200 followers ≈ 230K feed inserts/sec. That's why fan-out is async and celebrities are special-cased.

@@@ id=d-chat | title=Design a chat app (WhatsApp) | hello=/learn/system-design/problem-breakdowns/whatsapp
## TLDR
- **Requirements:** 1:1 and group messages, delivery when the recipient is offline, sent/delivered/read receipts, history across devices.
- **Connections:** clients keep a **WebSocket** to a chat server; a **session registry** maps user → server.
- **Routing:** sender's server publishes to the recipient's server (pub/sub keyed by user) or stores for later if offline.
- **Storage:** messages in a write-optimized store (Cassandra-style) keyed by conversation, sorted by time; per-device "inbox" of undelivered messages.
- **Deep dives:** offline delivery and acks, groups (fan-out per member), ordering, multi-device.

## Deep dive
### Send flow
1. A sends to its chat server over the WebSocket.
2. Server persists the message (conversation_id, message_id/timestamp) → ack "sent" to A.
3. Looks up B's connected server(s) in the registry; publishes the message there.
4. B's server pushes it over B's socket; B acks → "delivered" status flows back to A.
5. If B is offline: message waits in B's inbox; push notification sent; delivered on reconnect.

### Ordering
Per conversation, use a monotonically increasing sequence (server-assigned) so clients sort consistently. Global ordering isn't needed.

### Groups
Small groups: fan-out to each member's inbox. Large groups/channels: members pull from the channel log.

### Scale notes
Hundreds of thousands of connections per server. Registry in Redis with TTL heartbeats. End-to-end encryption means servers only route ciphertext.

@@@ id=d-notifications | title=Design a notification system | hello=/learn/system-design/problem-breakdowns/notification-system
## TLDR
- **Requirements:** send push, email, SMS and in-app notifications from many internal services; respect user preferences and quiet hours; don't send duplicates; handle spikes.
- **Flow:** API → validate + check preferences → **queue per channel** → channel workers → providers (APNs/FCM, SES, Twilio).
- **Idempotency key** per notification to avoid double sends on retries.
- **Rate limit** per user and per provider; **retry** with backoff; **dead-letter** failures.
- Track status (queued, sent, delivered, opened) for debugging and analytics.

## Deep dive
### Components
- **Notification API:** accepts `{user_id, template, data, channels, idempotency_key, send_at?}`.
- **Preference service:** opt-outs, quiet hours, frequency caps.
- **Template service:** renders per channel and locale.
- **Scheduler:** delayed/scheduled sends (time-indexed table or delay queue).
- **Queues per channel and priority:** a flood of marketing email must not delay password resets.
- **Workers:** call providers, handle provider rate limits, retry transient errors.

### Batching
Digest low-priority notifications ("5 people liked your post").

### Reliability
At-least-once from queues + idempotency keys at the worker (`SET notif:<key> NX`) gives effectively once. Provider outages: failover to a second provider for SMS/email.

@@@ id=d-job-scheduler | title=Design a distributed job scheduler | hello=/learn/system-design/problem-breakdowns/job-scheduler
## TLDR
- **Requirements:** schedule one-off and recurring (cron) jobs, run each **at least once** (ideally once) near its time, retry failures, show status and history.
- **Storage:** jobs table (definition, schedule) + executions table indexed by `run_at`.
- **Two stages:** a **scheduler** finds jobs due soon and puts them on a queue; **workers** execute.
- Avoid double execution: claim executions with a conditional update or lease; make jobs idempotent anyway.
- **Deep dives:** precision (seconds vs minutes), scaling the "find due jobs" query, stuck jobs, priorities.

## Deep dive
### Finding due jobs
Every few seconds: `SELECT … WHERE run_at <= now() + 1 min AND status = 'scheduled'`, then enqueue with a delay so they fire on time. Partition the table by time bucket; shard scheduler instances by job ID range so they don't overlap.

### Claiming
`UPDATE executions SET status='running', worker=$w, lease_until=now()+30s WHERE id=$id AND status='queued'`. Workers heartbeat to extend the lease; a sweeper requeues expired leases.

### Recurring jobs
After a run, compute the next `run_at` from the cron expression and insert the next execution.

### Cousins
Event-driven automation engines (like StackStorm) and DAG schedulers (like Airflow) are close relatives. Lock leaks and stuck leases are the classic real-world failure modes of claiming logic.

@@@ id=d-metrics | title=Design a metrics monitoring & alerting system | hello=/learn/system-design/problem-breakdowns/metrics-monitoring
## TLDR
- **Requirements:** ingest metrics from many hosts/services, store time series, query dashboards, evaluate alert rules, notify on-call.
- **Ingest:** agents push (or the system pulls) → **Kafka** buffer → ingestion workers → **time-series DB**.
- **Storage:** TSDB with compression (delta-of-delta, Gorilla), **downsampling** for old data, retention tiers.
- **Alerting:** rule evaluator queries recent windows; dedupe, group and route alerts; avoid flapping with "for 5 minutes" conditions.
- **Deep dives:** high cardinality labels, late data, the monitoring system's own availability.

## Deep dive
### Data model
`metric_name{label=value,…} → [(timestamp, value)]`. Each unique label combination is a separate series; cardinality (user_id as a label!) is the classic way to blow up memory.

### Write path
Agents batch points every 10–60 s → load balancer → Kafka (partition by series) → writers append to the TSDB. Kafka absorbs spikes and lets you replay.

### Read path
Dashboards query ranges; precomputed rollups (1 min → 1 h) make long ranges fast.

### Alerting
Evaluators run rules every N seconds, keep state (pending → firing → resolved), send to an alert manager that groups, silences and routes to PagerDuty/Slack.

### Use your own systems
If you've run or built monitoring infrastructure, map each box to something real you've operated. Real examples beat textbook ones.

@@@ id=d-ad-clicks | title=Design an ad click aggregator | hello=/learn/system-design/problem-breakdowns/ad-click-aggregator
## TLDR
- **Requirements:** record clicks and redirect the user fast; advertisers query click counts per ad per minute/hour; data must be accurate (it's billed).
- **Click path:** click hits a redirect service → logs event to **Kafka** → 302 to the advertiser. Never block the redirect on analytics.
- **Aggregation:** stream processor (Flink) with **1-minute tumbling windows** keyed by ad_id → writes to an OLAP store.
- **Accuracy:** dedupe by click/impression ID; a **batch reconciliation** job over raw events in the data lake corrects the streaming totals.
- **Deep dives:** hot ads (split keys), late events (watermarks), idempotent sinks.

## Deep dive
### Pipeline
```
click -> redirect svc -> Kafka(raw_clicks) -> Flink(window by ad_id, minute) -> OLAP (Pinot/Druid/ClickHouse)
                                       \-> S3/GCS raw (Parquet) -> hourly batch reconciliation
```

### Exactly-once-ish counts
Kafka retains raw events, Flink checkpoints state + offsets, sinks upsert by `(ad_id, minute)`. Duplicates from client retries are filtered by a click ID (signed into the redirect URL).

### Hot ads
Key by `ad_id#random(0..N)` for the first aggregation, then sum the N partial counts.

### Why both stream and batch
Streaming gives minute-level freshness; batch over raw data is the source of truth for billing.

@@@ id=d-web-crawler | title=Design a web crawler | hello=/learn/system-design/problem-breakdowns/web-crawler
## TLDR
- **Requirements:** crawl billions of pages, extract text/links, be **polite** (robots.txt, per-domain rate limits), avoid duplicates, survive failures.
- **Frontier:** a queue of URLs to fetch, partitioned **per domain** so politeness is easy to enforce.
- **Fetchers** download pages → store raw HTML in object storage → **parsers** extract links → dedupe → back to the frontier.
- **Dedupe:** URL normalization + a seen-set (Bloom filter or KV); content hashes to skip duplicate pages.
- **Deep dives:** politeness at scale, DNS caching, crawler traps, recrawl priorities.

## Deep dive
### Pipeline stages with queues between them
Separate stages (fetch, parse, store) connected by queues so each scales on its own and failures retry independently. Keep fetch state in the queue (retries, last error).

### Politeness
One worker (or one queue) owns a domain at a time; sleep between requests per robots.txt crawl-delay. Cache robots.txt per domain.

### Scale
1B pages / 5 days ≈ 2,300 pages/sec. At ~500 KB per page that's ~1 GB/sec of download: hundreds of fetcher machines, bandwidth is the bottleneck.

### Traps
Infinite calendars, session IDs in URLs: cap depth per domain, normalize query params, cap pages per domain.

@@@ id=d-distributed-cache | title=Design a distributed cache | hello=/learn/system-design/problem-breakdowns/distributed-cache | problems=lru-cache,lfu-cache
## TLDR
- **Requirements:** get/put/delete with TTL, sub-millisecond latency, scale beyond one machine's memory, survive node loss.
- **Each node:** hash map + **LRU** eviction (the LRU Cache problem, for real) + TTL handling.
- **Distribution:** **consistent hashing** with virtual nodes; clients (or a proxy) route keys to nodes.
- **Availability:** replicate each key to R nodes (or primary + replica per shard); fail over on node loss.
- **Deep dives:** hot keys, rebalancing when adding nodes, consistency between replicas.

## Deep dive
### Routing
Client library holds the ring (from a config service like ZooKeeper/etcd) and sends each key to its node. Alternative: a proxy tier (Twemproxy-style) so clients stay simple.

### Eviction and TTL
LRU via hash map + doubly linked list; TTL via lazy expiry (check on read) plus a background sampler that deletes expired keys.

### Hot keys
Detect them (counting), then replicate a hot key across several nodes and spread reads, or cache it inside the app for a few seconds.

### Consistency
Async replication: a read from a replica may be stale. For a cache that's usually fine. Writes: last-write-wins.

@@@ id=d-ticketmaster | title=Design a ticket booking system (Ticketmaster) | hello=/learn/system-design/problem-breakdowns/ticketmaster
## TLDR
- **Requirements:** browse/search events, view seat map, **reserve** seats for a few minutes, pay, **never double-book**. Huge spikes for popular events.
- **Consistency for seats:** Postgres with conditional updates or row locks; seat states available → reserved (TTL) → booked.
- **Reservations expire:** store `reserved_until`, or a Redis lock with TTL; a cleanup job releases stale holds.
- **Spikes:** a **virtual waiting room** queue admits users at a safe rate; cache event pages and seat maps (with short TTLs).
- **Search:** Elasticsearch fed by CDC; eventual consistency is fine there.

## Deep dive
### Booking flow
1. User picks seats → `UPDATE seats SET status='reserved', user=$u, reserved_until=now()+10min WHERE id IN (…) AND status='available'`. Must update all rows or roll back.
2. Payment via provider (idempotency key = booking ID).
3. On success → `status='booked'`. On failure/timeout → release.

### Why not cache availability?
Stale availability means users click seats that are gone. Cache the seat map layout; fetch live status (or push updates via SSE) for hot events.

### Waiting room
Users get a queue position (Redis sorted set by arrival time); every few seconds the system admits the next N. Protects the booking DB from 1M simultaneous users.

@@@ id=d-top-k | title=Design top-K (trending / most viewed) | hello=/learn/system-design/problem-breakdowns/top-k
## TLDR
- **Requirements:** top K items (videos, hashtags) for windows like last hour/day/all-time, low-latency reads, huge event volume.
- **Exact approach:** stream processor counts per item per minute window, then a heap keeps the top K; precompute windows and serve from cache.
- **Approximate approach:** **Count-Min Sketch** + a heap per window, memory-bounded and fast; reconcile with batch for exact numbers.
- **Scale:** partition counting by item ID, then merge per-partition top-Ks into a global top-K.
- Say the trade-off: exactness vs memory/latency.

## Deep dive
### Two-level aggregation
1. Kafka (views) partitioned by video_id → counters per video per minute.
2. Each partition emits its local top K per window.
3. A merger combines local top-Ks into the global top K (correct because every video lives in exactly one partition).
4. Store results per window in Redis for reads.

### Sliding windows
Keep minute buckets; the "last hour" is the sum of 60 buckets. Drop the oldest bucket as time moves.

### Count-Min Sketch
A small 2D array of counters with several hash functions; estimates counts with bounded over-counting. Great when the item space is huge.

@@@ id=d-dropbox | title=Design file storage & sync (Dropbox) | hello=/learn/system-design/problem-breakdowns/dropbox
## TLDR
- **Requirements:** upload/download files, share, sync changes across devices, support large files.
- **Bytes vs metadata:** files in **object storage** via pre-signed URLs; metadata (names, folders, versions, chunk lists) in a DB.
- **Chunking:** split files into ~4 MB chunks, hash each; upload only missing chunks (resume + dedupe).
- **Sync:** each device keeps a cursor; a change log per user/namespace lets devices fetch "what changed since X"; push a hint via WebSocket/long poll.
- **Conflicts:** last writer wins plus "conflicted copy" files, the simple approach Dropbox users know.

## Deep dive
### Upload
Client chunks and hashes → asks the server which chunk hashes are missing → uploads those directly to storage → commits a new file version (list of chunk hashes) in the metadata DB.

### Download / sync
Device asks "changes since cursor 1234" → gets new file versions → downloads only chunks it doesn't have.

### Sharing
Permission rows on folders; download URLs signed per request after a permission check.

### Scale points
Metadata DB sharded by user/namespace; chunk store deduped globally by hash; CDN for popular shared files.

@@@ id=d-payments | title=Design a payment system | hello=/learn/system-design/problem-breakdowns/payment-system
## TLDR
- **Requirements:** accept payments via external processors, never charge twice, keep an exact record of money movement, handle async results (webhooks).
- **Idempotency everywhere:** client idempotency key → payment record → processor idempotency key.
- **State machine:** created → authorized → captured → settled (or failed/refunded), persisted in a transactional DB.
- **Ledger:** append-only **double-entry** ledger; balances are derived, never edited in place.
- **Reconciliation:** daily jobs compare your ledger with processor settlement files and flag mismatches.

## Deep dive
### Flow
1. `POST /payments {amount, currency, idempotency_key}` → insert payment row (unique key) in `created`.
2. Call processor with the same key → `authorized`.
3. Processor sends a webhook → verify signature → update state (idempotently, by processor event ID).
4. Capture later (on shipment) → `captured`; ledger entries written in the same transaction.

### Why double-entry
Every movement debits one account and credits another; sums always balance. Easy to audit; bugs show up as imbalances.

### Failure handling
Timeouts with the processor are the hard case: you don't know if the charge happened. Retry with the same idempotency key, or query the processor's status before retrying. Never "just try again" with a new key.

### Consistency
Strong consistency for the payment record and ledger (single Postgres or a distributed SQL DB). Everything else (receipts, analytics) can be async via the outbox pattern.

@@@ id=d-youtube | title=Design video upload & streaming (YouTube) | hello=/learn/system-design/problem-breakdowns/youtube
## TLDR
- **Requirements:** upload large videos, process them, stream smoothly to many devices worldwide.
- **Upload:** resumable multipart upload straight to object storage via pre-signed URLs.
- **Processing:** a pipeline (DAG) splits video into segments, **transcodes** each into several resolutions/bitrates in parallel, creates manifests (HLS/DASH) and thumbnails.
- **Streaming:** **adaptive bitrate**: the player fetches small segments from a **CDN** and switches quality based on bandwidth.
- **Metadata** (title, status, views) in a DB; view counts aggregated asynchronously.

## Deep dive
### Processing DAG
upload complete event → split into GOP-aligned chunks → transcode chunks in parallel (CPU/GPU workers) → assemble per-resolution playlists → mark video ready. A workflow engine handles retries per chunk.

### CDN strategy
Popular videos are cached at the edge; the long tail is fetched from origin storage on demand. Pre-warm the CDN for expected hits.

### Cost
Storage (several renditions per video) and egress dominate. Store fewer renditions for unpopular videos; transcode more only when views grow.
