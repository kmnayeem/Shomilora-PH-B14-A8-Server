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








// import express from "express";
// import "dotenv/config";
// import { MongoClient } from "mongodb";

// const app = express();
// const port = process.env.PORT || 8000;
// app.use(express.json());
// const client = new MongoClient(process.env.MONGODB_URI);
// let collection;

// async function connectToMongoDB() {
//   try {
//     if (!collection) {
//       await client.connect();
//       console.log("You successfully connected to MongoDB!");
//       const db = client.db("Shomilora");
//       collection = db.collection("users");
//     }

//     return collection;
//   } catch (err) {
//     console.error("MongoDB Connection Error:", err);
//     throw err;
//   }
// }

// app.use(async (req, res, next) => {
//   try {
//     await connectToMongoDB();
//     next();
//   } catch (error) {
//     res.status(500).json({
//       error: "Database connection failed",
//     });
//   }
// });

// app.get("/", (req, res) => {
//   res.send("Hello World from PH..");
// });

// if (process.env.NODE_ENV !== "production") {
//   app.listen(port, () => {
//     console.log(`amar server chole ${port}`);
//   });
// }

// export default app;












// import express from "express";
// import "dotenv/config";
// import { MongoClient, ObjectId } from "mongodb";
// import cors from "cors";

// const app = express();
// app.use(cors());
// app.use(express.json());

// const port = process.env.PORT || 8000;

// const client = new MongoClient(process.env.MONGODB_URI);
// let eventCollection;

// // Database Connection
// async function connectToMongoDB() {
//   try {
//     if (!eventCollection) {
//       await client.connect();

//       console.log("You successfully connected to MongoDB!");

//       const db = client.db("Shomilora");
//       eventCollection = db.collection("events");
//     }

//     return eventCollection;
//   } catch (err) {
//     console.error("MongoDB Connection Error:", err);
//     throw err;
//   }
// }

// // Database Middleware
// app.use(async (req, res, next) => {
//   try {
//     await connectToMongoDB();
//     next();
//   } catch (error) {
//     res.status(500).json({
//       error: "Database connection failed",
//     });
//   }
// });

// // Home Route
// app.get("/", (req, res) => {
//   res.send("Hello World from Shomilora!");
// });

// // CREATE EVENT
// app.post("/events", async (req, res) => {
//   try {
//     const data = req.body;

//     const result = await eventCollection.insertOne(data);

//     res.send(result);
//   } catch (err) {
//     res.status(500).send({
//       message: "Failed to create event",
//       error: err.message,
//     });
//   }
// });

// // GET ALL EVENTS
// app.get("/events", async (req, res) => {
//   try {
//     const events = await eventCollection
//       .find()
//       .sort({ createdAt: -1 })
//       .toArray();

//     res.send(events);
//   } catch (err) {
//     res.status(500).send({
//       message: "Failed to fetch events",
//       error: err.message,
//     });
//   }
// });

// // GET SINGLE EVENT
// app.get("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const event = await eventCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).send({
//         message: "Event not found",
//       });
//     }

//     res.send(event);
//   } catch (err) {
//     res.status(500).send({
//       message: "Failed to fetch event",
//       error: err.message,
//     });
//   }
// });

// // GET MY EVENTS
// app.get("/my-events/:email", async (req, res) => {
//   try {
//     const events = await eventCollection
//       .find({ email: req.params.email })
//       .sort({ createdAt: -1 })
//       .toArray();

//     res.send(events);
//   } catch (err) {
//     res.status(500).send({
//       message: "Failed to fetch my events",
//       error: err.message,
//     });
//   }
// });

// // UPDATE EVENT
// app.put("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const result = await eventCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $set: req.body,
//       }
//     );

//     res.send(result);
//   } catch (err) {
//     res.status(500).send({
//       message: "Failed to update event",
//       error: err.message,
//     });
//   }
// });

// // DELETE EVENT
// app.delete("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).send({
//         message: "Invalid Event ID",
//       });
//     }

//     const result = await eventCollection.deleteOne({
//       _id: new ObjectId(id),
//     });

//     res.send(result);
//   } catch (err) {
//     res.status(500).send({
//       message: "Failed to delete event",
//       error: err.message,
//     });
//   }
// });

// // Server
// if (process.env.NODE_ENV !== "production") {
//   app.listen(port, () => {
//     console.log(`amar server chole ${port}`);
//   });
// }

// export default app;










// import express from "express";
// import "dotenv/config";
// import cors from "cors";
// import { MongoClient, ObjectId } from "mongodb";

// const app = express();
// const port = process.env.PORT || 8000;

// app.use(cors());
// app.use(express.json());

