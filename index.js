import express from "express";
import "dotenv/config";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";
import { createRemoteJWKSet, jwtVerify } from "jose";

const app = express();
const port = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// MongoDB Configuration
if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is missing from environment variables");
}

if (!process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is missing from environment variables");
}

const client = new MongoClient(process.env.MONGO_URI);

// Connect to MongoDB
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    throw error;
  }
}

const mongoClient = await connectToMongoDB();

const db = mongoClient.db("Shomilora");
const eventsCollection = db.collection("events");
const usersCollection = db.collection("user");

// JWT Configuration
const JWKS = createRemoteJWKSet(
  new URL("/api/auth/jwks", process.env.CLIENT_URL)
);

// Get Today's Date (YYYY-MM-DD)
function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// JWT Authentication Middleware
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

    const email =
      typeof payload.email === "string"
        ? payload.email.trim().toLowerCase()
        : "";

    if (!email) {
      return res.status(401).send({
        message: "User email not found in token.",
      });
    }

    const user = await usersCollection.findOne({
      email: email,
    });

    if (!user) {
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
    console.error("Create Event Error:", error.message);

    res.status(500).send({
      message: error.message,
    });
  }
});

// Get All Events (Login Required)
app.get("/events", verifyToken, async (req, res) => {
  try {
    const events = await eventsCollection
      .find()
      .sort({ date: 1 })
      .toArray();

    res.send(events);
  } catch (error) {
    console.error("Get Events Error:", error.message);

    res.status(500).send({
      message: error.message,
    });
  }
});

// Get Upcoming Events (Public)
app.get("/upcoming-events", async (req, res) => {
  try {
    const today = getTodayDateString();

    const events = await eventsCollection
      .find({
        date: { $gte: today },
      })
      .sort({ date: 1 })
      .toArray();

    res.send(events);
  } catch (error) {
    console.error("Upcoming Events Error:", error.message);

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
      .find({
        email: req.user.email,
      })
      .sort({ date: 1 })
      .toArray();

    res.send(events);
  } catch (error) {
    console.error("My Events Error:", error.message);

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
    console.error("Joined Events Error:", error.message);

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

    const today = getTodayDateString();
    const eventDate =
      typeof event.date === "string"
        ? event.date.trim().slice(0, 10)
        : "";

    if (eventDate && eventDate < today) {
      return res.status(400).send({
        message: "Completed events cannot be joined",
      });
    }

    res.send(event);
  } catch (error) {
    console.error("Single Event Error:", error.message);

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

    const today = getTodayDateString();
    const eventDate =
      typeof event.date === "string"
        ? event.date.trim().slice(0, 10)
        : "";

    if (eventDate && eventDate < today) {
      return res.status(400).send({
        message: "Completed events cannot be joined",
      });
    }

    if (event.email?.toLowerCase() === email) {
      return res.status(400).send({
        message: "You cannot join your own event",
      });
    }

    const alreadyJoined = event.joinedUsers?.some(
      (user) => user.email?.toLowerCase() === email
    );

    if (alreadyJoined) {
      return res.status(400).send({
        message: "Already joined this event",
      });
    }

    await eventsCollection.updateOne(
      {
        _id: new ObjectId(id),
        "joinedUsers.email": { $ne: email },
      },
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
    console.error("Join Event Error:", error.message);

    res.status(500).send({
      message: error.message,
    });
  }
});

// Cancel Join
app.delete("/events/:id/join", verifyToken, async (req, res) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({
        message: "Invalid Event ID",
      });
    }

    const result = await eventsCollection.updateOne(
      {
        _id: new ObjectId(id),
      },
      {
        $pull: {
          joinedUsers: {
            email: req.user.email,
          },
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({
        message: "Event not found",
      });
    }

    res.send({
      success: true,
      message: "Join cancelled successfully",
    });
  } catch (error) {
    console.error("Cancel Join Error:", error.message);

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

    const today = getTodayDateString();
    const eventDate =
      typeof event.date === "string"
        ? event.date.trim().slice(0, 10)
        : "";

    if (eventDate && eventDate < today) {
      return res.status(400).send({
        message: "Completed events cannot be updated",
      });
    }

    if (event.email?.toLowerCase() !== req.user.email) {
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
      typeof title !== "string" ||
      typeof type !== "string" ||
      typeof date !== "string" ||
      typeof location !== "string" ||
      typeof thumbnail !== "string" ||
      typeof description !== "string" ||
      !title.trim() ||
      !type.trim() ||
      !date.trim() ||
      !location.trim() ||
      !thumbnail.trim() ||
      !description.trim()
    ) {
      return res.status(400).send({
        message: "All fields are required",
      });
    }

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
      {
        _id: new ObjectId(id),
      },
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
    console.error("Update Event Error:", error.message);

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

    const today = getTodayDateString();
    const eventDate =
      typeof event.date === "string"
        ? event.date.trim().slice(0, 10)
        : "";

    if (eventDate && eventDate < today) {
      return res.status(400).send({
        message: "Completed events cannot be deleted",
      });
    }

    if (event.email?.toLowerCase() !== req.user.email) {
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
    console.error("Delete Event Error:", error.message);

    res.status(500).send({
      message: error.message,
    });
  }
});

// Start Local Server
// Vercel handles the serverless invocation automatically.
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

export default app;
