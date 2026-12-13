@@@ id=t-redis | title=Redis | hello=/learn/system-design/deep-dives/redis
## TLDR
- In-memory key-value store with **rich data types**: strings, hashes, lists, sets, sorted sets, streams, HyperLogLog, geo.
- Uses: **cache**, **rate limiter** (INCR + EXPIRE), **leaderboard** (sorted set), **distributed lock** (SET NX PX), **session store**, **pub/sub**.
- Single-threaded command execution per node, so each command is atomic. ~100K+ ops/sec per node.
- Scale with **Redis Cluster** (16,384 hash slots spread over nodes) and replicas.
- Durability is optional (RDB snapshots, AOF log). Don't treat it as your only source of truth for important data.

## Deep dive
### Data types → use cases
| Type | Use |
|---|---|
| String + INCR/EXPIRE | counters, rate limits, cache values |
| Hash | an object's fields (session, profile) |
| Sorted set (ZADD, ZRANGE) | leaderboards, top-k, time-ordered queues, sliding-window rate limits |
| Set | unique visitors, tags |
| List / Stream | simple queues, event logs with consumer groups |
| Geo | "drivers within 2 km" |
| HyperLogLog | approximate unique counts in 12 KB |

### Distributed lock
`SET lock:seat42 <token> NX PX 10000` → only one holder for 10 s. Release only if the token matches (Lua script). For strict correctness, add **fencing tokens**: the storage layer rejects writes with an older token.

### Rate limiter
Fixed window: `INCR user:123:minute:202612121805` + `EXPIRE 60`. Sliding window: sorted set of timestamps, `ZREMRANGEBYSCORE` old ones, `ZCARD` to count. Token bucket: a small Lua script for atomicity.

### Gotchas
- **Hot keys** overload one shard: replicate the key or cache in-process.
- **Big keys** (huge sets) block the single thread on delete; use `UNLINK`.
- Cluster: multi-key commands only work when all keys are in the same slot (use `{hashtags}`).

@@@ id=t-kafka | title=Kafka | hello=/learn/system-design/deep-dives/kafka
## TLDR
- A **distributed, replicated, append-only log**. Producers write to **topics** split into **partitions**; consumers read by offset.
- **Ordering is per partition**, so choose the message key (user_id, order_id) to keep related events together.
- **Consumer groups**: each partition is read by one consumer in a group, so max parallelism = number of partitions.
- Messages are **retained** (days, or forever with compaction), so you can replay and add new consumers later.
- Delivery is at-least-once by default; idempotent producers and transactions give exactly-once inside Kafka.

## Deep dive
### Mental model
```
topic "orders" = partitions 0..11
key = order_id -> hash -> partition
consumer group "billing": 12 partitions over N consumers
```
Each partition has a leader broker and follower replicas. `acks=all` + `min.insync.replicas=2` means a write survives one broker failure.

### Sizing partitions
Throughput per partition is roughly tens of MB/sec. Pick partitions for peak throughput and consumer parallelism, with headroom; adding partitions later changes key → partition mapping (breaking per-key order for a while).

### Patterns
- **Event sourcing / CDC:** database changes as events (Debezium → Kafka).
- **Fan-out:** one topic, many consumer groups (search indexer, analytics, notifications).
- **Log compaction:** keep only the latest value per key (a changelog for a table).
- **Stream processing:** Kafka Streams or Flink read, transform, aggregate, write back.

### Hot partitions
One very hot key (a celebrity) sends everything to one partition. Fix with a compound key (`key#bucket`) and re-aggregate downstream.

### Kafka vs managed alternatives
Kafka: replay, ordering, huge throughput, more to operate. Pub/Sub / Kinesis / SQS+SNS: managed, simpler. Say which trade-off you're making.

@@@ id=t-postgres | title=PostgreSQL | hello=/learn/system-design/deep-dives/postgres
## TLDR
- The default choice: **ACID transactions**, joins, constraints, JSONB, rich indexes, mature replication.
- Scales further than people think: **vertical scaling + read replicas + caching** covers most products.
- **Isolation levels:** Read Committed (default), Repeatable Read, Serializable. Use row locks (`SELECT … FOR UPDATE`) or optimistic version checks for contention.
- Extensions: PostGIS (geo), pgvector (embeddings), full-text search for simple cases.
- Limits: a single primary for writes (thousands/sec, more with tuning); beyond that, shard (Citus) or split by domain.

