const express = require("express");
const Task = require("../models/Task");
const authenticate = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, category, dueDate } = req.body;
    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Task title is required." });
    }

    const task = new Task({
      title: title.trim(),
      category: category || "Work",
      dueDate: dueDate ? new Date(dueDate) : undefined,
      userId: req.userId,
    });

    await task.save();
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, completed, category, dueDate } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (!title || !title.trim()) {
        return res.status(400).json({ message: "Task title cannot be empty." });
      }
      updates.title = title.trim();
    }

    if (completed !== undefined) {
      updates.completed = Boolean(completed);
    }

    if (category !== undefined) {
      updates.category = category;
    }

    if (dueDate !== undefined) {
      updates.dueDate = dueDate ? new Date(dueDate) : undefined;
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
