@@@ id=sp-realtime | title=Real-time updates | hello=/learn/system-design/patterns/realtime-updates
## TLDR
- Two halves: **server → client delivery** (polling, long polling, SSE, WebSockets) and **server-side fan-out** (who needs this update?).
- Start with **polling** if seconds of delay are fine. Use **SSE** for one-way pushes, **WebSockets** for two-way.
- Connections are stateful: you need a **registry** of which server holds which user's connection.
- Fan-out across servers through **pub/sub** (Redis pub/sub, Kafka) keyed by user/room/topic.
- Plan for reconnects: clients resume from a **last-seen ID** so no updates are lost.

## Deep dive
### Architecture
```
writer -> service -> pub/sub (topic per room/user)
                         |-> connection server A (holds users 1..N sockets) -> clients
                         |-> connection server B ...
```
Each connection server subscribes to the topics of the users connected to it.

### Scaling connections
A server can hold tens to hundreds of thousands of idle WebSockets. Use an L4/L7 LB that supports long-lived connections; drain connections slowly during deploys.

### Missing messages
Store messages durably first; the real-time push is a hint. On reconnect, the client fetches everything after its last-seen ID.

### Examples
Chat (WhatsApp), live comments (FB Live), ride location (Uber), collaborative docs (Google Docs: operational transforms or CRDTs).

@@@ id=sp-contention | title=Dealing with contention | hello=/learn/system-design/patterns/dealing-with-contention
## TLDR
- Contention = many users trying to change **the same thing** at once: the last seat, a flash-sale item, an account balance.
- **Single DB:** use transactions with **pessimistic locks** (`SELECT … FOR UPDATE`) or **optimistic concurrency** (version column, retry on conflict).
- **Reservations with expiry:** hold a seat for 10 minutes, release automatically (Ticketmaster).
- **Extreme hot items:** queue requests and process them serially, or pre-split inventory into buckets.
- Across services or shards: avoid distributed transactions; use **sagas** with compensations.

## Deep dive
### Optimistic vs pessimistic
| | Optimistic | Pessimistic |
|---|---|---|
| How | read version, write `WHERE version = v` | lock row before changing |
| Good when | conflicts are rare | conflicts are common |
| Failure mode | many retries under heavy contention | lock waits, deadlocks |

### Distributed locks
Redis `SET NX PX` with a token, or ZooKeeper/etcd. Locks expire, so a slow holder may lose the lock while still working. Protect the resource with **fencing tokens**.

### Flash sale pattern
- Put buyers in a **virtual waiting room** (a queue) and let them in at a controlled rate.
- Keep the inventory counter in Redis with atomic `DECR`; persist orders asynchronously.
- Reconcile with the DB; oversell by zero, not "a few".

### Ticketmaster pattern
Seat states: available → reserved (with TTL) → booked. Reserve with a conditional update; a background job (or Redis TTL) releases expired holds.

@@@ id=sp-multistep | title=Multi-step processes | hello=/learn/system-design/patterns/multi-step-processes
## TLDR
- Business flows span many services and can take minutes or days: order → pay → reserve → ship → notify.
- Options from simple to robust: **a state column + cron**, **event choreography**, **orchestration with a workflow engine** (Temporal, Step Functions).
- Every step must be **idempotent**; every failure needs a **retry policy** or a **compensation**.
- Use the **outbox pattern** so state changes and emitted events never disagree.
- Make the current state visible (for support and debugging).

## Deep dive
### Choreography vs orchestration
- **Choreography:** each service listens for events and emits the next one. Loosely coupled, but the overall flow is hard to see and change.
- **Orchestration:** one workflow defines the steps and calls services. Easy to reason about and add timeouts, human approvals, compensations.

### Saga example
1. Reserve inventory (compensate: release).
2. Charge payment (compensate: refund).
3. Create shipment (compensate: cancel).
If step 3 fails, run compensations 2 then 1.

### Timeouts and humans
"Cancel the order if payment isn't confirmed in 30 minutes" is a durable timer. Workflow engines make this one line instead of a scanner job.

@@@ id=sp-scaling-reads | title=Scaling reads | hello=/learn/system-design/patterns/scaling-reads
## TLDR
- Most systems read 10–1000× more than they write. Scale reads in this order: **indexes → caches → read replicas → denormalized read models → CDN**.
- **Cache** hot items (cache-aside, TTL, delete on write).
- **Read replicas** for heavy query traffic; watch replication lag.
- **Precompute** expensive reads: materialized views, fan-out-on-write timelines, search indexes.
- Hot keys need special care: replicate the key, cache in-process, or serve from the CDN.

