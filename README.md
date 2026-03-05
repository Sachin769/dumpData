Here, We can dump large amount of data (about > 10Million records)
Apply index and see the power of indexing with large amount of data with normal fetch or after lookup fetch

# Mongodb simple Indexing Reason:

based on find query,sort query,search query indexing will be done
In compound indexing (prefix matching happend), if first match exist in compound query then index scanning will be done and second match not exist in indexing then not match for second match in the same query

Index: {status: 1, userId: 1}

Query: {status: "active"}           ✅ WORKS
Query: {status: "active", userId: null}  ❌ WON'T WORK

Prefix matter
Index: {status: 1, userId: 1}  ← Status FIRST, userId SECOND

Query: {userId: 123, status: "active"}  ❌

# NO - MongoDB doesn't mix index + collscan like that. Either all or nothing rule
Index: {status: 1, userId: 1}

Query: {status: "active", name: "John"}
❌ NOT: "Use index for status, then collscan for name"
✅ Instead: "Wrong field order → FULL COLLSCAN everything"






# MongoDB $lookup indexing explained simply:

Without index:
100 input docs → scan ALL 1M user docs → 100M scans → 23 seconds ❌


With db.users.createIndex({userId: 1}):
100 input docs → index jump → exact user match → 100 scans → milliseconds ✅


How it works:
$lookup thinks: "For each input.userId, find matching users.userId"

No index = read every user document 100 times
With index = instant lookup like phone book (flip to exact page)

Reason behind
1 userId → db.users.find({userId: 123}) = fast with index
100 userIds → $lookup does same thing 100x = 100x faster with index


# Different type of indexing

Single Field
Compound Field
MultiKey
e.g. db.students.insertMany( [
       {
          "name": "Andre Robinson",
          "test_scores": [ 88, 97 ]
        },
        {
          "name": "Wei Zhang",
          "test_scores": [ 62, 73 ]
        },
        {
          "name": "Jacob Meyer",
          "test_scores": [ 92, 89 ]
        }
    ] )

    db.students.createIndex( { test_scores: 1 } )

    db.students.find(
       {
          test_scores: { $elemMatch: { $gt: 90 } }
       }
    )


WildCard
GeoSpatial
Hashed


# real-world observation

e.g. 1 Winning Stage;   COLLSCAN (COLLSCAN → filter → return results)

Sequential read of 10M docs

| Metric              | Value          |
| ------------------- | -------------- |
| executionTimeMillis | **1307 ms**    |
| totalDocsExamined   | **10,000,000** |
| totalKeysExamined   | **0**          |
| nReturned           | **3,333,185**  |


e.g 2 Winning Stage: IXSCAN → FETCH. (db.sample_1_cr.createIndex({status:1, amount:1}))
MongoDB still uses the index due to the prefix rule.

IXSCAN (scan index keys)
      ↓
FETCH (load documents from disk)
      ↓
Return results


Scan 3.3M index entries
Fetch 3.3M documents

| Metric              | Value         |
| ------------------- | ------------- |
| executionTimeMillis | **3248 ms**   |
| totalKeysExamined   | **3,333,185** |
| totalDocsExamined   | **3,333,185** |
| nReturned           | **3,333,185** |


**Why Indexed Query Is Slower**
Query Return = 3,333,185 / 10,000,000 = 33% (This means 1 out of every 3 documents matches.)

Sequential scan (fast)
vs
3.3M random lookups (slow)

**Indexes work best when they filter very few documents.**
| Query             | Index Benefit       |
| ----------------- | ------------------- |
| return 0.01% docs | Huge                |
| return 1% docs    | Good                |
| return 30% docs   | Small               |
| return 80% docs   | Worse than COLLSCAN |








