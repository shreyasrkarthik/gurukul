@@@ id=de-batch-stream | title=Batch vs streaming
## TLDR
- **Batch** when hours of freshness are fine and cost and correctness matter (daily finance tables, billing).
- **Streaming** when minutes or seconds matter (alerts, fraud, live dashboards).
- **Micro-batch** (every few minutes) is the middle ground and often the sweet spot.
- Streaming is harder to operate: late data, state, exactly-once sinks, backfills.
- Many systems do both: stream for freshness, batch as the **source of truth** that corrects the stream.

## Deep dive
### Questions that decide it
1. How fresh must the data be? (seconds / minutes / hours)
2. What does a wrong number cost? (billing vs a dashboard)
3. How often will we backfill or change logic?
4. Who will be on call for it?

### Lambda vs Kappa
- **Lambda:** stream layer for fresh, approximate results + batch layer for correct results; serve the batch result when ready. Two code paths.
- **Kappa:** stream only; backfill by replaying the log (Kafka with long retention) through the same job. One code path; needs replayable sources.

### Examples
- A nightly Airflow job snapshotting an operational store into a warehouse: batch is right when readers don't need real-time, and pre-aggregating cuts query cost a lot.
- An engineering-metrics platform: streaming ingestion (Pub/Sub + Dataflow) with scheduled batch reconciliation for late data.

@@@ id=de-lakehouse | title=Warehouses, lakes & the lakehouse (medallion)
## TLDR
- **Warehouse** (BigQuery, Snowflake): SQL analytics on managed storage. **Lake**: cheap files (Parquet) in object storage. **Lakehouse**: a lake plus a **table format** (Delta, Iceberg, Hudi) that adds transactions, schema evolution, time travel and MERGE.
- **Medallion layers:** **bronze** = raw as landed, **silver** = cleaned, deduped, conformed (via MERGE), **gold** = business-ready aggregates and marts.
- Put **quality checks between layers** so bad data stops early.
- **Parquet** is columnar: fast scans of a few columns, great compression.
- Partition by the most common filter (usually date); cluster/Z-order by the next one.

## Deep dive
### Design prompt: an enterprise data lakehouse
Sources: SaaS systems (HR, finance, CRM), operational databases, event streams.
```
connectors (Fivetran/custom) + CDC (Debezium) + streams (Kafka)
   -> bronze: raw files/tables in object storage (append-only, partitioned by ingest date)
   -> silver: dedupe + type + conform keys (MERGE on primary key), quality checks
   -> gold: business tables, aggregates, marts per domain
   -> BI dashboards, ML features, reverse ETL
orchestration: Airflow   catalog + lineage: Unity/Glue/DataHub   access: by data classification
```
Name one trade-off per hop: e.g. "bronze keeps raw data so we can rebuild silver after a bug", "MERGE is costlier than append but gives one row per key".

### Table formats
Delta/Iceberg keep a transaction log of which files make up the table. That gives atomic writes, MERGE/UPDATE/DELETE, schema evolution, and time travel ("query the table as of yesterday") for debugging and audits.

### Access control
Classify data (public / internal / confidential / restricted) and enforce row/column-level security. Enterprise data teams care about this a lot (HR and finance data).

### Cost levers
Partition pruning, clustering, pre-aggregated gold tables, avoiding `SELECT *`, budgets and alerts on query cost.

@@@ id=de-cdc | title=Change data capture (CDC) | hello=/learn/system-design/deep-dives/change-data-capture
## TLDR
- CDC streams every insert/update/delete from a database by reading its **change log** (Postgres WAL, MySQL binlog), not by polling tables.
- Typical stack: **Debezium → Kafka → consumers** (warehouse loader, search indexer, cache invalidator).
- Land changes in **bronze**, then **MERGE into silver** with a "latest record per key" rule.
- Handle **ordering per key** (partition Kafka by primary key) and **deletes** (tombstones / soft delete flags).
- Start with an **initial snapshot**, then stream changes from the snapshot's log position.

## Deep dive
### Why not poll `updated_at`?
Polling misses deletes, misses rows updated twice between polls, and loads the source DB. Log-based CDC sees every change in order.

### Exactly-once into the warehouse
Changes may arrive twice. MERGE by primary key, keeping the row with the highest log sequence number (LSN):
```sql
MERGE INTO silver.users t
USING (SELECT * FROM bronze.users_changes
       QUALIFY ROW_NUMBER() OVER (PARTITION BY id ORDER BY lsn DESC) = 1) s
ON t.id = s.id
WHEN MATCHED AND s.op = 'd' THEN DELETE
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED AND s.op != 'd' THEN INSERT *;
```

### Schema changes
Use a schema registry; allow additive changes by default; alert on breaking ones; version the downstream jobs.

### Design prompt: CDC from Postgres to the warehouse with exactly-once results
Snapshot + Debezium → Kafka (key = PK) → bronze append (raw events with LSN) → scheduled/streaming MERGE to silver as above → data quality checks → gold. Monitor replication-slot lag (an unconsumed slot makes Postgres keep WAL forever and fill its disk).

@@@ id=de-quality | title=Data quality & observability
## TLDR
- Check the five basics: **freshness, volume, nulls, uniqueness, referential integrity**. Plus schema checks on ingest.
- Run checks **between layers** (bronze → silver → gold) and **block** promotion on critical failures.
- Route bad records to a **dead-letter/quarantine** table instead of failing the whole load.
- Tie alerts to **SLAs** and use **lineage** to know who's affected downstream (blast radius).
- Reconcile against sources: sample records monthly and recompute aggregates.

