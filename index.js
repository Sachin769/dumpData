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
        // for (let i = 0; i < TOTAL; i += BATCH_SIZE) {
        //     const batch = [];
        //     for (let j = 0; j < BATCH_SIZE; j++) {
        //         batch.push({
        //             userId: Math.floor(Math.random() * 1000000),
        //             status: ["NEW", "PAID", "CANCELLED"][Math.floor(Math.random() * 3)],
        //             region: ["IN", "US", "EU"][Math.floor(Math.random() * 3)],
        //             amount: Math.floor(Math.random() * 10000),
        //             createdAt: new Date(Date.now() - Math.random() * 1e10)
        //         });
        //         // console.log("batch",batch.length);
        //         // return false;
        //     }
        //     const result = await client.db("sample_db").collection("sample_1_cr").insertMany(batch,{ordered: false});
        //     console.log(`Inserted ${i + BATCH_SIZE}`);
        // }
        // const limit = 1000000;
        // const skip = 0 * 1000000;
        // const fetchAllUserId = await client.db("sample_db").collection("sample_1_cr").find().sort({ createdAt: -1 }).skip(skip).limit(limit).toArray();
        // console.log("fetchAllUserId", fetchAllUserId);
        // const allUserIds = fetchAllUserId.map(item => item.userId);
        // for (let i = 0; i < fetchAllUserId.length; i++) {

        // }
        // console.log("allUserIds", allUserIds);
        console.log("database connected succesfully");
        dbDumpForLookup();
    } catch (error) {
        console.log("error", error);
    }
})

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

// const dbDumpForLookup = async () => {
//     try{
//         const dbName = "sample_db";
//         const collectionName1 = "sample_1_cr";
//         const keyName1 = "userId";
//         const collectionName2 = "users";
//         const itemsPerPage = 1000000;
//         let pageNo = 1;
//         const sortedBy = {
//             createdAt: -1
//         }
        
//         const selectedKeys = {
//             projection: {[keyName1]: 1,_id: 0}
//         }

//         while(true){
//             const skipBy = (pageNo-1)*itemsPerPage;
//             const fetchForeignKeysValue = await client.db(dbName).collection(collectionName1).find({},selectedKeys).sort(sortedBy).skip(skipBy).limit(itemsPerPage).toArray();
//             if (fetchForeignKeysValue.length === 0) {
//                 console.log(`Completed! No more data on page ${pageNo}`);
//                 break;
//             }         
//             const allSelectedIdsArr = fetchForeignKeysValue.map(item=>item.userId);
//             for(let i=0;i<allSelectedIdsArr.length;i++){
//                 const userData = {
//                     userName: generateRandomUsername(),
//                     userId: allSelectedIdsArr[i],
//                     countryCode: "+91",
//                     mobileNumber: generateRandomMobile(),
//                     email: generateRandomEmailAlt(),
//                 }
//                 const isUserExist = await client.db(dbName).collection(collectionName2).find({userId: userData.userId}).toArray();
//                 if(isUserExist.length){
//                     continue;
//                 }
//                 const insertedDoc = await client.db(dbName).collection(collectionName2).insertOne(userData);
//                 // console.log("insertedDoc",insertedDoc);
//             }
//             console.log("pageNo.",pageNo);
//             pageNo += 1;

//         }
//         console.log("allSelectedIdsArr",allSelectedIdsArr);
//         return false;
//     }catch(error){
//         console.log("error in dbDumpForLookup",error);
//     }
// }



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
