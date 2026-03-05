const { MongoClient } = require("mongodb");
const express = require("express");
const app = express();

const BATCH_SIZE = 10000;
const TOTAL = 10000000;
const databaseUri = "mongodb://localhost:27017/sample_db";
let client = null;

const server = app.listen(3000, async () => {
    try {
        client = new MongoClient(databaseUri);
        await client.connect();
        console.log("database connected succesfully");
        // dbDumpForLookup();
        // const result = await lookupQueryBehaviour();
        const result = await normalQueryIndexingBehaviour();
        console.log("result",JSON.stringify(result));
    } catch (error) {
        console.log("error", error);
    }
});

const generateRandomUsername = (length = 10) => {
    const adjectives = ['cool', 'fast', 'blue', 'red', 'big', 'smart', 'pro', 'neo', 'max', 'ultra'];
    const nouns = ['user', 'dev', 'code', 'tech', 'node', 'web', 'api', 'data', 'app', 'bot'];
    const numbers = '0123456789';
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    
    // Method 1: Adjective + Noun + Number (most readable)
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    return `${adj}${noun}${num}`;
};

const generateRandomMobile = () => {
    // Generate 10-digit number starting with 6-9 (common Indian mobile pattern)
    return '9' + Math.floor(Math.random() * 9000000000)
        .toString()
        .padStart(9, '0');
};

const generateRandomEmailAlt = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let username = '';
    for (let i = 0; i < 12; i++) {
        username += chars[Math.floor(Math.random() * chars.length)];
    }
    return `${username}@gmail.com`;
};

const dbDumpData = async () => {
    try {
        const dbName = "sample_db";
        const collectionName = "sample_1_cr";
        const BATCH_SIZE = 10000;
        const TOTAL = 10000000;
        for(let i=0;i<TOTAL;i+= BATCH_SIZE){
            const batchData = [];
            for(let j=0;j<BATCH_SIZE;j++){
                batchData.push({
                    userId: Math.floor(Math.random() * 1000000),
                    status: ["NEW", "PAID", "CANCELLED"][Math.floor(Math.random() * 3)],
                    region: ["IN", "US", "EU"][Math.floor(Math.random() * 3)],
                    amount: Math.floor(Math.random() * 10000),
                    createdAt: new Date(Date.now() - Math.random() * 1e10)
                })
            }
            const insertedResult = await client.db(dbName).collection(collectionName).insertMany(batchData,{ordered: false});
            console.log("inserted Batch No.",i+1);
        }
    } catch (error) {
        console.log("error in dbDumpData", error);
    }
}

const dbDumpForLookup = async () => {
    try {
        const dbName = "sample_db";
        const collectionName1 = "sample_1_cr";
        const keyName2 = "users";
        const collectionName2 = "users";
        const itemsPerPage = 1000000;
        let pageNo = 1;
        let allUniqueUserIds = new Set(); // Track unique IDs globally
        
        const selectedKeys = { projection: { userId: 1, _id: 0 } };
        const sortedBy = { createdAt: -1 };

        // Step 1: Get ALL unique userIds first (much faster)
        while (true) {
            const skipBy = (pageNo - 1) * itemsPerPage;
            const batch = await client.db(dbName)
                .collection(collectionName1)
                .find({}, selectedKeys)
                .sort(sortedBy)
                .skip(skipBy)
                .limit(itemsPerPage)
                .toArray();

            if (batch.length === 0) {
                console.log(`Completed scanning! Found ${allUniqueUserIds.size} unique userIds`);
                break;
            }

            batch.forEach(item => allUniqueUserIds.add(item.userId));
            console.log(`Page ${pageNo}: ${batch.length} records, Total unique: ${allUniqueUserIds.size}`);
            pageNo++;
        }

        // Step 2: Bulk check existing users (1 query instead of millions)
        const existingUsers = await client.db(dbName)
            .collection(collectionName2)
            .find({ userId: { $in: Array.from(allUniqueUserIds) } })
            .toArray();
        
        const existingUserIds = new Set(existingUsers.map(u => u.userId));
        const usersToInsert = [];

        // Step 3: Generate missing users
        for (const userId of allUniqueUserIds) {
            if (!existingUserIds.has(userId)) {
                usersToInsert.push({
                    userName: generateRandomUsername(),
                    userId: userId,
                    countryCode: "+91",
                    mobileNumber: generateRandomMobile(),
                    email: generateRandomEmailAlt(),
                });
            }
        }

        // Step 4: Bulk insert (much faster)
        if (usersToInsert.length > 0) {
            const result = await client.db(dbName)
                .collection(collectionName2)
                .insertMany(usersToInsert, { ordered: false });
            console.log(`Inserted ${result.insertedCount} new users`);
        } else {
            console.log("No new users to insert");
        }

        return { totalUnique: allUniqueUserIds.size, inserted: usersToInsert.length };
    } catch (error) {
        console.log("error in dbDumpForLookup", error);
        return null;
    }
};

const lookupQueryBehaviour = async () => {
    try{
        const dbName = "sample_db";
        const baseCollection = "sample_1_cr";
        const matchStage = {
            $match: {}
        }
        const lookupStage = {
            $lookup: {
                from:"users",
                localField: "userId",
                foreignField: "userId",
                as: "userInfo"
            }
        };
        const limit = {$limit: 100};
        const pipeline = [matchStage,limit,lookupStage];
        const [result1,result2] = await Promise.all([
            client.db(dbName).collection(baseCollection).aggregate(pipeline).toArray(),
            client.db(dbName).collection(baseCollection).aggregate(pipeline).explain("executionStats")
        ]);
        return {result1,result2 };
    }catch(error){
        console.log("error in lookupQueryBehaviour",error);
    }
}

const normalQueryIndexingBehaviour = async () => {
    try{
        const dbName = "sample_db";
        const baseCollection = "sample_1_cr";
        const filter = {};
        filter.status = "NEW";
        // filter.amount = {$gt: 1963};
        const selectedKeys = { projection: { status: 1, amount: 1 } };
        const result = await client.db(dbName).collection(baseCollection).find(filter,selectedKeys).limit(100).explain("executionStats");
        return result;
    }catch(error){
        console.log("error in normalQueryIndexingBehaviour",error);
    }
}
