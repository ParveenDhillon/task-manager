import express from "express";
import { prisma } from "../prismaClient.js";

import { authMiddleware } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/roleMiddleware.js";

const router = express.Router();


// ======================================================
// 📌 GET ALL TASKS (Protected)
// ======================================================
router.get("/", authMiddleware, async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        assignee: true,
        project: true,
      },
    });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================================
// 📌 CREATE TASK (Admin or Member allowed, but authenticated)
// ======================================================
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, status, dueDate, assignedTo, projectId } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ error: "Title and projectId required" });
    }

    const task = await prisma.task.create({
      data: {
        title,
        status: status || "TODO",
        dueDate: dueDate ? new Date(dueDate) : null,
        assignedTo,
        projectId,
      },
    });

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================================
// 📌 UPDATE TASK STATUS (Only assigned user or admin)
// ======================================================
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    // optional safety check
    if (
      existingTask.assignedTo !== req.user.userId &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({ error: "Not allowed" });
    }

    const task = await prisma.task.update({
      where: { id },
      data: { status },
    });

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================================
// 📌 DELETE TASK (ADMIN ONLY)
// ======================================================
router.delete("/:id", authMiddleware, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.task.delete({
      where: { id },
    });

    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;