// const client = new MongoClient(process.env.MONGO_URI);

// let eventsCollection;

// // MongoDB Connection
// async function connectToMongoDB() {
//   if (!eventsCollection) {
//     await client.connect();

//     console.log("MongoDB Connected Successfully!");

//     const db = client.db("Shomilora");
//     eventsCollection = db.collection("events");
//   }

//   return eventsCollection;
// }

// // Database Middleware
// app.use(async (req, res, next) => {
//   try {
//     await connectToMongoDB();
//     next();
//   } catch (error) {
//     console.log("Database Error:", error.message);

//     res.status(500).json({
//       message: "Database connection failed",
//     });
//   }
// });

// // Home Route
// app.get("/", (req, res) => {
//   res.send("Hello World from Shomilora!");
// });

// // Helper: get requester email from header, body, or query
// function getRequesterEmail(req) {
//   const raw =
//     req.headers["x-user-email"] ||
//     req.body?.userEmail ||
//     req.body?.email ||
//     req.query?.email ||
//     "";
//   return String(raw).trim().toLowerCase();
// }

// // Helper: escape special regex characters in email
// function escapeRegex(value) {
//   return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// }

// // Helper: get today's date in YYYY-MM-DD format
// function getTodayDateString() {
//   return new Date().toLocaleDateString("en-CA");
// }

// // CREATE EVENT
// app.post("/events", async (req, res) => {
//   try {
//     const eventData = req.body;

//     if (
//       !eventData?.title?.trim() ||
//       !eventData?.type?.trim() ||
//       !eventData?.date ||
//       !eventData?.location?.trim() ||
//       !eventData?.thumbnail?.trim() ||
//       !eventData?.description?.trim() ||
//       !eventData?.email?.trim()
//     ) {
//       return res.status(400).json({
//         message: "All event fields are required",
//       });
//     }

//     const result = await eventsCollection.insertOne({
//       ...eventData,
//       title: eventData.title.trim(),
//       type: eventData.type.trim(),
//       location: eventData.location.trim(),
//       thumbnail: eventData.thumbnail.trim(),
//       description: eventData.description.trim(),
//       email: eventData.email.trim(),
//       joinedUsers: [],
//       createdAt: new Date(),
//     });

//     res.status(201).json({
//       success: true,
//       message: "Event created successfully",
//       insertedId: result.insertedId,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // READ ALL EVENTS
// app.get("/events", async (req, res) => {
//   try {
//     const result = await eventsCollection
//       .find()
//       .sort({ createdAt: -1 })
//       .toArray();

//     res.send(result);
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // READ EVENTS CREATED BY A USER
// app.get("/my-events/:email", async (req, res) => {
//   try {
//     const email = decodeURIComponent(req.params.email || "").trim();

//     if (!email) {
//       return res.status(400).json({
//         message: "User email is required",
//       });
//     }

//     const emailRegex = new RegExp(`^${escapeRegex(email)}$`, "i");

//     const result = await eventsCollection
//       .find({ email: emailRegex })
//       .sort({ date: 1, createdAt: -1 })
//       .toArray();

//     res.send(result);
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // READ EVENTS JOINED BY A USER
// app.get("/joined-events/:email", async (req, res) => {
//   try {
//     const email = decodeURIComponent(req.params.email || "").trim();

//     if (!email) {
//       return res.status(400).json({
//         message: "User email is required",
//       });
//     }

//     const emailRegex = new RegExp(`^${escapeRegex(email)}$`, "i");

//     const result = await eventsCollection
//       .find({
//         $or: [
//           { "joinedUsers.email": emailRegex },
//           { joinedUsers: emailRegex },
//         ],
//       })
//       .sort({ date: 1, createdAt: -1 })
//       .toArray();

//     res.send(result);
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // READ SINGLE EVENT
// app.get("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({
//         message: "Invalid Event ID",
//       });
//     }

//     const result = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!result) {
//       return res.status(404).json({
//         message: "Event not found",
//       });
//     }

//     res.send(result);
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // JOIN EVENT
// app.post("/events/:id/join", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({
//         message: "Invalid Event ID",
//       });
//     }

//     const email = getRequesterEmail(req);
//     const name = String(req.body?.name || "").trim();

//     if (!email) {
//       return res.status(401).json({
//         message: "Please login to join this event",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).json({
//         message: "Event not found",
//       });
//     }

//     if ((event.email || "").trim().toLowerCase() === email) {
//       return res.status(403).json({
//         message: "Event creators cannot join their own events",
//       });
//     }

//     const existingUsers = Array.isArray(event.joinedUsers)
//       ? event.joinedUsers
//       : [];