## Deep dive
### Transactions for correctness
Booking the last seat:
```sql
BEGIN;
SELECT status FROM seats WHERE id = 42 FOR UPDATE;   -- lock the row
UPDATE seats SET status = 'held', held_by = $user WHERE id = 42 AND status = 'free';
COMMIT;
```
Or optimistic: `UPDATE … WHERE id = 42 AND version = 7`, and retry if 0 rows changed.

### Read scaling
Async **read replicas** for read-heavy traffic (they lag slightly). Route "just wrote" reads to the primary.

### Indexes worth knowing
B-tree (default), GIN (JSONB, arrays, full-text), GiST (geo, ranges), BRIN (huge append-only time-ordered tables), partial indexes (`WHERE status = 'active'`).

### Partitioning
Native table partitioning by range (time) keeps indexes small and makes dropping old data cheap.

### CDC out of Postgres
Logical replication / the WAL feeds Debezium → Kafka → search index, warehouse, caches. This is how you keep Elasticsearch in sync without dual writes.

@@@ id=t-cassandra | title=Cassandra (wide-column) | hello=/learn/system-design/deep-dives/cassandra
## TLDR
- Leaderless, masterless, **write-optimized** (LSM tree). Scales linearly by adding nodes on a consistent-hashing ring.
- Data model: **partition key** (which node) + **clustering columns** (sort order within the partition).
- Design **one table per query**; denormalize freely. No joins, limited secondary indexes.
- **Tunable consistency**: ONE, QUORUM, ALL per request (R + W > N for strong reads).
- Great for time series, messages, activity feeds, IoT. Bad for ad-hoc queries and transactions.

## Deep dive
### Modeling a chat app
```sql
CREATE TABLE messages (
  conversation_id uuid,
  sent_at timeuuid,
  sender_id uuid,
  body text,
  PRIMARY KEY ((conversation_id), sent_at)
) WITH CLUSTERING ORDER BY (sent_at DESC);
```
"Latest 50 messages in a conversation" is one partition, already sorted. Discord famously stored messages this way (then moved to ScyllaDB, a faster Cassandra-compatible engine).

### Partition sizing
Keep partitions bounded (under ~100 MB). For unbounded streams, add a time bucket to the key: `((sensor_id, day), ts)`.

### Writes and reads
Writes append to a commit log and memtable: very fast. Reads may merge several SSTables; Bloom filters skip files. Deletes write **tombstones**, and too many tombstones slow reads.

### Consistency
Replication factor 3, QUORUM reads + QUORUM writes = strong consistency for that key. Conflicts resolve by last-write-wins timestamps.

@@@ id=t-dynamodb | title=DynamoDB | hello=/learn/system-design/deep-dives/dynamodb
## TLDR
- Fully managed key-value/document store with single-digit-ms latency at any scale.
- Keys: **partition key** (+ optional **sort key**). Queries must use the partition key; everything else is a scan.
- **GSIs** (global secondary indexes) give extra access patterns; they're eventually consistent.
- Transactions exist (up to 100 items), conditional writes give optimistic locking, **Streams** give CDC.
- Pricing/throughput are per partition: avoid hot keys. "Single-table design" packs several entity types into one table.

## Deep dive
### Access-pattern-first design
1. List queries: "get user", "list user's orders newest first", "get order by id".
2. Choose keys: `PK = USER#123`, `SK = ORDER#2026-12-12#987`. A Query on PK with SK prefix `ORDER#` returns orders sorted by date.
3. Add a GSI for queries by another attribute (`order_id`).

### Conditional writes
`PutItem … ConditionExpression: attribute_not_exists(pk)` = insert only if absent (idempotency). `version = :v` = optimistic locking.

### When to pick it
You want zero ops, predictable latency and known access patterns (sessions, carts, user profiles, idempotency keys). Avoid it for ad-hoc analytics or many-to-many querying; stream changes to a warehouse instead.

