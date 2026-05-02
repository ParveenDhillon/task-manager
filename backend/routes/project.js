import express from "express";
import { prisma } from "../prismaClient.js";

import { authMiddleware } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/roleMiddleware.js";

const router = express.Router();


// ======================================================
// 📌 GET ALL PROJECTS (AUTH REQUIRED)
// ======================================================
router.get("/", authMiddleware, async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        tasks: true,
        members: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================================
// 📌 CREATE PROJECT (ADMIN ONLY)
// ======================================================
router.post("/", authMiddleware, isAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Project name required" });
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        createdBy: req.user.userId,
      },
    });

    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================================
// 📌 DELETE PROJECT (ADMIN ONLY)
// ======================================================
router.delete("/:id", authMiddleware, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    await prisma.project.delete({
      where: { id },
    });

    res.json({ message: "Project deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================================
// 📌 ADD MEMBER TO PROJECT (ADMIN ONLY - IMPORTANT FEATURE)
// ======================================================
router.post(
  "/:id/add-member",
  authMiddleware,
  isAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;

      const member = await prisma.projectMember.create({
        data: {
          projectId: id,
          userId,
        },
      });

      res.json(member);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);


// ======================================================
// 📌 REMOVE MEMBER FROM PROJECT (ADMIN ONLY)
// ======================================================
router.delete(
  "/:id/remove-member/:userId",
  authMiddleware,
  isAdmin,
  async (req, res) => {
    try {
      const { id, userId } = req.params;

      await prisma.projectMember.deleteMany({
        where: {
          projectId: id,
          userId,
        },
      });

      res.json({ message: "Member removed" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

export default router;