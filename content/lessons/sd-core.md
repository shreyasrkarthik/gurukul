@@@ id=sd-numbers | title=Numbers to know | hello=/learn/system-design/core-concepts/numbers-to-know
## TLDR
- **1 day ≈ 100,000 seconds.** So 1M requests/day ≈ 12/sec average; plan peak at 2–3× (sometimes 10× for spiky traffic).
- **Latency ladder:** memory ~100 ns · SSD read ~100 µs · same-region network round trip ~0.5–1 ms · cross-region 50–150 ms.
- **One modern server** handles thousands to tens of thousands of simple requests/sec and has 100s of GB of RAM. Don't shard what fits on one box.
- **One Postgres** handles thousands of writes/sec and many thousands of reads/sec; with replicas, a lot more reads. Redis: ~100K ops/sec per node.
- **Kafka**: a single partition does tens of MB/sec; a cluster does millions of messages/sec.
- Only do math when it **changes a decision** (one DB vs sharding, cache or not).

## Deep dive
### Quick conversions
| Per day | Per second (avg) |
|---|---|
| 1 million | ~12 |
| 100 million | ~1,200 |
| 1 billion | ~12,000 |

### Storage
- A row with a few IDs and a timestamp: ~100 bytes. 1B rows ≈ 100 GB, which fits on one machine's disk.
- A tweet-sized text record: ~1 KB. 100M/day ≈ 100 GB/day ≈ 36 TB/year.
- An image: ~200 KB–2 MB. Video: MBs to GBs per item. These go to **object storage**, never the database.

### Modern hardware is big
People under-estimate single machines. A big cloud instance today has 64+ cores, 256 GB–2 TB of RAM and fast NVMe disks. A whole working set of 50 GB fits in memory. Say this when you choose *not* to shard: it shows judgment.

### Latency budget thinking
If a request must finish in 200 ms and crosses regions once (~100 ms), you have ~100 ms left for everything else. That's why cross-region synchronous calls on the hot path are a red flag.

### Using numbers in the interview
- "100M DAU × 5 reads = 500M reads/day ≈ 6K/sec, peak ~20K/sec. One DB won't serve that comfortably, so I'll cache the hot reads."
- "Writes are ~100/sec. A single Postgres primary is fine."
Two sentences, then move on.

@@@ id=sd-networking | title=Networking essentials | hello=/learn/system-design/core-concepts/networking-essentials
## TLDR
- **TCP** is reliable and ordered (most APIs). **UDP** is fast and lossy (video calls, games, DNS).
- **HTTP/1.1** opens many connections; **HTTP/2** multiplexes streams on one connection; **gRPC** is HTTP/2 + binary protobuf, great for internal service-to-service calls.
- **Real-time to clients:** polling (simple) → long polling → **SSE** (server push, one direction) → **WebSockets** (two-way).
- **Load balancers:** L4 (TCP, fast, no content awareness) vs L7 (HTTP, routes by path/header, terminates TLS).
- **DNS + CDN** put static content close to users. TLS usually terminates at the load balancer or edge.

## Deep dive
### Layers that come up
- **L4 (transport):** TCP/UDP, IP + port. An L4 load balancer just forwards connections.
- **L7 (application):** HTTP. An L7 balancer can route `/api/*` to one service and `/static/*` to another, retry, rate limit and add auth.

### Choosing a real-time channel
| Need | Use |
|---|---|
| Updates every few seconds are fine | Polling |
| Server pushes updates, client rarely sends | SSE |
| Chat, games, collaborative editing | WebSockets |
| Audio/video | WebRTC (UDP underneath) |

WebSockets are **stateful**: the load balancer must keep a client on the same server, and you need a way to route a message to whichever server holds the user's connection (often pub/sub via Redis or Kafka).

### Timeouts, retries, backoff
- Always set timeouts on network calls.
- Retry only **idempotent** operations, with **exponential backoff + jitter** so you don't cause a thundering herd.
- **Circuit breakers** stop calling a dependency that's clearly down and fail fast instead.

### Inside a service mesh
Sidecar proxies (Envoy/Istio) add mTLS, retries and metrics without code changes. They can also break things that already do their own TLS.

### Regions and latency
Same region: ~1 ms. Across a continent: ~50–70 ms. Across the world: 150+ ms. Keep synchronous calls inside one region; replicate asynchronously across regions.

