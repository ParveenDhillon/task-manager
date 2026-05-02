import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/task.js";
import projectRoutes from "./routes/project.js";

dotenv.config();

const app = express();

// 🔐 Middlewares
app.use(cors());
app.use(express.json());

// 🔑 Routes
app.use("/api", authRoutes);           // /signup, /login
app.use("/api/tasks", taskRoutes);     // tasks CRUD
app.use("/api/projects", projectRoutes); // projects CRUD

// 🧪 Health check
app.get("/", (req, res) => {
  res.send("Team Task Manager API Running 🚀");
});

// 🚀 Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});