// import express from "express";
// import "dotenv/config";
// import cors from "cors";
// import { MongoClient, ObjectId } from "mongodb";

// const app = express();
// const port = process.env.PORT || 8000;

// app.use(cors());
// app.use(express.json());

// // MongoDB Connection
// const client = new MongoClient(process.env.MONGO_URI);

// let eventsCollection;
// let sessionsCollection;
// let usersCollection;

// async function connectDB() {
//   if (!eventsCollection) {
//     await client.connect();

//     const db = client.db("Shomilora");
//     eventsCollection = db.collection("events");
//     sessionsCollection = db.collection("session");
//     usersCollection = db.collection("user");

//     console.log("MongoDB Connected Successfully!");
//   }

//   return eventsCollection;
// }

// // Verify Better Auth session token from Authorization header
// async function verifyAuth(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization || "";
//     const token = authHeader.startsWith("Bearer ")
//       ? authHeader.slice(7).trim()
//       : "";

//     if (!token) {
//       return res.status(401).send({
//         message: "Authentication required. Please login first.",
//       });
//     }

//     const session = await sessionsCollection.findOne({ token });

//     if (!session || new Date(session.expiresAt) <= new Date()) {
//       return res.status(401).send({
//         message: "Session expired. Please sign in again.",
//       });
//     }

//     const userQuery = ObjectId.isValid(session.userId)
//       ? { $or: [{ _id: new ObjectId(session.userId) }, { _id: session.userId }] }
//       : { _id: session.userId };

//     const user = await usersCollection.findOne(userQuery);

//     if (!user || !user.email) {
//       return res.status(401).send({
//         message: "User account not found.",
//       });
//     }

//     req.user = {
//       id: String(user._id),
//       email: user.email.trim().toLowerCase(),
//       name: user.name || "",
//     };

//     next();
//   } catch (error) {
//     res.status(500).send({
//       message: "Authentication verification failed.",
//     });
//   }
// }

// // Database Middleware
// app.use(async (req, res, next) => {
//   try {
//     await connectDB();
//     next();
//   } catch (error) {
//     res.status(500).send({
//       message: "Database connection failed",
//     });
//   }
// });

// // Home Route
// app.get("/", (req, res) => {
//   res.send("Hello World from Shomilora!");
// });

// // Create Event
// app.post("/events", verifyAuth, async (req, res) => {
//   try {
//     const event = req.body;

//     if (
//       !event.title ||
//       !event.type ||
//       !event.date ||
//       !event.location ||
//       !event.thumbnail ||
//       !event.description
//     ) {
//       return res.status(400).send({
//         message: "All fields are required",
//       });
//     }

//     const result = await eventsCollection.insertOne({
//       title: event.title.trim(),
//       type: event.type.trim(),
//       date: event.date,
//       location: event.location.trim(),
//       thumbnail: event.thumbnail.trim(),
//       description: event.description.trim(),
//       email: req.user.email,
//       joinedUsers: [],
//       createdAt: new Date(),
//     });

//     res.status(201).send({
//       success: true,
//       message: "Event created successfully",
//       insertedId: result.insertedId,
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get All Events
// app.get("/events", async (req, res) => {
//   try {
//     const result = await eventsCollection
//       .find()
//       .sort({ date: 1 })
//       .toArray();

//     res.send(result);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Upcoming Events
// app.get("/upcoming-events", async (req, res) => {
//   try {
//     const today = new Date().toLocaleDateString("en-CA");

//     const result = await eventsCollection
//       .find({ date: { $gte: today } })
//       .sort({ date: 1 })
//       .limit(6)
//       .toArray();

//     res.send(result);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get My Created Events
// app.get("/my-events/:email", verifyAuth, async (req, res) => {
//   try {
//     const email = decodeURIComponent(req.params.email).trim().toLowerCase();

//     if (email !== req.user.email) {
//       return res.status(403).send({
//         message: "Unauthorized access",
//       });
//     }

//     const result = await eventsCollection
//       .find({ email: req.user.email })
//       .sort({ date: 1 })
//       .toArray();

//     res.send(result);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Joined Events
// app.get("/joined-events/:email", verifyAuth, async (req, res) => {
//   try {
//     const email = decodeURIComponent(req.params.email).trim().toLowerCase();