@@@ id=sd-api-design | title=API design | hello=/learn/system-design/core-concepts/api-design
## TLDR
- Default to **REST**: resources as nouns (`/users/{id}/posts`), HTTP verbs as actions, proper status codes.
- **GraphQL** when clients need flexible shapes from many resources (mobile apps). **gRPC** for internal, high-throughput, typed calls.
- **Pagination:** cursor-based (`?after=<id>`) for feeds and big tables; offset only for small, stable lists.
- Identity comes from the **auth token**, never from a `user_id` in the body.
- Make writes **idempotent** with an `Idempotency-Key` so client retries are safe.

## Deep dive
### REST in practice
```
GET    /events/{id}
GET    /events?city=SF&after=cursor123&limit=20
POST   /events/{id}/bookings        {seat_ids}     -> 201 {booking_id}
DELETE /bookings/{id}
```
- 200 OK, 201 Created, 400 bad input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 429 rate limited, 5xx server problems.

### Pagination
- **Offset** (`?page=5`): simple, but slow on deep pages and items shift when new ones are inserted.
- **Cursor** (`?after=<last_id or timestamp>`): stable and fast with an index. Use for feeds, logs, search results.

### Versioning
`/v1/...` in the path, or a header. Add fields freely; never change the meaning of an existing field.

### Idempotency
Client sends `Idempotency-Key: <uuid>` on POST. The server stores key → result for a while; a retry with the same key returns the stored result instead of charging the card twice.

### Rate limiting and auth
- Rate limit at the API gateway per user/API key; return 429 with `Retry-After`.
- Auth: JWT or session token validated at the gateway; services trust the gateway's verified identity.

### In the interview
Write 3–5 endpoints that cover the functional requirements. Don't design every field. Mention pagination and idempotency only where they matter.

@@@ id=sd-data-modeling | title=Data modeling & choosing a database | hello=/learn/system-design/core-concepts/data-modeling
## TLDR
- **Default to a relational DB (Postgres)**: transactions, joins, constraints, mature tooling. Move off it only with a reason.
- **Key-value (DynamoDB, Redis):** fast lookups by key at huge scale; design tables around access patterns.
- **Wide-column (Cassandra, Bigtable):** very high write volume, time series, "all items for a partition key, sorted".
- **Document (MongoDB):** flexible JSON per entity. **Search (Elasticsearch):** full-text and filters. **Warehouse (BigQuery, Snowflake):** analytics.
- Model from **access patterns**: list the queries first, then choose keys and indexes.

## Deep dive
### Normalize vs denormalize
- **Normalized:** each fact stored once; joins at read time. Consistent, flexible.
- **Denormalized:** copy data where it's read (a post stores the author's name). Fast reads; updates must fan out.
Most real systems normalize in the source of truth and denormalize into caches, search indexes or read models.

### Choosing quickly
| Need | Pick |
|---|---|
| Money, bookings, inventory (correctness) | Postgres/MySQL with transactions |
| Simple key lookups at massive scale | DynamoDB |
| Huge append-heavy writes, time series | Cassandra / Bigtable / a TSDB |
| Text search, fuzzy match, facets | Elasticsearch (fed from the primary DB) |
| Ad-hoc analytics over TBs | BigQuery / Snowflake / a lakehouse |
| Caching, counters, leaderboards | Redis |
| Files, images, video | Object storage (S3/GCS) + metadata in a DB |

### Keys decide everything in NoSQL
In Cassandra/DynamoDB, the **partition key** decides which node holds the data, and the **sort key** decides order within it. A query that doesn't use the partition key is a full scan. Pick keys so every hot query hits one partition, and so no single partition gets too hot (a celebrity's feed).

### Saying it well
"Bookings need transactions to avoid double-selling seats, so Postgres. Search over event names goes to Elasticsearch, fed by CDC from Postgres. The two stay eventually consistent, which is fine for search."