### DAX and TTL
DAX is an in-memory cache in front of DynamoDB. TTL automatically deletes expired items (great for sessions and idempotency keys).

@@@ id=t-elasticsearch | title=Elasticsearch (search) | hello=/learn/system-design/deep-dives/elasticsearch
## TLDR
- A search engine built on an **inverted index** (term → documents). Full-text search, filters, facets, geo, and now vector search.
- Data is split into **shards** (with replicas) across nodes; queries scatter to shards and gather results.
- **Not your source of truth.** Feed it from the primary DB via CDC/Kafka; accept that it's eventually consistent.
- Relevance: BM25 scoring + boosts; analyzers (tokenize, lowercase, stem) decide what matches.
- Near-real-time: new documents become searchable after a refresh (~1 s by default).

## Deep dive
### Indexing pipeline
Primary DB → CDC (Debezium) or app events → Kafka → indexer → Elasticsearch. Rebuild the index from Kafka or the DB if needed. Avoid **dual writes** from the app (DB write succeeds, search write fails, and they drift).

### Query types
- `match` (analyzed full-text), `term` (exact), `range`, `bool` (must/should/filter), aggregations for facets ("price ranges", "brands").
- Filters are cached and don't affect scoring; put exact conditions in `filter`.

### Scaling
Shard count is fixed at index creation (reindex to change). Aim for shards of tens of GB. Use index-per-time-period for logs (with lifecycle policies to delete old ones).

### Hybrid search (RAG)
Combine BM25 (exact terms like error codes) with vector similarity (meaning), then re-rank. BM25 also makes a good fallback when the vector store is down.

@@@ id=t-flink | title=Stream processing (Flink, Dataflow) | hello=/learn/system-design/deep-dives/flink
## TLDR
- Process unbounded event streams continuously: filter, enrich, join, **window** and aggregate.
- **Event time vs processing time:** use event time for correct results; **watermarks** say "events older than T are probably all here".
- **Windows:** tumbling (fixed, non-overlapping), sliding (overlapping), session (gap-based).
- **State + checkpoints** give exactly-once results on failure (with a replayable source like Kafka and an idempotent/transactional sink).
- Dataflow (Apache Beam) is GCP's managed equivalent.

## Deep dive
### Late data
Watermarks let a window close; `allowedLateness` keeps it open a bit longer; anything later goes to a side output. Alternatively mark records "pending" and reconcile in a batch job.

### Typical jobs
- Ad click aggregation: key by ad_id, 1-minute tumbling windows, count, write to an OLAP store.
- Fraud: keyed state per card, rules over a sliding window.
- Enrichment: join a stream with a slowly changing table (broadcast state or async lookup).

### Exactly-once
Flink checkpoints operator state and source offsets together. On failure it rewinds to the last checkpoint. Sinks must be transactional (two-phase commit) or idempotent.

### Batch vs stream
Many teams use **Lambda** (batch + stream) or **Kappa** (stream only, replay for backfills). If minutes of delay are fine, micro-batch or scheduled batch is cheaper and simpler.

@@@ id=t-zookeeper | title=Coordination (ZooKeeper, etcd) | hello=/learn/system-design/deep-dives/zookeeper
## TLDR
- Small, strongly consistent key-value stores built on consensus (ZAB / Raft). Used for **coordination**, not data.
- Jobs: **leader election**, **service discovery**, **configuration**, **distributed locks**, cluster membership.
- **Ephemeral nodes** disappear when a client's session dies, which is how dead leaders are detected.
- **Watches** notify clients when something changes.
- etcd is the brain of Kubernetes; Kafka replaced ZooKeeper with its own Raft (KRaft).

## Deep dive
### Leader election
Each candidate creates an ephemeral sequential node `/election/n_000x`; the lowest number leads. Others watch the node just before theirs, so when the leader dies only one candidate wakes up (no herd).

### Locks
Same recipe as election. Pair with **fencing tokens** (the sequence number): storage rejects writes from a holder with an older token, which protects against a paused old leader that wakes up.

### Why not use it for data
Writes go through a majority; throughput is modest and data must stay small (MBs). Store pointers and metadata, not payloads.

### In designs
Mention it when you need exactly one active scheduler, a shard-assignment map, or config pushed to many services.