//     if (email !== req.user.email) {
//       return res.status(403).send({
//         message: "Unauthorized access",
//       });
//     }

//     const result = await eventsCollection
//       .find({ "joinedUsers.email": req.user.email })
//       .sort({ date: 1 })
//       .toArray();

//     res.send(result);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Single Event
// app.get("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const result = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!result) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     res.send(result);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Join Event
// app.post("/events/:id/join", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;
//     const email = req.user.email;
//     const name = req.user.name || req.body?.name || "";

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (event.email.toLowerCase() === email.toLowerCase()) {
//       return res.status(400).send({
//         message: "You cannot join your own event",
//       });
//     }

//     const alreadyJoined = event.joinedUsers?.some(
//       (user) => user.email.toLowerCase() === email.toLowerCase()
//     );

//     if (alreadyJoined) {
//       return res.status(400).send({
//         message: "Already joined this event",
//       });
//     }

//     await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $push: {
//           joinedUsers: {
//             email: email.toLowerCase(),
//             name: name || "",
//             joinedAt: new Date(),
//           },
//         },
//       }
//     );

//     res.send({
//       success: true,
//       message: "Joined successfully",
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Cancel Join
// app.delete("/events/:id/join", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;
//     const email = req.user.email;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const result = await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $pull: {
//           joinedUsers: { email },
//         },
//       }
//     );

//     res.send({
//       success: true,
//       message: "Join cancelled successfully",
//       result,
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Update Event
// app.patch("/events/:id", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;
//     const { title, type, date, location, thumbnail, description } =
//       req.body || {};
//     const email = req.user.email;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (
//       !email ||
//       (event.email || "").trim().toLowerCase() !== email.toLowerCase()
//     ) {
//       return res.status(403).send({
//         message: "You can only update your own events",
//       });
//     }

//     if (!title || !type || !date || !location || !thumbnail || !description) {
//       return res.status(400).send({
//         message: "All fields are required",
//       });
//     }

//     const today = new Date().toLocaleDateString("en-CA");

//     if (date < today) {
//       return res.status(400).send({
//         message: "Past date is not allowed",
//       });
//     }

//     const result = await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $set: {
//           title: title.trim(),
//           type: type.trim(),
//           date,
//           location: location.trim(),
//           thumbnail: thumbnail.trim(),
//           description: description.trim(),
//           updatedAt: new Date(),
//         },
//       }
//     );

//     res.send({
//       success: true,
//       message: "Event updated successfully",
//       result,
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Delete Event
// app.delete("/events/:id", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;
//     const email = req.user.email;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (
//       !email ||
//       (event.email || "").trim().toLowerCase() !== email.toLowerCase()
//     ) {
//       return res.status(403).send({
//         message: "You can only delete your own events",
//       });
//     }

//     const result = await eventsCollection.deleteOne({
//       _id: new ObjectId(id),
//     });

//     res.send({
//       success: true,
//       message: "Event deleted successfully",
//       result,
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Start Server
// if (process.env.NODE_ENV !== "production") {
//   app.listen(port, () => {
//     console.log(`Server running on port ${port}`);
//   });
// }

// export default app;



















// import express from "express";
// import "dotenv/config";
// import cors from "cors";
// import { MongoClient, ObjectId } from "mongodb";
// import { createRemoteJWKSet, jwtVerify } from "jose";


// const app = express();
// const port = process.env.PORT || 8000;

// app.use(cors());
// app.use(express.json());

// // MongoDB Connection
// const client = new MongoClient(process.env.MONGO_URI);

// let eventsCollection;
// let sessionsCollection;
// let usersCollection;

// async function connectDB() {
//   if (!eventsCollection) {
//     await client.connect();

//     const db = client.db("Shomilora");

//     eventsCollection = db.collection("events");
//     sessionsCollection = db.collection("session");
//     usersCollection = db.collection("user");

//     console.log("MongoDB Connected Successfully!");
//   }
// }

// // Database Middleware
// app.use(async (req, res, next) => {
//   try {
//     await connectDB();
//     next();
//   } catch (error) {
//     res.status(500).send({
//       message: "Database connection failed",
//     });
//   }
// });

// // Authentication Middleware
// async function verifyAuth(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization || "";

//     const token = authHeader.startsWith("Bearer ")
//       ? authHeader.split(" ")[1]
//       : "";

//     if (!token) {
//       return res.status(401).send({
//         message: "Authentication required. Please login first.",
//       });
//     }

//     // Find session
//     const session = await sessionsCollection.findOne({
//       token: token,
//     });

//     if (!session || new Date(session.expiresAt) <= new Date()) {
//       return res.status(401).send({
//         message: "Session expired. Please sign in again.",
//       });
//     }

//     // Find user
//     let user;

//     if (ObjectId.isValid(session.userId)) {
//       user = await usersCollection.findOne({
//         $or: [
//           { _id: new ObjectId(session.userId) },
//           { _id: session.userId },
//         ],
//       });
//     } else {
//       user = await usersCollection.findOne({
//         _id: session.userId,
//       });
//     }

//     if (!user || !user.email) {
//       return res.status(401).send({
//         message: "User account not found.",
//       });
//     }

//     req.user = {
//       id: String(user._id),
//       email: user.email.trim().toLowerCase(),
//       name: user.name || "",
//     };

//     next();
//   } catch (error) {
//     res.status(500).send({
//       message: "Authentication verification failed.",
//     });
//   }
// }

// // Home Route
// app.get("/", (req, res) => {
//   res.send("Hello World from Shomilora!");
// });

// // Create Event
// app.post("/events", verifyAuth, async (req, res) => {
//   try {
//     const event = req.body;

//     if (
//       !event.title ||
//       !event.type ||
//       !event.date ||
//       !event.location ||
//       !event.thumbnail ||
//       !event.description
//     ) {
//       return res.status(400).send({
//         message: "All fields are required",
//       });
//     }

//     const newEvent = {
//       title: event.title.trim(),
//       type: event.type.trim(),
//       date: event.date,
//       location: event.location.trim(),
//       thumbnail: event.thumbnail.trim(),
//       description: event.description.trim(),
//       email: req.user.email,
//       joinedUsers: [],
//       createdAt: new Date(),
//     };

//     const result = await eventsCollection.insertOne(newEvent);

//     res.status(201).send({
//       success: true,
//       message: "Event created successfully",
//       insertedId: result.insertedId,
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get All Events
// app.get("/events", async (req, res) => {
//   try {
//     const events = await eventsCollection
//       .find()
//       .sort({ date: 1 })
//       .toArray();

//     res.send(events);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Upcoming Events
// app.get("/upcoming-events", async (req, res) => {
//   try {
//     const today = new Date().toLocaleDateString("en-CA");

//     const events = await eventsCollection
//       .find({ date: { $gte: today } })
//       .sort({ date: 1 })
//       .limit(6)
//       .toArray();

//     res.send(events);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get My Created Events
// app.get("/my-events/:email", verifyAuth, async (req, res) => {
//   try {
//     const email = decodeURIComponent(req.params.email)
//       .trim()
//       .toLowerCase();

//     if (email !== req.user.email) {
//       return res.status(403).send({
//         message: "Unauthorized access",
//       });
//     }

//     const events = await eventsCollection
//       .find({ email: req.user.email })
//       .sort({ date: 1 })
//       .toArray();

//     res.send(events);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Joined Events
// app.get("/joined-events/:email", verifyAuth, async (req, res) => {
//   try {
//     const email = decodeURIComponent(req.params.email)
//       .trim()
//       .toLowerCase();

//     if (email !== req.user.email) {
//       return res.status(403).send({
//         message: "Unauthorized access",
//       });
//     }

//     const events = await eventsCollection
//       .find({
//         "joinedUsers.email": req.user.email,
//       })
//       .sort({ date: 1 })
//       .toArray();

//     res.send(events);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Single Event
// app.get("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     res.send(event);
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Join Event
// app.post("/events/:id/join", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;
//     const email = req.user.email;
//     const name = req.user.name || req.body?.name || "";

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (event.email.toLowerCase() === email) {
//       return res.status(400).send({
//         message: "You cannot join your own event",
//       });
//     }

//     const alreadyJoined = event.joinedUsers?.some(
//       (user) => user.email.toLowerCase() === email
//     );

//     if (alreadyJoined) {
//       return res.status(400).send({
//         message: "Already joined this event",
//       });
//     }

//     await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $push: {
//           joinedUsers: {
//             email: email,
//             name: name,
//             joinedAt: new Date(),
//           },
//         },
//       }
//     );

//     res.send({
//       success: true,
//       message: "Joined successfully",
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Cancel Join
// app.delete("/events/:id/join", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;
//     const email = req.user.email;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $pull: {
//           joinedUsers: { email: email },
//         },
//       }
//     );

//     res.send({
//       success: true,
//       message: "Join cancelled successfully",
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Update Event
// app.patch("/events/:id", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (event.email.toLowerCase() !== req.user.email) {
//       return res.status(403).send({
//         message: "You can only update your own events",
//       });
//     }

//     const { title, type, date, location, thumbnail, description } =
//       req.body;

//     if (
//       !title ||
//       !type ||
//       !date ||
//       !location ||
//       !thumbnail ||
//       !description
//     ) {
//       return res.status(400).send({
//         message: "All fields are required",
//       });
//     }

//     const today = new Date().toLocaleDateString("en-CA");

//     if (date < today) {
//       return res.status(400).send({
//         message: "Past date is not allowed",
//       });
//     }

//     const updatedEvent = {
//       title: title.trim(),
//       type: type.trim(),
//       date: date,
//       location: location.trim(),
//       thumbnail: thumbnail.trim(),
//       description: description.trim(),
//       updatedAt: new Date(),
//     };

//     const result = await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $set: updatedEvent,
//       }
//     );

//     res.send({
//       success: true,
//       message: "Event updated successfully",
//       result,
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Delete Event
// app.delete("/events/:id", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (event.email.toLowerCase() !== req.user.email) {
//       return res.status(403).send({
//         message: "You can only delete your own events",
//       });
//     }

//     await eventsCollection.deleteOne({
//       _id: new ObjectId(id),
//     });

//     res.send({
//       success: true,
//       message: "Event deleted successfully",
//     });
//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Start Server
// if (process.env.NODE_ENV !== "production") {
//   app.listen(port, () => {
//     console.log(`Server running on port ${port}`);
//   });
// }

// export default app;




// import express from "express";
// import "dotenv/config";
// import cors from "cors";
// import { MongoClient, ObjectId } from "mongodb";
// import { createRemoteJWKSet, jwtVerify } from "jose";

// const app = express();
// const port = process.env.PORT || 8000;

// app.use(cors());
// app.use(express.json());

// // MongoDB Connection
// const client = new MongoClient(process.env.MONGO_URI);

// let eventsCollection;
// let sessionsCollection;
// let usersCollection;

// async function connectDB() {
//   if (!eventsCollection) {
//     await client.connect();

//     const db = client.db("Shomilora");

//     eventsCollection = db.collection("events");
//     sessionsCollection = db.collection("session");
//     usersCollection = db.collection("user");

//     console.log("MongoDB Connected Successfully!");
//   }
// }

// // Database Middleware
// app.use(async (req, res, next) => {
//   try {
//     await connectDB();
//     next();
//   } catch (error) {
//     console.log(error);

//     res.status(500).send({
//       message: "Database connection failed",
//     });
//   }
// });

// // JWT Configuration
// const JWKS = createRemoteJWKSet(
//   new URL("/api/auth/jwks", process.env.CLIENT_URL || "http://localhost:3000")
// );

// // JWT Authentication Middleware
// async function verifyAuth(req, res, next) {
//   try {
//     const authHeader = req.headers.authorization || "";

//     const token = authHeader.startsWith("Bearer ")
//       ? authHeader.split(" ")[1]
//       : "";

//     if (!token) {
//       return res.status(401).send({
//         message: "Authentication required. Please login first.",
//       });
//     }

//     // Verify JWT
//     const { payload } = await jwtVerify(token, JWKS);

//     // Get user email or subject ID from verified JWT payload
//     const email =
//       typeof payload.email === "string"
//         ? payload.email.trim().toLowerCase()
//         : "";
//     const subjectId = typeof payload.sub === "string" ? payload.sub.trim() : "";

//     let user = null;

//     if (email) {
//       user = await usersCollection.findOne({ email });
//     } else if (subjectId) {
//       user = ObjectId.isValid(subjectId)
//         ? await usersCollection.findOne({
//             $or: [{ _id: new ObjectId(subjectId) }, { _id: subjectId }],
//           })
//         : await usersCollection.findOne({ _id: subjectId });
//     }

//     if (!user || !user.email) {
//       return res.status(401).send({
//         message: "User account not found.",
//       });
//     }

//     // Save user information
//     req.user = {
//       id: String(user._id),
//       email: user.email.trim().toLowerCase(),
//       name: user.name || "",
//     };

//     next();

//   } catch (error) {
//     console.log("JWT Verification Error:", error.message);

//     return res.status(401).send({
//       message: "Invalid or expired token. Please login again.",
//     });
//   }
// }

// // Home Route
// app.get("/", (req, res) => {
//   res.send("Hello World from Shomilora!");
// });

// // Create Event
// app.post("/events", verifyAuth, async (req, res) => {
//   try {
//     const event = req.body;

//     if (
//       !event.title ||
//       !event.type ||
//       !event.date ||
//       !event.location ||
//       !event.thumbnail ||
//       !event.description
//     ) {
//       return res.status(400).send({
//         message: "All fields are required",
//       });
//     }

//     const newEvent = {
//       title: event.title.trim(),
//       type: event.type.trim(),
//       date: event.date,
//       location: event.location.trim(),
//       thumbnail: event.thumbnail.trim(),
//       description: event.description.trim(),
//       email: req.user.email,
//       joinedUsers: [],
//       createdAt: new Date(),
//     };

//     const result = await eventsCollection.insertOne(newEvent);

//     res.status(201).send({
//       success: true,
//       message: "Event created successfully",
//       insertedId: result.insertedId,
//     });

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get All Events
// app.get("/events", async (req, res) => {
//   try {
//     const events = await eventsCollection
//       .find()
//       .sort({ date: 1 })
//       .toArray();

//     res.send(events);

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Upcoming Events
// app.get("/upcoming-events", async (req, res) => {
//   try {
//     const today = new Date().toLocaleDateString("en-CA");

//     const events = await eventsCollection
//       .find({ date: { $gte: today } })
//       .sort({ date: 1 })
//       .limit(6)
//       .toArray();

//     res.send(events);

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get My Created Events
// app.get("/my-events/:email", verifyAuth, async (req, res) => {
//   try {
//     const email = decodeURIComponent(req.params.email)
//       .trim()
//       .toLowerCase();

//     if (email !== req.user.email) {
//       return res.status(403).send({
//         message: "Unauthorized access",
//       });
//     }

//     const events = await eventsCollection
//       .find({ email: req.user.email })
//       .sort({ date: 1 })
//       .toArray();

//     res.send(events);

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Joined Events
// app.get("/joined-events/:email", verifyAuth, async (req, res) => {
//   try {
//     const email = decodeURIComponent(req.params.email)
//       .trim()
//       .toLowerCase();

//     if (email !== req.user.email) {
//       return res.status(403).send({
//         message: "Unauthorized access",
//       });
//     }

//     const events = await eventsCollection
//       .find({
//         "joinedUsers.email": req.user.email,
//       })
//       .sort({ date: 1 })
//       .toArray();

//     res.send(events);

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Get Single Event
// app.get("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     res.send(event);

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Join Event
// app.post("/events/:id/join", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;
//     const email = req.user.email;
//     const name = req.user.name || req.body?.name || "";

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (event.email.toLowerCase() === email) {
//       return res.status(400).send({
//         message: "You cannot join your own event",
//       });
//     }

//     const alreadyJoined = event.joinedUsers?.some(
//       (user) => user.email.toLowerCase() === email
//     );

//     if (alreadyJoined) {
//       return res.status(400).send({
//         message: "Already joined this event",
//       });
//     }

//     await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $push: {
//           joinedUsers: {
//             email: email,
//             name: name,
//             joinedAt: new Date(),
//           },
//         },
//       }
//     );

//     res.send({
//       success: true,
//       message: "Joined successfully",
//     });

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Cancel Join
// app.delete("/events/:id/join", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;
//     const email = req.user.email;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $pull: {
//           joinedUsers: { email: email },
//         },
//       }
//     );

//     res.send({
//       success: true,
//       message: "Join cancelled successfully",
//     });

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Update Event
// app.patch("/events/:id", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (event.email.toLowerCase() !== req.user.email) {
//       return res.status(403).send({
//         message: "You can only update your own events",
//       });
//     }

//     const {
//       title,
//       type,
//       date,
//       location,
//       thumbnail,
//       description,
//     } = req.body;

//     if (
//       !title ||
//       !type ||
//       !date ||
//       !location ||
//       !thumbnail ||
//       !description
//     ) {
//       return res.status(400).send({
//         message: "All fields are required",
//       });
//     }

//     const today = new Date().toLocaleDateString("en-CA");

//     if (date < today) {
//       return res.status(400).send({
//         message: "Past date is not allowed",
//       });
//     }

//     const updatedEvent = {
//       title: title.trim(),
//       type: type.trim(),
//       date: date,
//       location: location.trim(),
//       thumbnail: thumbnail.trim(),
//       description: description.trim(),
//       updatedAt: new Date(),
//     };

//     const result = await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $set: updatedEvent,
//       }
//     );

//     res.send({
//       success: true,
//       message: "Event updated successfully",
//       result,
//     });

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Delete Event
// app.delete("/events/:id", verifyAuth, async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     if (event.email.toLowerCase() !== req.user.email) {
//       return res.status(403).send({
//         message: "You can only delete your own events",
//       });
//     }

//     await eventsCollection.deleteOne({
//       _id: new ObjectId(id),
//     });

//     res.send({
//       success: true,
//       message: "Event deleted successfully",
//     });

//   } catch (error) {
//     res.status(500).send({
//       message: error.message,
//     });
//   }
// });

// // Start Server
// if (process.env.NODE_ENV !== "production") {
//   app.listen(port, () => {
//     console.log(`Server running on port ${port}`);
//   });
// }

// export default app;









import express from "express";
import "dotenv/config";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";
import { createRemoteJWKSet, jwtVerify } from "jose";

const app = express();
const port = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// MongoDB Connection
const client = new MongoClient(process.env.MONGO_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();

    console.log("You successfully connected to MongoDB!");

    return client;
  } catch (err) {
    console.error("MongoDB Connection Error:", err.message);
    throw err;
  }
}

// Connect MongoDB
const mongoClient = await connectToMongoDB();

const db = mongoClient.db("Shomilora");

const eventsCollection = db.collection("events");
const usersCollection = db.collection("user");

// JWT Configuration
const JWKS = createRemoteJWKSet(
  new URL("/api/auth/jwks", process.env.CLIENT_URL)
);

// JWT Middleware
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send({
      message: "Authentication required. Please login first.",
    });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).send({
      message: "Unauthorized!",
    });
  }

  try {
    const { payload } = await jwtVerify(token, JWKS);

    // Get user email from JWT
    const email =
      typeof payload.email === "string"
        ? payload.email.trim().toLowerCase()
        : "";

    if (!email) {
      return res.status(401).send({
        message: "User email not found in token.",
      });
    }

    // Find user from MongoDB
    const user = await usersCollection.findOne({
      email: email,
    });

    if (!user) {
      return res.status(401).send({
        message: "User account not found.",
      });
    }

    // Save logged-in user
    req.user = {
      id: String(user._id),
      email: user.email.trim().toLowerCase(),
      name: user.name || "",
    };

    next();

  } catch (error) {
    console.error("JWT Verification Error:", error.message);

    return res.status(401).send({
      message: "Invalid or expired token. Please login again.",
    });
  }
};