## Deep dive
### The ladder
1. **Query + index tuning.** Often a 10–100× win for free.
2. **Cache.** Redis in front of the DB.
3. **Replicas.** More copies to read from.
4. **Read models (CQRS).** Separate shapes optimized for each screen, built from events.
5. **CDN/edge.** For public, cacheable responses.

### Fan-out on write vs read (feeds)
- **On write:** when someone posts, push the post ID into each follower's timeline cache. Reads are instant; writes are heavy for celebrities.
- **On read:** build the timeline by merging followees' recent posts at read time. Cheap writes; slow reads.
- **Hybrid:** fan-out on write for normal users; merge celebrity posts at read time.

### Consistency cost
Every copy (cache, replica, index) can be stale. Decide which screens can tolerate it.

@@@ id=sp-scaling-writes | title=Scaling writes | hello=/learn/system-design/patterns/scaling-writes
## TLDR
- First, **reduce writes**: batch them, aggregate before writing, drop what you don't need.
- **Buffer** spikes with a queue so the database writes at a steady rate.
- **Shard** by a key that spreads writes evenly; avoid time-ordered keys that make one shard hot.
- Pick **write-optimized storage** (LSM: Cassandra, Bigtable) for append-heavy data.
- For hot counters, **split the counter** into N sub-counters and sum on read.

## Deep dive
### Batching and pre-aggregation
1M click events/minute → aggregate per ad per minute in a stream processor → write 10K rows/minute. Your Airflow project did the same in batch: pre-aggregate, then load partitioned tables.

### Queues as shock absorbers
Producers write to Kafka quickly; consumers write to the DB at the rate it can handle. Lag grows during spikes and drains after.

### Hot keys
A like counter on a viral post: write to `likes:post123:{0..15}` at random and sum the 16 on read (or periodically roll up).

### Choosing storage
Relational DBs top out at thousands to tens of thousands of writes/sec per primary. Beyond that: shard, or use Cassandra/Bigtable/DynamoDB, or a time-series DB for metrics.

@@@ id=sp-large-blobs | title=Handling large blobs | hello=/learn/system-design/patterns/large-blobs
## TLDR
- Never push big files through your API servers or store them in the DB.
- **Pre-signed URLs** for direct upload/download to object storage.
- **Chunked/multipart uploads** for resume, parallelism and dedupe (Dropbox).
- Process after upload with **storage events → workers** (thumbnails, transcoding, scanning).
- Serve through a **CDN**; keep metadata and permissions in your DB.

## Deep dive
See **Object storage & CDNs** for the full flows. Extra points that come up:
- **Dedupe:** hash each chunk (SHA-256); upload only chunks the server doesn't have. Saves bandwidth and storage.
- **Sync clients:** keep a per-file list of chunk hashes; on change, upload only changed chunks; notify other devices.
- **Integrity:** verify checksums after upload; mark the file ready only when all chunks are present.

@@@ id=sp-long-tasks | title=Managing long-running tasks | hello=/learn/system-design/patterns/long-running-tasks
## TLDR
- If work takes more than a few seconds, **don't do it in the request**. Return a **job ID** right away.
- Put the job on a **queue**; **workers** pull and process; status lives in a DB (`queued → running → done/failed`).
- Clients **poll** the status or get a push (webhook, SSE) when done.
- Handle failure: retries with backoff, **visibility timeouts** / heartbeats for stuck jobs, dead-letter queue.
- Scale workers on queue depth. Separate queues for different priorities.

## Deep dive
### Flow
```
POST /reports -> 202 Accepted {job_id}
worker: dequeue -> mark running -> heartbeat -> write result -> mark done
GET /reports/{job_id} -> {status, result_url}
```

### Stuck jobs
A worker crashes mid-job. With SQS, the message becomes visible again after the visibility timeout. With a DB queue, a sweeper requeues jobs whose heartbeat is stale. Jobs must be idempotent because they may run twice.

### Scheduling
Delayed jobs: a sorted set or a time-indexed table ("run at"), polled by a scheduler. At big scale, see the Job Scheduler design.