@@@ id=t-temporal | title=Workflow engines (Temporal, Airflow, Step Functions) | hello=/learn/system-design/deep-dives/temporal
## TLDR
- Run **multi-step processes** reliably: each step's result is persisted, failures retry, and the workflow resumes where it stopped.
- **Temporal / Step Functions:** long-running business workflows (order → payment → shipping), human approvals, sagas.
- **Airflow:** scheduled **data** pipelines as DAGs (daily batch jobs, backfills).
- Steps (activities) must be **idempotent** because they can retry.
- Use one when you'd otherwise hand-build state machines, retries and timers across services.

## Deep dive
### The problem it solves
"Charge card → reserve inventory → book courier → send email." Any step can fail or time out. Without a workflow engine you build a state table, a retry worker, a timeout scanner and compensation logic yourself.

### Temporal model
Workflow code looks like normal code. The engine records every step in an event history; if a worker dies, another replays the history and continues. Timers can wait days ("send a reminder if unpaid in 24 h").

### Sagas
Long transactions across services as a sequence of local steps with **compensations** (refund if shipping fails). Orchestrated (a workflow drives it) or choreographed (services react to events).

### Airflow specifics
DAG of tasks per logical date. Tasks must be idempotent (overwrite the date's partition). Versioned DAGs handle schema changes. Backfills rerun past dates safely only if tasks are idempotent.

### Event-driven automation
StackStorm-style tools are workflow engines too: sensors → triggers → rules → actions/workflows. Common for automated incident remediation.

@@@ id=t-gateway | title=API gateways & load balancers | hello=/learn/system-design/deep-dives/api-gateway
## TLDR
- **Load balancer:** spreads traffic across instances; health checks remove dead ones. L4 (TCP) or L7 (HTTP).
- **API gateway:** the front door for APIs: auth, rate limiting, routing to services, request/response transforms, TLS.
- Algorithms: round robin, least connections, consistent hashing (sticky by key).
- Keep services **stateless** behind the LB so any instance can serve any request; put state in DBs/caches.
- In interviews, draw one box ("API gateway + LB") and move on unless routing is the interesting part.

## Deep dive
### Responsibilities
| Layer | Job |
|---|---|
| DNS / GeoDNS | send users to the nearest region |
| CDN / edge | static content, TLS, DDoS protection |
| L7 LB / gateway | auth, rate limit, routing, canary splits |
| Service mesh | service-to-service mTLS, retries, metrics |

### Sticky sessions
Needed for WebSockets (a connection lives on one server). Otherwise avoid: they make scaling and deploys harder.

### Health checks
Liveness (process alive) vs readiness (can serve traffic). A failing readiness check takes an instance out of rotation without killing it.

### Canary and blue-green
The LB/gateway shifts a % of traffic to a new version. Argo Rollouts automates this on Kubernetes.

@@@ id=t-blob-cdn | title=Object storage & CDNs | hello=/learn/system-design/patterns/large-blobs
## TLDR
- **Object storage** (S3, GCS) holds files cheaply and durably (11 nines). Store the bytes there and the **metadata in a database**.
- Clients upload and download **directly** with **pre-signed URLs**, so your servers never carry the bytes.
- **Multipart / resumable uploads** for big files; chunking enables dedupe and resume.
- **CDNs** cache content at the edge, close to users. Use them for images, video segments, static assets.
- Storage classes (hot / cool / archive) and lifecycle rules control cost.

## Deep dive
### Upload flow
1. Client asks the API for an upload URL.
2. API creates a metadata row (`status = pending`) and returns a pre-signed PUT URL (valid ~15 min).
3. Client uploads straight to S3/GCS (multipart for big files).
4. Storage sends an event (S3 notification / Pub/Sub) → a worker marks the row `ready`, makes thumbnails, scans for viruses.

### Download flow
API checks permissions → returns a pre-signed GET URL or a CDN URL with a signed token.

### Video
Transcode into several bitrates, split into ~2–10 s segments (HLS/DASH), serve segments from the CDN; the player switches bitrate as bandwidth changes.

### Consistency notes
S3 is now strongly consistent for new objects and overwrites. Listing a bucket is slow at scale; keep your own index in a DB.
