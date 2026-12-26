# TaskFlow (Backend)

REST API for the [TaskFlow frontend](https://github.com/naveenc-04/TaskFlow-frontend), built with Node.js, Express, MongoDB and Mongoose.

## Features
- Create, read, update and delete tasks
- Input validation for priority, status and text length
- Safe error messages that don't expose internal details
- CORS limited to configured frontend origins

> There is no authentication yet. CORS only restricts browsers, not direct requests, so store demo data only.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List tasks, newest first |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### Task fields

| Field | Rules |
|---|---|
| `title` | Required, up to 100 characters |
| `description` | Optional, up to 1000 characters |
| `priority` | `Low`, `Medium` (default) or `High` |
| `status` | `Pending` (default), `In Progress` or `Completed` |
| `dueDate` | Optional date |

## Run locally
Requires Node.js 20.19 or newer and a MongoDB database.

```bash
git clone https://github.com/naveenc-04/TaskFlow-backend.git
cd TaskFlow-backend
npm install
cp .env.example .env
npm run dev
```

The API runs on http://localhost:5000.

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `PORT` | Port, default `5000` |
| `CLIENT_URL` | Allowed frontend origins, comma-separated. Required in production |

## Test
With the server running locally on port 5000:

```bash
node smoke-test.js
```

It creates a temporary task, checks CRUD and validation, then deletes it.

## Deployment (Render)
- Build command: `npm install`
- Start command: `npm start`
- Environment: `MONGO_URI`, `CLIENT_URL`, `NODE_ENV=production`