@@@ id=sd-indexing | title=Database indexing | hello=/learn/system-design/core-concepts/db-indexing
## TLDR
- An index is a **sorted copy of some columns** pointing at rows. It turns scans into lookups, but every write must update it.
- **B-tree** (default in Postgres/MySQL): equality, ranges, sorting. **Hash**: equality only. **LSM trees** (Cassandra, RocksDB): fast writes, compaction in the background.
- **Composite index** `(a, b)` helps queries on `a` or `a AND b`, not on `b` alone (leftmost prefix rule).
- Specialized: **inverted index** (full-text), **geospatial** (geohash, quadtree, R-tree), **vector** (HNSW) for similarity.
- Index the columns in your hot `WHERE`, `JOIN` and `ORDER BY` clauses. Don't index everything.

## Deep dive
### B-tree vs LSM
- **B-tree:** updates pages in place. Great reads, decent writes. Most relational DBs.
- **LSM tree:** writes go to an in-memory table, then flush to sorted files; background compaction merges files. Very fast writes; reads may check several files (Bloom filters help). Cassandra, ScyllaDB, RocksDB.

### Composite indexes
`CREATE INDEX ON orders (user_id, created_at)`:
- ✅ `WHERE user_id = ? ORDER BY created_at DESC LIMIT 20` (feeds!)
- ✅ `WHERE user_id = ?`
- ❌ `WHERE created_at > ?` alone

### Covering index
If the index contains every column the query needs, the DB never touches the table. Great for hot read paths.

### Costs
Each index slows inserts and updates and takes disk. For write-heavy tables, keep indexes few.

### Not indexes (BigQuery)
Warehouses like BigQuery don't use traditional indexes. You **partition** (by date) so queries scan less, and **cluster** (sort within partitions) to prune further. Say "clustered", not "indexed".

### Specialized
- Full-text: inverted index (word → documents), as in Elasticsearch.
- Location: geohash prefixes or quadtrees ("find drivers within 2 km").
- Embeddings: HNSW graphs for approximate nearest neighbours.

@@@ id=sd-caching | title=Caching | hello=/learn/system-design/core-concepts/caching | problems=lru-cache
## TLDR
- Cache **hot, read-heavy, expensive** data close to where it's needed: browser/CDN → API → Redis → DB.
- **Cache-aside** (most common): read cache; on miss read DB and fill the cache. On write, update DB then **delete** the cache key.
- Choose a **TTL** and an **eviction policy** (LRU is the default).
- Watch for **stampedes** (many misses at once), **hot keys** (one key overloads a shard) and **stale data**.
- Caches hide load; they don't fix a broken data model. Know what happens when the cache is empty or down.

## Deep dive
### Patterns
| Pattern | How | When |
|---|---|---|
| Cache-aside | app reads cache, falls back to DB, fills cache | default |
| Write-through | write cache and DB together | reads must be fresh right after write |
| Write-behind | write cache, flush to DB later | write-heavy, can tolerate some loss |
| Read-through | cache library loads from DB itself | when your cache layer supports it |

### Invalidation
"Delete on write" is safer than "update on write" (avoids races where an old value overwrites a new one). Pair it with a TTL as a safety net.

### Stampede protection
- **Request coalescing:** one request rebuilds the key, others wait.
- **Early refresh:** refresh before expiry when a key is hot.
- **Jittered TTLs:** don't expire millions of keys at the same second.

### Hot keys
A viral item's key on one Redis shard can melt it. Options: replicate the key under several names (`key#1..#N`) and pick randomly; keep a tiny in-process cache in each app server for a few seconds.

### Where caches live
- **CDN:** static files, images, video segments, sometimes API responses.
- **In-process:** fastest, but each server has its own copy (consistency issues).
- **Distributed (Redis/Memcached):** shared, one network hop (~1 ms).

### Saying it in the interview
"Event pages are read 1000× more than written. I'll cache them in Redis with cache-aside and a 5-minute TTL, and delete the key when an event is updated. Seat availability is NOT cached because it must be exact."

@@@ id=sd-sharding | title=Sharding (partitioning) | hello=/learn/system-design/core-concepts/sharding
## TLDR
- Shard when **one machine can't hold the data or handle the writes**. Not before. Read load alone can usually be solved with replicas and caches.
- **Shard key** is the big decision: it should spread load evenly and keep each common query on **one shard**.
- **Hash sharding:** even spread, no range queries. **Range sharding:** good for ranges, risk of hot ranges (all writes go to "today").
- Cross-shard queries and transactions are expensive. Design so they're rare.
- Plan for **resharding**: consistent hashing or many small virtual shards make it less painful.

