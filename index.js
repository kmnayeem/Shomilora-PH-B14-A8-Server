// import express from "express";
// import "dotenv/config";
// import { MongoClient } from "mongodb";

// const app = express();
// const port = 8000;

// const client = new MongoClient(process.env.MONGODB_URI);

// export async function connectToMongoDB() {
//   try {
//     await client.connect();
//     console.log("You successfully connected to MongoDB!");
//     return client;
//   } catch (err) {
//     console.dir(err);
//   }
// }

// const mongoClient = await connectToMongoDB();
// const dp = mongoClient.dp("Shomilora");
// const collection = dp.collection("users");



// app.get("/", (req, res) => {
//   res.send("Hello World from PH..");
// });

// app.listen(port, () => {
//   console.log(`Example app listening on port ${port}`);
// });








import express from "express";
import "dotenv/config";
import { MongoClient } from "mongodb";

const app = express();
const port = process.env.PORT || 8000;
app.use(express.json());
const client = new MongoClient(process.env.MONGODB_URI);
let collection;

async function connectToMongoDB() {
  try {
    if (!collection) {
      await client.connect();
      console.log("You successfully connected to MongoDB!");
      const db = client.db("Shomilora");
      collection = db.collection("users");
    }

    return collection;
  } catch (err) {
    console.error("MongoDB Connection Error:", err);
    throw err;
  }
}

app.use(async (req, res, next) => {
  try {
    await connectToMongoDB();
    next();
  } catch (error) {
    res.status(500).json({
      error: "Database connection failed",
    });
  }
});

app.get("/", (req, res) => {
  res.send("Hello World from PH..");
});

if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`amar server chole ${port}`);
  });
}

export default app;