//     const alreadyJoined = existingUsers.some((item) => {
//       const itemEmail =
//         typeof item === "string" ? item : item?.email || "";
//       return itemEmail.trim().toLowerCase() === email;
//     });

//     if (alreadyJoined) {
//       return res.status(400).json({
//         message: "You have already joined this event",
//       });
//     }

//     const participant = {
//       email,
//       name,
//       joinedAt: new Date(),
//     };

//     await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       { $push: { joinedUsers: participant } }
//     );

//     res.status(200).json({
//       success: true,
//       message: "Joined event successfully",
//       joinedUsers: [...existingUsers, participant],
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // CANCEL JOIN EVENT
// app.delete("/events/:id/join", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({
//         message: "Invalid Event ID",
//       });
//     }

//     const email = getRequesterEmail(req);

//     if (!email) {
//       return res.status(401).json({
//         message: "Authentication required",
//       });
//     }

//     const event = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!event) {
//       return res.status(404).json({
//         message: "Event not found",
//       });
//     }

//     const existingUsers = Array.isArray(event.joinedUsers)
//       ? event.joinedUsers
//       : [];

//     const hasJoined = existingUsers.some((item) => {
//       const itemEmail =
//         typeof item === "string" ? item : item?.email || "";
//       return itemEmail.trim().toLowerCase() === email;
//     });

//     if (!hasJoined) {
//       return res.status(404).json({
//         message: "You have not joined this event",
//       });
//     }

//     const emailRegex = new RegExp(`^${escapeRegex(email)}$`, "i");

//     await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $pull: {
//           joinedUsers: { email: emailRegex },
//         },
//       }
//     );

//     // Also pull if any legacy entry was stored as a plain string
//     await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       { $pull: { joinedUsers: emailRegex } }
//     );

//     const updatedEvent = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     res.status(200).json({
//       success: true,
//       message: "Participation cancelled successfully",
//       joinedUsers: updatedEvent?.joinedUsers || [],
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // UPDATE EVENT
// app.patch("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({
//         message: "Invalid Event ID",
//       });
//     }

//     const requesterEmail = getRequesterEmail(req);

//     if (!requesterEmail) {
//       return res.status(401).json({
//         message: "Authentication required",
//       });
//     }

//     const existingEvent = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!existingEvent) {
//       return res.status(404).json({
//         message: "Event not found",
//       });
//     }

//     if ((existingEvent.email || "").trim().toLowerCase() !== requesterEmail) {
//       return res.status(403).json({
//         message: "You can only update your own events",
//       });
//     }

//     const { title, type, date, location, thumbnail, description } =
//       req.body || {};

//     if (
//       !title?.trim() ||
//       !type?.trim() ||
//       !date ||
//       !location?.trim() ||
//       !thumbnail?.trim() ||
//       !description?.trim()
//     ) {
//       return res.status(400).json({
//         message: "All event fields are required",
//       });
//     }

//     if (String(date).slice(0, 10) < getTodayDateString()) {
//       return res.status(400).json({
//         message: "Past date is not allowed",
//       });
//     }

//     const updateFields = {
//       title: title.trim(),
//       type: type.trim(),
//       date: String(date).slice(0, 10),
//       location: location.trim(),
//       thumbnail: thumbnail.trim(),
//       description: description.trim(),
//       updatedAt: new Date(),
//     };

//     const result = await eventsCollection.updateOne(
//       { _id: new ObjectId(id) },
//       { $set: updateFields }
//     );

//     res.send(result);
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // DELETE EVENT
// app.delete("/events/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({
//         message: "Invalid Event ID",
//       });
//     }

//     const requesterEmail = getRequesterEmail(req);

//     if (!requesterEmail) {
//       return res.status(401).json({
//         message: "Authentication required",
//       });
//     }

//     const existingEvent = await eventsCollection.findOne({
//       _id: new ObjectId(id),
//     });

//     if (!existingEvent) {
//       return res.status(404).json({
//         message: "Event not found",
//       });
//     }

//     if ((existingEvent.email || "").trim().toLowerCase() !== requesterEmail) {
//       return res.status(403).json({
//         message: "You can only delete your own events",
//       });
//     }

//     const result = await eventsCollection.deleteOne({
//       _id: new ObjectId(id),
//     });

//     res.send(result);
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });

// // Server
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

const app = express();
const port = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// MongoDB Connection
const client = new MongoClient(process.env.MONGO_URI);

let eventsCollection;
let sessionsCollection;
let usersCollection;

async function connectDB() {
  if (!eventsCollection) {
    await client.connect();

    const db = client.db("Shomilora");
    eventsCollection = db.collection("events");
    sessionsCollection = db.collection("session");
    usersCollection = db.collection("user");

    console.log("MongoDB Connected Successfully!");
  }

  return eventsCollection;
}