## Deep dive
### Picking a shard key
Good keys have **high cardinality**, **even traffic** and match the **main access pattern**.
- Chat app: shard messages by `conversation_id`; a conversation's messages stay together.
- Multi-tenant SaaS: shard by `tenant_id` (watch out for one huge tenant).
- Bad: shard by `country` (US is huge) or by `created_date` for writes (today's shard gets everything).

### Strategies
| Strategy | Pros | Cons |
|---|---|---|
| Hash(key) % N | even | resharding moves almost everything |
| Consistent hashing | adding nodes moves ~1/N of keys | needs virtual nodes for balance |
| Range | range scans | hot spots |
| Directory (lookup table) | full control | the directory is a dependency |

### Hot partitions
Celebrity problem: one user's data gets 1000× traffic. Fixes: split that key (`user#shard_n`), cache it, or handle "big" entities with a separate path.

### Cross-shard work
- Global secondary indexes (e.g. "find user by email" when sharded by id): keep a separate lookup table.
- Transactions across shards: avoid; use sagas/outbox, or co-locate the data.

### Say the trade-off
"Sharding by user_id keeps a user's timeline on one shard, so reads are single-shard. The cost is that 'trending across all users' needs a scatter-gather or a separate pipeline."

@@@ id=sd-consistent-hashing | title=Consistent hashing | hello=/learn/system-design/core-concepts/consistent-hashing
## TLDR
- Place nodes and keys on a **hash ring**; each key belongs to the next node clockwise.
- Adding or removing a node moves only **~1/N of the keys**, instead of nearly all of them with `hash % N`.
- **Virtual nodes** (each server at many ring points) even out the load and spread a dead node's keys across many survivors.
- Used by Cassandra, DynamoDB, distributed caches and many load balancers.
- Mention it when you need to **add or remove cache/storage nodes without a mass reshuffle**.

## Deep dive
### Why `hash % N` hurts
Going from 4 to 5 servers changes `hash % N` for about 80% of keys, which empties a cache cluster all at once and floods the database.

### The ring
```
hash(node) -> positions on 0..2^32
hash(key)  -> position; walk clockwise to the first node
```
Adding a node takes over only the keys between it and its predecessor.

### Virtual nodes
Each physical server gets 100–200 points on the ring. Benefits: smoother balance, and when one server dies its load spreads over many others rather than one neighbour. You can also give bigger machines more points.

### Replication on the ring
Store each key on the next **R** distinct nodes clockwise (Cassandra/Dynamo style). Reads/writes then use quorums (see the consistency page).

### Alternatives
- **Rendezvous (highest random weight) hashing:** for each key, pick the node with the highest hash(key, node). Simple, no ring.
- **Jump consistent hash:** tiny and fast when nodes are numbered and only added at the end.

@@@ id=sd-cap | title=CAP, consistency & replication | hello=/learn/system-design/core-concepts/cap-theorem
## TLDR
- During a **network partition**, a distributed system must choose **consistency** (refuse some requests) or **availability** (answer, maybe with stale data).
- Choose **per feature**: bookings, payments, inventory → consistency. Feeds, likes, profile views → availability.
- **Replication:** leader–follower (simple; followers lag), multi-leader (multi-region writes; conflicts), leaderless with quorums (Dynamo/Cassandra).
- **Quorums:** with N replicas, write W and read R; if **R + W > N**, reads see the latest write.
- Know the weaker guarantees: **read-your-writes**, **monotonic reads**, **eventual consistency**.

## Deep dive
### CAP in practice
Partitions are rare but real. The useful question is "when things break, should this feature fail or serve stale data?" Also mention **PACELC**: even without partitions, you trade **latency vs consistency** (synchronous replication is slower).

### Leader–follower
- Writes go to the leader; followers replicate (async usually).
- Reads from followers may be stale. Fix for "I just posted and can't see it": route a user's reads to the leader for a few seconds after they write (**read-your-writes**).
- Failover: promote a follower. Risk: losing the last few async writes, or **split brain** if two nodes think they lead (use consensus: Raft/ZooKeeper/etcd).

### Quorums
N = 3, W = 2, R = 2 → R + W = 4 > 3, so every read overlaps the latest write. Lower W or R trades consistency for latency and availability. Conflicts are resolved by last-write-wins (timestamps) or by keeping versions (vector clocks / CRDTs).

### Consistency levels to name
| Level | Meaning |
|---|---|
| Strong (linearizable) | everyone sees the latest write |
| Read-your-writes | you always see your own writes |
| Monotonic reads | you never go back in time |
| Eventual | replicas converge eventually |

### Consensus
Raft/Paxos keep a replicated log agreed by a majority. Used for leader election and metadata (etcd in Kubernetes, ZooKeeper for Kafka's older versions). You rarely implement it; you choose a system that has it.

@@@ id=sd-queues | title=Queues, streams & async processing | hello=/learn/system-design/deep-dives/kafka
## TLDR
- Put a queue between services to **absorb spikes**, **decouple** producers from consumers, and **retry** failed work.
- **Message queue** (SQS, RabbitMQ): a task is delivered to one worker and deleted. **Log/stream** (Kafka, Kinesis, Pub/Sub): messages are kept; many consumers read at their own pace and can **replay**.
- Delivery is usually **at-least-once**, so consumers must be **idempotent**.
- **Ordering** is only per partition/key. Pick the key that needs ordering (user_id, order_id).
- Add **dead-letter queues** for poison messages and **backpressure** when consumers fall behind.

## Deep dive
### Queue vs log
| | Queue (SQS) | Log (Kafka) |
|---|---|---|
| After consumption | deleted | kept (retention) |
| Consumers | competing workers | many independent consumer groups |
| Replay | no | yes |
| Ordering | best effort (FIFO queues exist) | per partition |
| Best for | background jobs | event streams, CDC, analytics, fan-out |

### Pub/Sub vs Kafka
GCP Pub/Sub and SNS+SQS are managed and auto-scaling with little to run; Kafka gives replay, strict per-key ordering and high throughput, but you manage partitions. Rule of thumb: need replay + per-key ordering at high volume → Kafka; need simple managed fan-out → Pub/Sub.

### Delivery semantics
- **At-most-once:** may lose messages (fire and forget).
- **At-least-once:** may duplicate (the usual default).
- **Exactly-once results:** at-least-once delivery + idempotent processing (dedupe key, upsert, or transactional writes). See the idempotency page.

### Backpressure
If consumers fall behind, the queue grows. Options: autoscale consumers on lag, slow producers (rate limit), drop low-priority work, or shed load.

### When NOT to add a queue
If the user needs the result in the same request (checking a password), a queue only adds latency. Use queues for work that can finish later: emails, thumbnails, analytics, fan-out.

@@@ id=sd-idempotency | title=Idempotency & exactly-once results
## TLDR
- **Idempotent** = doing it twice has the same effect as doing it once. Required anywhere retries happen (everywhere).
- Techniques: **dedupe keys** (message ID, idempotency key), **upserts/MERGE** on a natural key, **overwrite a whole partition** per run, **conditional writes** (version checks).
- "Exactly-once delivery" is rare. Aim for **exactly-once results** = at-least-once delivery + idempotent processing.
- Batch jobs: rerunning a day must **replace** that day's output, never append to it.
- The **outbox pattern** writes the DB change and the event in one transaction, so you never update state without emitting the event (or vice versa).

## Deep dive
### Where duplicates come from
Client retries after a timeout, queue redelivery, a consumer crashing after processing but before acking, a backfill rerun.

### Techniques
- **Idempotency key table:** `(key) -> result`, unique constraint; insert the key in the same transaction as the work.
- **Upsert / MERGE:** `INSERT … ON CONFLICT (id) DO UPDATE`. A re-delivered event writes the same row.
- **Partition overwrite:** `INSERT OVERWRITE table PARTITION (dt='2026-12-12')`. Airflow tasks keyed by logical date become safe to rerun.
- **Conditional/versioned writes:** `UPDATE … WHERE version = 7` (optimistic concurrency).
- **Batch IDs as insert IDs:** streaming inserts deduped by a stable ID.

### Outbox pattern
1. In one DB transaction: update the order AND insert a row into `outbox`.
2. A relay (or CDC) publishes outbox rows to Kafka and marks them sent.
Consumers still dedupe, because the relay itself may publish twice.

### Saying it
"Pub/Sub is at-least-once, so the consumer upserts on event_id. A duplicate becomes a no-op. A daily dedupe job catches anything that slipped through."
