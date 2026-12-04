# Shomilora Backend API

Shomilora is a community event management backend built with Node.js, Express.js, and MongoDB. It provides REST APIs for event management, user authentication, and event participation.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- JOSE (JWT Verification)
- CORS
- dotenv
- Vercel

## Features

- Create, read, update, and delete events (CRUD).
- View all events and upcoming events.
- View single event details.
- View events created or joined by the logged-in user.
- Join events and cancel participation.
- Prevent duplicate joins and joining one's own events.
- Restrict event updates and deletion to the event creator.
- Prevent participation in completed events.
- Authenticate users using JWT verification.
- Store event and user data in MongoDB.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check server status |
| POST | `/events` | Create an event |
| GET | `/events` | Get all events (Protected) |
| GET | `/upcoming-events` | Get upcoming events (Public) |
| GET | `/events/:id` | Get single event details |
| GET | `/my-events/:email` | Get created events (Protected) |
| GET | `/joined-events/:email` | Get joined events (Protected) |
| POST | `/events/:id/join` | Join an event (Protected) |
| DELETE | `/events/:id/join` | Cancel participation (Protected) |
| PATCH | `/events/:id` | Update an event (Protected) |
| DELETE | `/events/:id` | Delete an event (Protected) |

## Authentication

Protected routes use JWT Bearer token verification through JOSE and a remote JWKS endpoint. The backend also verifies user accounts and checks event ownership.

Required header:

`Authorization: Bearer YOUR_ACCESS_TOKEN`

## Environment Variables

Create a `.env` file:

```env
PORT=8000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```

## Installation and Setup

```bash
npm install
node index.js
```

Ensure `package.json` contains `"type": "module"` and the environment variables are configured correctly.

Local server: `http://localhost:8000`

## Deployment

The backend supports Vercel deployment. Configure the required environment variables in Vercel and ensure MongoDB and the JWKS endpoint are accessible from the deployed application.