## Deep dive
### Design prompt: a data quality monitoring system
- **Rules per table** (declarative YAML: `not_null(user_id)`, `unique(order_id)`, `row_count within 20% of 7-day avg`, `freshness < 2h`).
- **When:** on arrival (event-driven after each load) and on schedule.
- **Anomaly detection** on volume and freshness (seasonal baselines, not fixed thresholds).
- **Results store** (check, table, partition, status, metrics) → dashboards and trend history.
- **Alert routing** to the owning team (from the catalog), with lineage showing downstream tables and dashboards.
- **Actions:** block downstream jobs, quarantine bad partitions, auto-open tickets.

### Data contracts
Producers agree to a schema and semantics; breaking changes need a version bump. This moves quality "left", to the producer.

### Tools to name
Great Expectations, dbt tests, Soda, Monte Carlo, plus Airflow sensors that wait on checks.

@@@ id=de-modeling | title=Dimensional modeling & SCD Type 2
## TLDR
- **Fact tables:** events/measurements (many rows, foreign keys, numbers). **Dimension tables:** descriptions (customer, product, date).
- **Star schema:** facts in the middle, denormalized dimensions around them. Simple joins for analysts.
- **SCD Type 1:** overwrite (no history). **SCD Type 2:** keep history with `valid_from`, `valid_to`, `is_current`.
- Use **surrogate keys** in dimensions so a fact points at the right version of a customer.
- Reruns must not double-insert new versions: make SCD2 loads idempotent.

## Deep dive
### SCD Type 2 with MERGE (two steps)
1. Close current rows whose tracked attributes changed:
```sql
UPDATE dim_customer d SET valid_to = s.updated_at, is_current = false
FROM staging s
WHERE d.customer_id = s.customer_id AND d.is_current
  AND (d.address IS DISTINCT FROM s.address OR d.tier IS DISTINCT FROM s.tier);
```
2. Insert new current rows for changed or new customers that don't already have a current row with the same values.

Idempotency: step 2 checks "is there already a current row equal to this?" so a rerun inserts nothing.

### Grain
State the grain of every fact table in one sentence: "one row per order line per day". Most modeling bugs are grain bugs.

@@@ id=de-sql | title=SQL window function patterns
## TLDR
- **Latest record per key:** `ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC)` and keep `rn = 1` (or `QUALIFY`).
- **Top N per group:** `DENSE_RANK()` (ties share a rank).
- **Running totals / moving averages:** window frames like `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.
- **Gaps and islands (streaks):** `date - ROW_NUMBER()` is constant within a streak; group by it.
- **Sessionize:** `LAG` to find gaps over a threshold, then a running `SUM` of "new session" flags.

## Deep dive
### Latest per key
```sql
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC) rn
  FROM events) t
WHERE rn = 1;
```

### Gaps and islands
```sql
WITH d AS (SELECT DISTINCT user_id, activity_date FROM logins),
g AS (SELECT user_id, activity_date,
             activity_date - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY activity_date) AS INT) AS grp
      FROM d)
SELECT user_id, MIN(activity_date), MAX(activity_date), COUNT(*) AS streak
FROM g GROUP BY user_id, grp;
```

### Sessionize (30-minute gap)
```sql
WITH x AS (
  SELECT *, CASE WHEN ts - LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) > INTERVAL '30 minutes'
                  OR LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) IS NULL THEN 1 ELSE 0 END AS new_session
  FROM clicks)
SELECT *, SUM(new_session) OVER (PARTITION BY user_id ORDER BY ts) AS session_id FROM x;
```
Same logic as Merge Intervals in Python.

### Anti-joins and NULLs
`LEFT JOIN … WHERE right.id IS NULL` finds rows with no match. `NOT IN` returns nothing if the subquery has a NULL; prefer `NOT EXISTS`.

@@@ id=de-spark | title=Spark performance basics
## TLDR
- Spark splits data into **partitions** processed by **tasks**; **shuffles** (joins, groupBy) move data across the network and are the usual bottleneck.
- **Skew** (one key with huge volume) makes one task run forever. Fix with salting, skew-join hints, or AQE.
- **Broadcast joins** when one side is small (< ~100 MB): no shuffle of the big side.
- Right-size partitions (~100–200 MB each); too many tiny files or too few huge partitions both hurt.
- Read the **stage view**: one task far slower than the rest = skew.

## Deep dive
### Diagnosis checklist for "this job is slow"
1. Which stage? Look at task duration distribution.
2. Skew? Max task time ≫ median → salt the key or enable adaptive query execution skew handling.
3. Shuffle size huge? Filter and project columns **before** joins; pre-aggregate.
4. Small side in a join? Broadcast it.
5. Spill to disk? More memory per executor or more partitions.
6. Input as thousands of small files? Compact them.

### File layout
Parquet + partition by date + Z-order/cluster by a high-cardinality filter column. Compaction jobs keep file sizes healthy.

### Say it with an example
Interviewers love "one task took 40 minutes while the rest took 2; it was one customer ID with 30% of the rows; I salted the key and it dropped to 5." Have one story like that ready.