// Verify Better Auth session token from Authorization header
async function verifyAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return res.status(401).send({
        message: "Authentication required. Please login first.",
      });
    }

    const session = await sessionsCollection.findOne({ token });

    if (!session || new Date(session.expiresAt) <= new Date()) {
      return res.status(401).send({
        message: "Session expired. Please sign in again.",
      });
    }

    const userQuery = ObjectId.isValid(session.userId)
      ? { $or: [{ _id: new ObjectId(session.userId) }, { _id: session.userId }] }
      : { _id: session.userId };

    const user = await usersCollection.findOne(userQuery);

    if (!user || !user.email) {
      return res.status(401).send({
        message: "User account not found.",
      });
    }

    req.user = {
      id: String(user._id),
      email: user.email.trim().toLowerCase(),
      name: user.name || "",
    };

    next();
  } catch (error) {
    res.status(500).send({
      message: "Authentication verification failed.",
    });
  }
}

// Database Middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).send({
      message: "Database connection failed",
    });
  }
});

// Home Route
app.get("/", (req, res) => {
  res.send("Hello World from Shomilora!");
});

// Create Event
app.post("/events", verifyAuth, async (req, res) => {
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

    const result = await eventsCollection.insertOne({
      title: event.title.trim(),
      type: event.type.trim(),
      date: event.date,
      location: event.location.trim(),
      thumbnail: event.thumbnail.trim(),
      description: event.description.trim(),
      email: req.user.email,
      joinedUsers: [],
      createdAt: new Date(),
    });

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
app.get("/events", async (req, res) => {
  try {
    const result = await eventsCollection
      .find()
      .sort({ date: 1 })
      .toArray();

    res.send(result);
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

    const result = await eventsCollection
      .find({ date: { $gte: today } })
      .sort({ date: 1 })
      .limit(6)
      .toArray();

    res.send(result);
  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Get My Created Events
app.get("/my-events/:email", verifyAuth, async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email).trim().toLowerCase();

    if (email !== req.user.email) {
      return res.status(403).send({
        message: "Unauthorized access",
      });
    }

    const result = await eventsCollection
      .find({ email: req.user.email })
      .sort({ date: 1 })
      .toArray();

    res.send(result);
  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Get Joined Events
app.get("/joined-events/:email", verifyAuth, async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email).trim().toLowerCase();

    if (email !== req.user.email) {
      return res.status(403).send({
        message: "Unauthorized access",
      });
    }

    const result = await eventsCollection
      .find({ "joinedUsers.email": req.user.email })
      .sort({ date: 1 })
      .toArray();

    res.send(result);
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

    const result = await eventsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!result) {
      return res.status(404).send({
        message: "Event not found",
      });
    }

    res.send(result);
  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Join Event
app.post("/events/:id/join", verifyAuth, async (req, res) => {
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

    if (event.email.toLowerCase() === email.toLowerCase()) {
      return res.status(400).send({
        message: "You cannot join your own event",
      });
    }

    const alreadyJoined = event.joinedUsers?.some(
      (user) => user.email.toLowerCase() === email.toLowerCase()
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
            email: email.toLowerCase(),
            name: name || "",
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
app.delete("/events/:id/join", verifyAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const email = req.user.email;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: "Invalid Event ID",
      });
    }

    const result = await eventsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $pull: {
          joinedUsers: { email },
        },
      }
    );

    res.send({
      success: true,
      message: "Join cancelled successfully",
      result,
    });
  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Update Event
app.patch("/events/:id", verifyAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const { title, type, date, location, thumbnail, description } =
      req.body || {};
    const email = req.user.email;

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

    if (
      !email ||
      (event.email || "").trim().toLowerCase() !== email.toLowerCase()
    ) {
      return res.status(403).send({
        message: "You can only update your own events",
      });
    }

    if (!title || !type || !date || !location || !thumbnail || !description) {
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

    const result = await eventsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          title: title.trim(),
          type: type.trim(),
          date,
          location: location.trim(),
          thumbnail: thumbnail.trim(),
          description: description.trim(),
          updatedAt: new Date(),
        },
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
app.delete("/events/:id", verifyAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const email = req.user.email;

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

    if (
      !email ||
      (event.email || "").trim().toLowerCase() !== email.toLowerCase()
    ) {
      return res.status(403).send({
        message: "You can only delete your own events",
      });
    }

    const result = await eventsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    res.send({
      success: true,
      message: "Event deleted successfully",
      result,
    });
  } catch (error) {
    res.status(500).send({
      message: error.message,
    });
  }
});

// Start Server
if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

export default app;
