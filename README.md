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


