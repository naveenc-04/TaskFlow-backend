require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// middlewares
// Only these browser origins may call the API (comma-separated in CLIENT_URL)
const isProduction = process.env.NODE_ENV === "production";
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((url) => url.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (isProduction && allowedOrigins.length === 0) {
  throw new Error("CLIENT_URL must be set in production");
}

app.use(
  cors({
    origin(origin, callback) {
      const isLocal = !isProduction && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
      callback(null, allowedOrigins.includes(origin) || isLocal);
    },
  })
);
app.use(express.json());

// Send safe error messages; full details go to the server log only
function sendError(res, err) {
  if (err.name === "ValidationError") {
    const fields = Object.keys(err.errors).join(", ");
    return res.status(400).json({ error: `Invalid value for: ${fields}` });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid value for: ${err.path}` });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
}

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, {})
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.log("MongoDB Error:", err));

// Import Task model
const Task = require("./models/Task");

// ROUTES
app.get("/", (req, res) => {
  res.send("Task Manager API is running");
});

// Get all tasks
app.get("/api/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: "Could not fetch tasks" });
  }
});

// Add new task
app.post("/api/tasks", async (req, res) => {
  try {
    const { title, description, priority, status, dueDate } = req.body || {};

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const task = new Task({
      title,
      description,
      priority,
      status,
      dueDate,
    });

    await task.save();

    res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (err) {
    sendError(res, err);
  }
});


// Update task
app.put("/api/tasks/:id", async (req, res) => {
  try {
    // only allow these fields to be changed
    const changes = {};
    for (const key of ["title", "description", "priority", "status", "dueDate"]) {
      if (req.body?.[key] !== undefined) changes[key] = req.body[key];
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: changes },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (err) {
    sendError(res, err);
  }
});


// Delete task
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    sendError(res, err);
  }
});

// Errors raised before a route runs, such as invalid JSON
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status < 500 ? "Invalid request" : "Something went wrong" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