// Home Route
app.get("/", (req, res) => {
  res.send("Hello World from Shomilora!");
});

// Create Event
app.post("/events", verifyToken, async (req, res) => {
  try {
    const event = req.body;

    if (
      !event.title ||
      !event.type ||
      !event.date ||
      !event.location ||
      !event.thumbnail ||
      !event.description
    ) {
      return res.status(400).send({
        message: "All fields are required",
      });
    }

    const newEvent = {
      title: event.title.trim(),
      type: event.type.trim(),
      date: event.date,
      location: event.location.trim(),
      thumbnail: event.thumbnail.trim(),
      description: event.description.trim(),
      email: req.user.email,
      joinedUsers: [],
      createdAt: new Date(),
    };

    const result = await eventsCollection.insertOne(newEvent);

    res.status(201).send({
      success: true,
      message: "Event created successfully",
      insertedId: result.insertedId,
    });

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Get All Events
app.get("/events", verifyToken, async (req, res) => {
  try {
    const events = await eventsCollection
      .find()
      .sort({ date: 1 })
      .toArray();

    res.send(events);

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Get Upcoming Events
app.get("/upcoming-events", async (req, res) => {
  try {
    const today = new Date().toLocaleDateString("en-CA");

    const events = await eventsCollection
      .find({ date: { $gte: today } })
      .sort({ date: 1 })
      .limit(6)
      .toArray();

    res.send(events);

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Get My Created Events
app.get("/my-events/:email", verifyToken, async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email)
      .trim()
      .toLowerCase();

    if (email !== req.user.email) {
      return res.status(403).send({
        message: "Unauthorized access",
      });
    }

    const events = await eventsCollection
      .find({ email: req.user.email })
      .sort({ date: 1 })
      .toArray();

    res.send(events);

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Get Joined Events
app.get("/joined-events/:email", verifyToken, async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email)
      .trim()
      .toLowerCase();

    if (email !== req.user.email) {
      return res.status(403).send({
        message: "Unauthorized access",
      });
    }

    const events = await eventsCollection
      .find({
        "joinedUsers.email": req.user.email,
      })
      .sort({ date: 1 })
      .toArray();

    res.send(events);

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Get Single Event
app.get("/events/:id", async (req, res) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: "Invalid Event ID",
      });
    }

    const event = await eventsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).send({
        message: "Event not found",
      });
    }

    res.send(event);

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Join Event
app.post("/events/:id/join", verifyToken, async (req, res) => {
  try {
    const id = req.params.id;
    const email = req.user.email;
    const name = req.user.name || req.body?.name || "";

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: "Invalid Event ID",
      });
    }

    const event = await eventsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).send({
        message: "Event not found",
      });
    }

    if (event.email.toLowerCase() === email) {
      return res.status(400).send({
        message: "You cannot join your own event",
      });
    }

    const alreadyJoined = event.joinedUsers?.some(
      (user) => user.email.toLowerCase() === email
    );

    if (alreadyJoined) {
      return res.status(400).send({
        message: "Already joined this event",
      });
    }

    await eventsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $push: {
          joinedUsers: {
            email: email,
            name: name,
            joinedAt: new Date(),
          },
        },
      }
    );

    res.send({
      success: true,
      message: "Joined successfully",
    });

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Cancel Join
app.delete("/events/:id/join", verifyToken, async (req, res) => {
  try {
    const id = req.params.id;
    const email = req.user.email;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: "Invalid Event ID",
      });
    }

    await eventsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $pull: {
          joinedUsers: { email: email },
        },
      }
    );

    res.send({
      success: true,
      message: "Join cancelled successfully",
    });

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Update Event
app.patch("/events/:id", verifyToken, async (req, res) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: "Invalid Event ID",
      });
    }

    const event = await eventsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).send({
        message: "Event not found",
      });
    }

    if (event.email.toLowerCase() !== req.user.email) {
      return res.status(403).send({
        message: "You can only update your own events",
      });
    }

    const {
      title,
      type,
      date,
      location,
      thumbnail,
      description,
    } = req.body;

    if (
      !title ||
      !type ||
      !date ||
      !location ||
      !thumbnail ||
      !description
    ) {
      return res.status(400).send({
        message: "All fields are required",
      });
    }

    const today = new Date().toLocaleDateString("en-CA");

    if (date < today) {
      return res.status(400).send({
        message: "Past date is not allowed",
      });
    }

    const updatedEvent = {
      title: title.trim(),
      type: type.trim(),
      date: date,
      location: location.trim(),
      thumbnail: thumbnail.trim(),
      description: description.trim(),
      updatedAt: new Date(),
    };

    const result = await eventsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: updatedEvent,
      }
    );

    res.send({
      success: true,
      message: "Event updated successfully",
      result,
    });

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Delete Event
app.delete("/events/:id", verifyToken, async (req, res) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: "Invalid Event ID",
      });
    }

    const event = await eventsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).send({
        message: "Event not found",
      });
    }

    if (event.email.toLowerCase() !== req.user.email) {
      return res.status(403).send({
        message: "You can only delete your own events",
      });
    }

    await eventsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    res.send({
      success: true,
      message: "Event deleted successfully",
    });

  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Start Server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

export default app;
