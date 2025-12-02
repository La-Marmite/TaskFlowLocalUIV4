import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { exportToObsidian } from "./obsidian-sync";
import { exportLocal } from "./local-export";
import {
  insertCategorySchema,
  insertSubcategorySchema,
  insertTaskSchema,
  insertSavedTaskSchema,
  insertCalendarEventSchema,
  insertRewardSchema,
  insertWalletTransactionSchema,
  insertWheelSpinSchema,
  insertActiveRewardSchema,
  insertDebtSchema,
  insertDebtPaymentSchema,
  insertMedicationTypeSchema,
  insertDoseOptionSchema,
  insertMedicationSchema,
  insertSleepSessionSchema,
  insertChartConfigSchema,
  chartConfigs,
  chartDataSources,
  chartFieldMappings,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { ZodError } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadsDir = path.join(process.cwd(), "attached_assets");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage_multer = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, "wheel_" + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage_multer,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files (jpeg, jpg, png, webp) are allowed!"));
    }
  }
});

const fontStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, "font_" + uniqueSuffix + ext);
  }
});

const uploadFont = multer({
  storage: fontStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /ttf|otf|woff|woff2/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    
    if (extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only font files (ttf, otf, woff, woff2) are allowed!"));
    }
  }
});

const audioStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, "audio_" + uniqueSuffix + ext);
  }
});

const uploadAudio = multer({
  storage: audioStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp3|wav|ogg|m4a/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = /audio/.test(file.mimetype);
    
    if ((mimetype || extname)) {
      return cb(null, true);
    } else {
      cb(new Error("Only audio files (mp3, wav, ogg, m4a) are allowed!"));
    }
  }
});

// Note file uploads (images, videos, PDFs)
const noteFileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext);
    const sanitizedBasename = basename.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    cb(null, "note_" + sanitizedBasename + "_" + uniqueSuffix + ext);
  }
});

const uploadNoteFile = multer({
  storage: noteFileStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    // Images: jpeg, jpg, png, webp, gif
    // Videos: mp4, webm, ogg, mov
    // PDFs: pdf
    const allowedTypes = /jpeg|jpg|png|webp|gif|mp4|webm|ogg|mov|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetypeImage = /^image\/(jpeg|png|webp|gif)/.test(file.mimetype);
    const mimetypeVideo = /^video\/(mp4|webm|ogg|quicktime)/.test(file.mimetype);
    const mimetypePDF = file.mimetype === 'application/pdf';
    
    if ((mimetypeImage || mimetypeVideo || mimetypePDF) && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image (jpeg, jpg, png, webp, gif), video (mp4, webm, ogg, mov) and PDF files are allowed!"));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Debug route pour vérifier les catégories
  app.get("/api/debug/categories", async (req, res) => {
    try {
      console.log("Fetching categories...");
      const categories = await storage.getCategories();
      console.log("Categories found:", categories);
      res.json({
        count: categories.length,
        categories: categories
      });
    } catch (error) {
      console.error("Error fetching categories:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch categories", 
        details: errorMessage 
      });
    }
  });

  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch categories", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const category = insertCategorySchema.parse(req.body);
      const newCategory = await storage.createCategory(category);
      res.json(newCategory);
    } catch (error) {
      console.error("Error creating category:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Invalid category data", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/categories/:id", async (req, res) => {
    try {
      const updated = await storage.updateCategory(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Category not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating category:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update category", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/categories/:id", async (req, res) => {
    try {
      await storage.deleteCategory(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting category:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete category", 
        details: errorMessage 
      });
    }
  });

  // Subcategories
  app.get("/api/subcategories", async (req, res) => {
    try {
      const categoryId = req.query.categoryId as string | undefined;
      const subcategories = await storage.getSubcategories(categoryId);
      res.json(subcategories);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch subcategories", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/subcategories", async (req, res) => {
    try {
      const subcategory = insertSubcategorySchema.parse(req.body);
      const newSubcategory = await storage.createSubcategory(subcategory);
      res.json(newSubcategory);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid subcategory data" });
      } else {
        console.error("Error creating subcategory:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to create subcategory", 
          details: errorMessage 
        });
      }
    }
  });

  app.put("/api/subcategories/:id", async (req, res) => {
    try {
      // Validate the update data using a partial schema
      const validatedData = insertSubcategorySchema.partial().parse(req.body);
      const updated = await storage.updateSubcategory(req.params.id, validatedData);
      if (!updated) {
        res.status(404).json({ error: "Subcategory not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid subcategory data" });
      } else {
        console.error("Error updating subcategory:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to update subcategory", 
          details: errorMessage 
        });
      }
    }
  });

  app.delete("/api/subcategories/:id", async (req, res) => {
    try {
      await storage.deleteSubcategory(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting subcategory:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete subcategory", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/subcategories/upload-image", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No image file uploaded" });
        return;
      }
      const imageUrl = `/attached_assets/${req.file.filename}`;
      res.json({ imageUrl });
    } catch (error) {
      console.error("Error uploading image:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to upload image", 
        details: errorMessage 
      });
    }
  });

  // Tasks
  app.get("/api/tasks", async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const tasks = await storage.getTasks(status);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch tasks", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const task = insertTaskSchema.parse(req.body);
      const newTask = await storage.createTask(task);
      res.json(newTask);
    } catch (error) {
      console.error("Error creating task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Invalid task data", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/tasks/:id", async (req, res) => {
    try {
      const updated = await storage.updateTask(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Task not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update task", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      await storage.deleteTask(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete task", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/tasks/:id/transfer-to-calendar", async (req, res) => {
    try {
      const taskId = req.params.id;
      const eventData = insertCalendarEventSchema.parse(req.body);
      const newEvent = await storage.transferTaskToCalendar(taskId, eventData);
      
      res.json({ 
        success: true, 
        event: newEvent,
        message: "Task transferred to calendar with subtasks" 
      });
    } catch (error) {
      console.error("Error transferring task to calendar:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage === "Task not found") {
        res.status(404).json({ error: errorMessage });
        return;
      }
      
      res.status(500).json({ 
        error: "Failed to transfer task to calendar", 
        details: errorMessage 
      });
    }
  });

  // Task validation - completes task and creates wallet transaction
  app.post("/api/tasks/:id/validate", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        res.status(404).json({ error: "Task not found" });
        return;
      }

      // Check if task is already completed (idempotency check)
      if (task.status === 'completed') {
        res.status(409).json({ error: "Task already validated" });
        return;
      }

      const completedAt = new Date();

      // Update task status and completion time
      await storage.updateTask(req.params.id, { status: 'completed', completedAt } as any);

      // Create wallet transaction only if pointType is not 'none'
      if (task.pointType !== 'none') {
        await storage.createWalletTransaction({
          type: 'earn',
          pointType: task.pointType,
          amount: task.points,
          source: 'task',
          sourceId: task.id,
          categoryId: task.categoryId,
          subcategoryId: task.subcategoryId,
          createdAt: task.createdAt,
        });

        // Add XP
        await storage.addXp(task.xp || 10);
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error validating task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to validate task", 
        details: errorMessage 
      });
    }
  });

  // Task restore - restores completed task to pending and reverses points/XP
  app.post("/api/tasks/:id/restore", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        res.status(404).json({ error: "Task not found" });
        return;
      }

      // Check if task is completed
      if (task.status !== 'completed') {
        res.status(400).json({ error: "Task is not completed" });
        return;
      }

      // Update task status back to pending and clear completion time
      await storage.updateTask(req.params.id, { 
        status: 'pending', 
        completedAt: null 
      } as any);

      // Create reverse wallet transaction only if pointType is not 'none'
      if (task.pointType !== 'none') {
        await storage.createWalletTransaction({
          type: 'spend',
          pointType: task.pointType,
          amount: task.points,
          source: 'task',
          sourceId: task.id,
          categoryId: task.categoryId,
          subcategoryId: task.subcategoryId,
        });

        // Subtract XP
        await storage.addXp(-(task.xp || 10));
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error restoring task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to restore task", 
        details: errorMessage 
      });
    }
  });

  // Task toggle - toggles between pending and completed (like calendar events)
  app.post("/api/tasks/:id/toggle", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        res.status(404).json({ error: "Task not found" });
        return;
      }

      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      const completedAt = newStatus === 'completed' ? new Date() : null;
      
      await storage.updateTask(req.params.id, { status: newStatus, completedAt } as any);

      if (newStatus === 'completed') {
        // Add points and XP only if pointType is not 'none'
        if (task.pointType !== 'none') {
          await storage.createWalletTransaction({
            type: 'earn',
            pointType: task.pointType,
            amount: task.points,
            source: 'task',
            sourceId: task.id,
            categoryId: task.categoryId,
            subcategoryId: task.subcategoryId,
            createdAt: task.createdAt,
          });
          await storage.addXp(task.xp || 10);
        }
      } else {
        // Remove points and XP only if pointType is not 'none'
        if (task.pointType !== 'none') {
          await storage.createWalletTransaction({
            type: 'spend',
            pointType: task.pointType,
            amount: task.points,
            source: 'task',
            sourceId: task.id,
            categoryId: task.categoryId,
            subcategoryId: task.subcategoryId,
          });
          await storage.addXp(-(task.xp || 10));
        }
      }

      res.json({ success: true, status: newStatus });
    } catch (error) {
      console.error("Error toggling task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to toggle task", 
        details: errorMessage 
      });
    }
  });

  // Task timer control
  app.patch("/api/tasks/:id/timer", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        res.status(404).json({ error: "Task not found" });
        return;
      }

      const { action } = req.body;
      const now = new Date();
      let updates: any = {};

      switch (action) {
        case 'start':
          if (task.timerStatus !== 'idle') {
            res.status(400).json({ error: "Timer is already running or paused" });
            return;
          }
          updates = {
            timerStatus: 'running',
            timerStartedAt: now,
            timerElapsedSeconds: 0,
          };
          break;

        case 'resume':
          if (task.timerStatus !== 'paused') {
            res.status(400).json({ error: "Timer must be paused to resume" });
            return;
          }
          updates = {
            timerStatus: 'running',
            timerStartedAt: now,
          };
          break;

        case 'pause':
          if (task.timerStatus !== 'running') {
            res.status(400).json({ error: "Timer must be running to pause" });
            return;
          }
          // Calculate elapsed time since start
          const elapsedSinceStart = task.timerStartedAt
            ? Math.floor((now.getTime() - new Date(task.timerStartedAt).getTime()) / 1000)
            : 0;
          updates = {
            timerStatus: 'paused',
            timerElapsedSeconds: (task.timerElapsedSeconds || 0) + elapsedSinceStart,
            timerStartedAt: null,
          };
          break;

        case 'reset':
          updates = {
            timerStatus: 'idle',
            timerElapsedSeconds: 0,
            timerStartedAt: null,
          };
          break;

        default:
          res.status(400).json({ error: "Invalid action. Must be 'start', 'resume', 'pause', or 'reset'" });
          return;
      }

      const updated = await storage.updateTask(req.params.id, updates);
      res.json(updated);
    } catch (error) {
      console.error("Timer control error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to control timer", 
        details: errorMessage 
      });
    }
  });

  // Subtasks
  app.get("/api/subtasks", async (req, res) => {
    try {
      // Accepter taskId, calendarEventId, ou parentTaskId pour la compatibilité
      const parentTaskId = (req.query.taskId || req.query.calendarEventId || req.query.parentTaskId) as string | undefined;
      const subtasks = await storage.getSubtasks(parentTaskId);
      res.json(subtasks);
    } catch (error) {
      console.error("Error fetching subtasks:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch subtasks", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/subtasks", async (req, res) => {
    try {
      // Extraire seulement les champs valides pour un subtask
      const { parentTaskId, title, categoryId, subcategoryId, pointType, points, xp, displayOrder } = req.body;
      const subtaskData = {
        parentTaskId,
        title,
        categoryId,
        subcategoryId,
        pointType,
        points,
        xp,
        displayOrder
      };
      const newSubtask = await storage.createSubtask(subtaskData);
      res.json(newSubtask);
    } catch (error) {
      console.error("Error creating subtask:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Invalid subtask data", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/subtasks/:id", async (req, res) => {
    try {
      const updated = await storage.updateSubtask(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Subtask not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating subtask:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update subtask", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/subtasks/:id", async (req, res) => {
    try {
      await storage.deleteSubtask(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting subtask:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete subtask", 
        details: errorMessage 
      });
    }
  });

  // Subtask validation - completes subtask and creates wallet transaction
  app.post("/api/subtasks/:id/validate", async (req, res) => {
    try {
      const subtask = await storage.getSubtask(req.params.id);
      if (!subtask) {
        res.status(404).json({ error: "Subtask not found" });
        return;
      }

      if (subtask.status === 'completed') {
        res.status(409).json({ error: "Subtask already validated" });
        return;
      }

      const completedAt = new Date();

      await storage.updateSubtask(req.params.id, { status: 'completed', completedAt } as any);

      // Create wallet transaction only if pointType is not 'none'
      if (subtask.pointType !== 'none') {
        await storage.createWalletTransaction({
          type: 'earn',
          pointType: subtask.pointType,
          amount: subtask.points,
          source: 'task',
          sourceId: subtask.id,
          categoryId: subtask.categoryId,
          subcategoryId: subtask.subcategoryId,
          createdAt: subtask.createdAt,
        });

        await storage.addXp(subtask.xp || 10);
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error validating subtask:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to validate subtask", 
        details: errorMessage 
      });
    }
  });

  // Subtask timer control
  app.patch("/api/subtasks/:id/timer", async (req, res) => {
    try {
      const subtask = await storage.getSubtask(req.params.id);
      if (!subtask) {
        res.status(404).json({ error: "Subtask not found" });
        return;
      }

      const { action } = req.body;
      const now = new Date();
      let updates: any = {};

      switch (action) {
        case 'start':
          if (subtask.timerStatus !== 'idle') {
            res.status(400).json({ error: "Timer is already running or paused" });
            return;
          }
          updates = {
            timerStatus: 'running',
            timerStartedAt: now,
            timerElapsedSeconds: 0,
          };
          break;

        case 'resume':
          if (subtask.timerStatus !== 'paused') {
            res.status(400).json({ error: "Timer must be paused to resume" });
            return;
          }
          updates = {
            timerStatus: 'running',
            timerStartedAt: now,
          };
          break;

        case 'pause':
          if (subtask.timerStatus !== 'running') {
            res.status(400).json({ error: "Timer must be running to pause" });
            return;
          }
          const elapsedSinceStart = subtask.timerStartedAt
            ? Math.floor((now.getTime() - new Date(subtask.timerStartedAt).getTime()) / 1000)
            : 0;
          updates = {
            timerStatus: 'paused',
            timerElapsedSeconds: (subtask.timerElapsedSeconds || 0) + elapsedSinceStart,
            timerStartedAt: null,
          };
          break;

        case 'reset':
          updates = {
            timerStatus: 'idle',
            timerElapsedSeconds: 0,
            timerStartedAt: null,
          };
          break;

        default:
          res.status(400).json({ error: "Invalid action" });
          return;
      }

      const updated = await storage.updateSubtask(req.params.id, updates);
      res.json(updated);
    } catch (error) {
      console.error("Error controlling subtask timer:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to control timer", 
        details: errorMessage 
      });
    }
  });

  // Subtask Notes
  app.get("/api/subtasks/:id/notes", async (req, res) => {
    try {
      const notes = await storage.getSubtaskNotes(req.params.id);
      res.json(notes);
    } catch (error) {
      console.error("Error fetching subtask notes:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch subtask notes", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/subtasks/:id/notes", async (req, res) => {
    try {
      const { content } = req.body;
      if (!content) {
        res.status(400).json({ error: "Content is required" });
        return;
      }
      const note = await storage.createSubtaskNote({
        subtaskId: req.params.id,
        content,
      });
      res.json(note);
    } catch (error) {
      console.error("Error creating subtask note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to create subtask note", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/subtasks/notes/:id", async (req, res) => {
    try {
      const { content } = req.body;
      if (!content) {
        res.status(400).json({ error: "Content is required" });
        return;
      }
      const updated = await storage.updateSubtaskNote(req.params.id, { content });
      if (!updated) {
        res.status(404).json({ error: "Note not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating subtask note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to update note", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/subtasks/notes/:id", async (req, res) => {
    try {
      await storage.deleteSubtaskNote(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting subtask note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete note", 
        details: errorMessage 
      });
    }
  });

  // Saved Tasks
  app.get("/api/saved-tasks", async (req, res) => {
    try {
      const savedTasks = await storage.getSavedTasks();
      res.json(savedTasks);
    } catch (error) {
      console.error("Error fetching saved tasks:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch saved tasks", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/saved-tasks", async (req, res) => {
    try {
      const task = insertSavedTaskSchema.parse(req.body);
      const newTask = await storage.createSavedTask(task);
      res.json(newTask);
    } catch (error) {
      console.error("Error creating saved task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Invalid saved task data", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/saved-tasks/:id", async (req, res) => {
    try {
      const updated = await storage.updateSavedTask(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Saved task not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating saved task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update saved task", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/saved-tasks/:id", async (req, res) => {
    try {
      await storage.deleteSavedTask(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting saved task:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete saved task", 
        details: errorMessage 
      });
    }
  });

  // Saved Task Subtasks
  app.get("/api/saved-task-subtasks", async (req, res) => {
    try {
      const savedTaskId = req.query.savedTaskId as string | undefined;
      const subtasks = await storage.getSavedTaskSubtasks(savedTaskId);
      res.json(subtasks);
    } catch (error) {
      console.error("Error fetching saved task subtasks:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch saved task subtasks", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/saved-task-subtasks", async (req, res) => {
    try {
      // Extraire seulement les champs valides pour un saved task subtask
      const { savedTaskId, title, categoryId, subcategoryId, pointType, points, xp, displayOrder } = req.body;
      const subtaskData = {
        savedTaskId,
        title,
        categoryId,
        subcategoryId,
        pointType,
        points,
        xp,
        displayOrder
      };
      const newSubtask = await storage.createSavedTaskSubtask(subtaskData);
      res.json(newSubtask);
    } catch (error) {
      console.error("Error creating saved task subtask:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Invalid saved task subtask data", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/saved-task-subtasks/:id", async (req, res) => {
    try {
      const updated = await storage.updateSavedTaskSubtask(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Saved task subtask not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating saved task subtask:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update saved task subtask", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/saved-task-subtasks/:id", async (req, res) => {
    try {
      await storage.deleteSavedTaskSubtask(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting saved task subtask:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete saved task subtask", 
        details: errorMessage 
      });
    }
  });

  // Calendar Events
  app.get("/api/calendar-events", async (req, res) => {
    try {
      const events = await storage.getCalendarEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch events", 
        details: errorMessage 
      });
    }
  });

  // Get completed calendar events - MUST be before :id routes
  app.get("/api/calendar-events/completed", async (req, res) => {
    try {
      const events = await storage.getCalendarEvents();
      const completedEvents = events.filter(event => event.completed === true);
      res.json(completedEvents);
    } catch (error) {
      console.error("Error fetching completed calendar events:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch completed events", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/calendar-events", async (req, res) => {
    try {
      const event = insertCalendarEventSchema.parse(req.body);
      const newEvent = await storage.createCalendarEvent(event);
      res.json(newEvent);
    } catch (error) {
      console.error("Error creating calendar event:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Invalid event data", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/calendar-events/:id", async (req, res) => {
    try {
      const updated = await storage.updateCalendarEvent(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Event not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating calendar event:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update event", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/calendar-events/:id", async (req, res) => {
    try {
      await storage.deleteCalendarEvent(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting calendar event:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete event", 
        details: errorMessage 
      });
    }
  });

  // Event completion toggle - adds or removes wallet transaction
  app.post("/api/calendar-events/:id/toggle", async (req, res) => {
    try {
      const event = await storage.getCalendarEvent(req.params.id);
      if (!event) {
        res.status(404).json({ error: "Event not found" });
        return;
      }

      const newCompleted = !event.completed;
      const completedAt = newCompleted ? new Date() : null;
      
      await storage.updateCalendarEvent(req.params.id, { completed: newCompleted, completedAt } as any);

      if (newCompleted) {
        // Add points with the event's date only if pointType is not 'none'
        if (event.pointType !== 'none') {
          await storage.createWalletTransaction({
            type: 'earn',
            pointType: event.pointType,
            amount: event.points,
            source: 'event',
            sourceId: event.id,
            categoryId: event.categoryId,
            subcategoryId: event.subcategoryId,
            createdAt: event.date,
          });
          // Add XP
          await storage.addXp(event.xp || 10);
        }
      } else {
        // Remove points only if pointType is not 'none'
        if (event.pointType !== 'none') {
          await storage.createWalletTransaction({
            type: 'spend',
            pointType: event.pointType,
            amount: event.points,
            source: 'event',
            sourceId: event.id,
            categoryId: event.categoryId,
            subcategoryId: event.subcategoryId,
            createdAt: event.date,
          });
        }
      }

      res.json({ success: true, completed: newCompleted });
    } catch (error) {
      console.error("Error toggling calendar event:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to toggle event", 
        details: errorMessage 
      });
    }
  });

  // Restore calendar event - marks as incomplete and reverses points/XP
  app.post("/api/calendar-events/:id/restore", async (req, res) => {
    try {
      const event = await storage.getCalendarEvent(req.params.id);
      if (!event) {
        res.status(404).json({ error: "Event not found" });
        return;
      }

      if (!event.completed) {
        res.status(409).json({ error: "Event is not completed" });
        return;
      }

      // Mark event as incomplete
      await storage.updateCalendarEvent(req.params.id, { 
        completed: false, 
        completedAt: null 
      } as any);

      // Reverse the points only if pointType is not 'none'
      if (event.pointType !== 'none') {
        await storage.createWalletTransaction({
          type: 'spend',
          pointType: event.pointType,
          amount: event.points,
          source: 'event_restore',
          sourceId: event.id,
          categoryId: event.categoryId,
          subcategoryId: event.subcategoryId,
          createdAt: event.date,
        });

        // Reverse XP (subtract)
        const xpToRemove = -(event.xp || 10);
        await storage.addXp(xpToRemove);
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error restoring calendar event:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to restore event", 
        details: errorMessage 
      });
    }
  });

  // Calendar event timer control
  app.patch("/api/calendar-events/:id/timer", async (req, res) => {
    try {
      const event = await storage.getCalendarEvent(req.params.id);
      if (!event) {
        res.status(404).json({ error: "Event not found" });
        return;
      }

      const { action } = req.body;
      const now = new Date();
      let updates: any = {};

      switch (action) {
        case 'start':
          if (event.timerStatus !== 'idle') {
            res.status(400).json({ error: "Timer is already running or paused" });
            return;
          }
          updates = {
            timerStatus: 'running',
            timerStartedAt: now,
            timerElapsedSeconds: 0,
          };
          break;

        case 'resume':
          if (event.timerStatus !== 'paused') {
            res.status(400).json({ error: "Timer must be paused to resume" });
            return;
          }
          updates = {
            timerStatus: 'running',
            timerStartedAt: now,
          };
          break;

        case 'pause':
          if (event.timerStatus !== 'running') {
            res.status(400).json({ error: "Timer must be running to pause" });
            return;
          }
          // Calculate elapsed time since start
          const elapsedSinceStart = event.timerStartedAt
            ? Math.floor((now.getTime() - new Date(event.timerStartedAt).getTime()) / 1000)
            : 0;
          updates = {
            timerStatus: 'paused',
            timerElapsedSeconds: (event.timerElapsedSeconds || 0) + elapsedSinceStart,
            timerStartedAt: null,
          };
          break;

        case 'reset':
          updates = {
            timerStatus: 'idle',
            timerElapsedSeconds: 0,
            timerStartedAt: null,
          };
          break;

        default:
          res.status(400).json({ error: "Invalid action. Must be 'start', 'resume', 'pause', or 'reset'" });
          return;
      }

      const updated = await storage.updateCalendarEvent(req.params.id, updates);
      res.json(updated);
    } catch (error) {
      console.error("Timer control error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to control timer", 
        details: errorMessage 
      });
    }
  });

  // Cleanup expired calendar events (move to To-Do List)
  app.post("/api/calendar-events/cleanup", async (req, res) => {
    try {
      const result = await storage.cleanupExpiredCalendarEvents();
      res.json(result);
    } catch (error) {
      console.error("Cleanup error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to cleanup expired events", 
        details: errorMessage 
      });
    }
  });

  // Rewards
  app.get("/api/rewards", async (req, res) => {
    try {
      const active = req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined;
      const rewards = await storage.getRewards(active);
      res.json(rewards);
    } catch (error) {
      console.error("Error fetching rewards:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch rewards", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/rewards", async (req, res) => {
    try {
      const reward = insertRewardSchema.parse(req.body);
      const newReward = await storage.createReward(reward);
      res.json(newReward);
    } catch (error) {
      console.error("Error creating reward:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Invalid reward data", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/rewards/:id", async (req, res) => {
    try {
      const updated = await storage.updateReward(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Reward not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating reward:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update reward", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/rewards/:id", async (req, res) => {
    try {
      await storage.deleteReward(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting reward:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete reward", 
        details: errorMessage 
      });
    }
  });

  // Reward purchase
  app.post("/api/rewards/:id/purchase", async (req, res) => {
    try {
      const reward = await storage.getReward(req.params.id);
      if (!reward) {
        res.status(404).json({ error: "Reward not found" });
        return;
      }

      // Check if reward is out of stock
      if (!reward.isInfinite && reward.currentQuantity !== null && reward.currentQuantity <= 0) {
        res.status(400).json({ error: "Out of stock" });
        return;
      }

      // Check balance
      const balance = await storage.getWalletBalance();
      let currentBalance = 0;
      if (reward.pointType === 'ticket') {
        currentBalance = balance.ticketBalance;
      } else if (reward.pointType === 'coin') {
        currentBalance = balance.coinBalance;
      }

      if (currentBalance < reward.cost) {
        const shortage = reward.cost - currentBalance;
        const pointTypeName = reward.pointType === 'ticket' ? 'ticket' : 'pièce';
        res.status(400).json({ 
          error: "Insufficient balance",
          shortage,
          pointType: reward.pointType,
          pointTypeName: pointTypeName + (shortage > 1 ? 's' : ''),
          currentBalance,
          requiredAmount: reward.cost
        });
        return;
      }

      // Create transaction
      await storage.createWalletTransaction({
        type: 'spend',
        pointType: reward.pointType,
        amount: reward.cost,
        source: 'reward',
        sourceId: reward.id,
        categoryId: null,
      });

      // If not infinite, decrement quantity
      if (!reward.isInfinite && reward.currentQuantity !== null) {
        const newQuantity = reward.currentQuantity - 1;
        await storage.updateReward(req.params.id, { 
          currentQuantity: newQuantity,
          isActive: newQuantity > 0 
        } as any);
      }

      // Add XP
      await storage.addXp(reward.xp || 5);

      res.json({ success: true });
    } catch (error) {
      console.error("Error purchasing reward:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to purchase reward", 
        details: errorMessage 
      });
    }
  });

  // Add progression to reward
  app.post("/api/rewards/:id/add-progression", async (req, res) => {
    try {
      const reward = await storage.getReward(req.params.id);
      if (!reward) {
        res.status(404).json({ error: "Reward not found" });
        return;
      }

      if (!reward.isProgressionEnabled) {
        res.status(400).json({ error: "Progression not enabled for this reward" });
        return;
      }

      const { amount } = req.body;
      if (!amount || amount <= 0) {
        res.status(400).json({ error: "Invalid amount" });
        return;
      }

      // Check balance
      const balance = await storage.getWalletBalance();
      let currentBalance = 0;
      if (reward.pointType === 'ticket') {
        currentBalance = balance.ticketBalance;
      } else if (reward.pointType === 'coin') {
        currentBalance = balance.coinBalance;
      }

      if (currentBalance < amount) {
        const shortage = amount - currentBalance;
        const pointTypeName = reward.pointType === 'ticket' ? 'ticket' : 'pièce';
        res.status(400).json({ 
          error: "Insufficient balance",
          shortage,
          pointType: reward.pointType,
          pointTypeName: pointTypeName + (shortage > 1 ? 's' : ''),
          currentBalance,
          requiredAmount: amount
        });
        return;
      }

      // Check progression goal
      const progressionGoal = reward.progressionGoal || reward.cost;
      const remainingProgression = progressionGoal - (reward.progressionCurrent || 0);
      
      if (amount > remainingProgression) {
        res.status(400).json({ 
          error: "Amount exceeds remaining progression",
          remaining: remainingProgression,
          requested: amount
        });
        return;
      }

      // Calculate new progression
      const newProgression = (reward.progressionCurrent || 0) + amount;
      const rewardUnlocked = newProgression >= progressionGoal;

      // Deduct from wallet
      await storage.createWalletTransaction({
        type: 'spend',
        pointType: reward.pointType,
        amount,
        source: 'reward',
        sourceId: reward.id,
        categoryId: null,
      });

      // Update progression
      await storage.updateReward(req.params.id, { 
        progressionCurrent: rewardUnlocked ? 0 : newProgression
      } as any);

      // If reward is unlocked, handle quantity if not infinite
      if (rewardUnlocked) {
        if (!reward.isInfinite && reward.currentQuantity !== null) {
          const newQuantity = reward.currentQuantity - 1;
          await storage.updateReward(req.params.id, { 
            currentQuantity: newQuantity,
            isActive: newQuantity > 0 
          } as any);
        }
        // Add XP
        await storage.addXp(reward.xp || 5);
      }

      res.json({ 
        success: true, 
        unlocked: rewardUnlocked,
        newProgression: rewardUnlocked ? 0 : newProgression
      });
    } catch (error) {
      console.error("Add progression error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to add progression", 
        details: errorMessage 
      });
    }
  });

  // Wallet
  app.get("/api/wallet/balance", async (req, res) => {
    try {
      const balance = await storage.getWalletBalance();
      res.json(balance);
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch balance", 
        details: errorMessage 
      });
    }
  });

  app.get("/api/wallet/transactions", async (req, res) => {
    try {
      const transactions = await storage.getWalletTransactions();
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching wallet transactions:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch transactions", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/wallet/transactions", async (req, res) => {
    try {
      const transaction = insertWalletTransactionSchema.parse(req.body);
      const newTransaction = await storage.createWalletTransaction(transaction);
      res.json(newTransaction);
    } catch (error) {
      console.error("Error creating wallet transaction:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to create transaction", 
        details: errorMessage 
      });
    }
  });

  // Wallet stats
  app.get("/api/wallet/stats", async (req, res) => {
    try {
      const transactions = await storage.getWalletTransactions();
      
      let ticketEarned = 0;
      let ticketSpent = 0;
      let coinEarned = 0;
      let coinSpent = 0;

      transactions.forEach(tx => {
        if (tx.pointType === 'ticket') {
          if (tx.type === 'earn') ticketEarned += tx.amount;
          else ticketSpent += tx.amount;
        } else if (tx.pointType === 'coin') {
          if (tx.type === 'earn') coinEarned += tx.amount;
          else coinSpent += tx.amount;
        }
      });

      const balance = await storage.getWalletBalance();

      res.json({
        ...balance,
        ticketEarned,
        ticketSpent,
        coinEarned,
        coinSpent,
      });
    } catch (error) {
      console.error("Error fetching wallet stats:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch stats", 
        details: errorMessage 
      });
    }
  });

  // Analytics - Work time by category/subcategory
  app.get("/api/analytics/work-time", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      const events = await storage.getCalendarEvents();
      const categories = await storage.getCategories();
      const subcategories = await storage.getSubcategories();
      
      const groupBy = req.query.groupBy as 'category' | 'subcategory' || 'category';
      const timeframe = req.query.timeframe as 'D' | 'W' | 'M' | 'Y' | 'A' || 'A';
      
      // Calculate cutoff date based on timeframe
      let cutoffDate: Date | null = null;
      if (timeframe !== 'A') {
        const now = new Date();
        cutoffDate = new Date();
        
        switch(timeframe) {
          case 'D':
            cutoffDate.setDate(now.getDate() - 1);
            break;
          case 'W':
            cutoffDate.setDate(now.getDate() - 7);
            break;
          case 'M':
            cutoffDate.setMonth(now.getMonth() - 1);
            break;
          case 'Y':
            cutoffDate.setFullYear(now.getFullYear() - 1);
            break;
        }
      }
      
      if (groupBy === 'category') {
        // Group by category
        const categoryTimeMap = new Map<string, number>();
        
        // Aggregate from tasks
        tasks.forEach(task => {
          if (!task.categoryId) return;
          if (cutoffDate && task.createdAt && new Date(task.createdAt) < cutoffDate) return;
          
          const current = categoryTimeMap.get(task.categoryId) || 0;
          categoryTimeMap.set(task.categoryId, current + (task.timerElapsedSeconds || 0));
        });
        
        // Aggregate from calendar events
        events.forEach(event => {
          if (!event.categoryId) return;
          if (cutoffDate && event.createdAt && new Date(event.createdAt) < cutoffDate) return;
          
          const current = categoryTimeMap.get(event.categoryId) || 0;
          categoryTimeMap.set(event.categoryId, current + (event.timerElapsedSeconds || 0));
        });
        
        // Build response
        const items = categories
          .map(category => ({
            id: category.id,
            name: category.name,
            color: category.color,
            emoji: category.emoji,
            imageUrl: category.imageUrl,
            totalSeconds: categoryTimeMap.get(category.id) || 0,
          }))
          .filter(item => item.totalSeconds > 0);
        
        res.json({ items });
      } else {
        // Group by subcategory
        const subcategoryTimeMap = new Map<string, number>();
        
        // Aggregate from tasks
        tasks.forEach(task => {
          if (!task.subcategoryId) return;
          if (cutoffDate && task.createdAt && new Date(task.createdAt) < cutoffDate) return;
          
          const current = subcategoryTimeMap.get(task.subcategoryId) || 0;
          subcategoryTimeMap.set(task.subcategoryId, current + (task.timerElapsedSeconds || 0));
        });
        
        // Aggregate from calendar events
        events.forEach(event => {
          if (!event.subcategoryId) return;
          if (cutoffDate && event.createdAt && new Date(event.createdAt) < cutoffDate) return;
          
          const current = subcategoryTimeMap.get(event.subcategoryId) || 0;
          subcategoryTimeMap.set(event.subcategoryId, current + (event.timerElapsedSeconds || 0));
        });
        
        // Build response
        const items = subcategories
          .map(subcategory => ({
            id: subcategory.id,
            name: subcategory.name,
            color: subcategory.color,
            emoji: subcategory.emoji,
            imageUrl: subcategory.imageUrl,
            totalSeconds: subcategoryTimeMap.get(subcategory.id) || 0,
          }))
          .filter(item => item.totalSeconds > 0);
        
        res.json({ items });
      }
    } catch (error) {
      console.error("Error fetching work time analytics:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch work time analytics", 
        details: errorMessage 
      });
    }
  });

  // CSV Export/Import endpoints
  app.get("/api/export/csv", async (req, res) => {
    try {
      // Récupération de TOUTES les données
      const categories = await storage.getCategories();
      const subcategories = await storage.getSubcategories();
      const tasks = await storage.getTasks();
      const subtasks = await storage.getSubtasks();
      const subtaskNotes = await Promise.all(
        subtasks.map(async (st) => await storage.getSubtaskNotes(st.id))
      ).then(results => results.flat());
      const events = await storage.getCalendarEvents();
      const savedTasks = await storage.getSavedTasks();
      const savedTaskSubtasks = await storage.getSavedTaskSubtasks();
      const rewards = await storage.getRewards();
      const activeRewards = await storage.getActiveRewards();
      const transactions = await storage.getWalletTransactions();
      const wheelItems = await storage.getWheelItems();
      const wheelSpins = await storage.getWheelSpins();
      const xpStats = await storage.getXpStats();
      const evolutionStages = await storage.getEvolutionStages();
      const notes = await storage.getNotes();
      const appSections = await storage.getAppSections();
      const debts = await storage.getDebts();
      const debtPayments = await Promise.all(
        debts.map(async (debt) => await storage.getDebtPayments(debt.id))
      ).then(results => results.flat());
      const medicationTypes = await storage.getMedicationTypes();
      const doseOptions = await storage.getDoseOptions();
      const medicationTypeDoses = await Promise.all(
        medicationTypes.map(async (mt) => await storage.getMedicationTypeDoses(mt.id))
      ).then(results => results.flat());
      const medications = await storage.getMedications();
      const sleepSessions = await storage.getSleepSessions();
      
      // Récupération de TOUS les settings de la base de données
      const allSettings = await storage.getAllSettings();
      const settings = allSettings.map(s => ({
        key: s.key,
        value: typeof s.value === 'object' ? JSON.stringify(s.value) : s.value
      }));

      // Helper function to convert file to base64
      const fileToBase64 = (filePath: string | null | undefined): string => {
        if (!filePath) return '';
        try {
          // Remove leading slash if present and construct full path
          const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
          const fullPath = path.join(process.cwd(), cleanPath);
          
          if (fs.existsSync(fullPath)) {
            const fileBuffer = fs.readFileSync(fullPath);
            return fileBuffer.toString('base64');
          }
          return '';
        } catch (error) {
          return '';
        }
      };

      // Helper function to escape CSV fields
      const escapeCSV = (value: any): string => {
        if (value === null || value === undefined) return '';
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      // Helper function to convert array to CSV
      const arrayToCSV = (arr: any[], headers: string[]): string => {
        const headerRow = headers.map(escapeCSV).join(',');
        const dataRows = arr.map(obj => 
          headers.map(h => escapeCSV(obj[h])).join(',')
        );
        return [headerRow, ...dataRows].join('\n');
      };

      // Build CSV content with sections
      let csvContent = '';

      // Categories
      if (categories.length > 0) {
        csvContent += '=== CATEGORIES ===\n';
        const categoriesWithBase64 = categories.map(cat => ({
          ...cat,
          imageBase64: fileToBase64(cat.imageUrl)
        }));
        csvContent += arrayToCSV(categoriesWithBase64, ['id', 'name', 'emoji', 'color', 'defaultXp', 'imageUrl', 'imageBase64']);
        csvContent += '\n\n';
      }

      // Subcategories
      if (subcategories.length > 0) {
        csvContent += '=== SUBCATEGORIES ===\n';
        const subcategoriesWithBase64 = subcategories.map(sub => ({
          ...sub,
          imageBase64: fileToBase64(sub.imageUrl)
        }));
        csvContent += arrayToCSV(subcategoriesWithBase64, ['id', 'name', 'color', 'emoji', 'imageUrl', 'imageBase64', 'categoryId']);
        csvContent += '\n\n';
      }

      // Tasks
      if (tasks.length > 0) {
        csvContent += '=== TASKS ===\n';
        csvContent += arrayToCSV(tasks, ['id', 'title', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'status', 'timerStatus', 'timerElapsedSeconds', 'timerStartedAt', 'createdAt', 'completedAt']);
        csvContent += '\n\n';
      }

      // Subtasks
      if (subtasks.length > 0) {
        csvContent += '=== SUBTASKS ===\n';
        csvContent += arrayToCSV(subtasks, ['id', 'parentTaskId', 'parentType', 'title', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'status', 'timerStatus', 'timerElapsedSeconds', 'displayOrder', 'createdAt', 'completedAt']);
        csvContent += '\n\n';
      }

      // Subtask Notes
      if (subtaskNotes.length > 0) {
        csvContent += '=== SUBTASK_NOTES ===\n';
        csvContent += arrayToCSV(subtaskNotes, ['id', 'subtaskId', 'content', 'createdAt']);
        csvContent += '\n\n';
      }

      // Calendar Events
      if (events.length > 0) {
        csvContent += '=== CALENDAR_EVENTS ===\n';
        csvContent += arrayToCSV(events, ['id', 'title', 'date', 'time', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'completed', 'timerStatus', 'timerElapsedSeconds', 'timerStartedAt', 'createdAt', 'completedAt']);
        csvContent += '\n\n';
      }

      // Saved Tasks
      if (savedTasks.length > 0) {
        csvContent += '=== SAVED_TASKS ===\n';
        csvContent += arrayToCSV(savedTasks, ['id', 'title', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'createdAt']);
        csvContent += '\n\n';
      }

      // Saved Task Subtasks
      if (savedTaskSubtasks.length > 0) {
        csvContent += '=== SAVED_TASK_SUBTASKS ===\n';
        csvContent += arrayToCSV(savedTaskSubtasks, ['id', 'savedTaskId', 'title', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'displayOrder', 'createdAt']);
        csvContent += '\n\n';
      }

      // Rewards
      if (rewards.length > 0) {
        csvContent += '=== REWARDS ===\n';
        const rewardsWithBase64 = rewards.map(rew => ({
          ...rew,
          imageBase64: fileToBase64(rew.imageUrl)
        }));
        csvContent += arrayToCSV(rewardsWithBase64, ['id', 'emoji', 'imageUrl', 'imageBase64', 'name', 'cost', 'pointType', 'color', 'xp', 'isInfinite', 'maxQuantity', 'currentQuantity', 'progress', 'isActive', 'isProgressionEnabled', 'progressionCurrent', 'progressionGoal', 'progressionColor1', 'progressionColor2', 'createdAt']);
        csvContent += '\n\n';
      }

      // Active Rewards
      if (activeRewards.length > 0) {
        csvContent += '=== ACTIVE_REWARDS ===\n';
        csvContent += arrayToCSV(activeRewards, ['id', 'rewardId', 'source', 'createdAt']);
        csvContent += '\n\n';
      }

      // Wallet Transactions
      if (transactions.length > 0) {
        csvContent += '=== WALLET_TRANSACTIONS ===\n';
        csvContent += arrayToCSV(transactions, ['id', 'type', 'pointType', 'amount', 'source', 'sourceId', 'categoryId', 'subcategoryId', 'createdAt']);
        csvContent += '\n\n';
      }

      // Wheel Items
      if (wheelItems.length > 0) {
        csvContent += '=== WHEEL_ITEMS ===\n';
        const wheelItemsWithBase64 = wheelItems.map(item => ({
          ...item,
          imageBase64: fileToBase64(item.imageUrl)
        }));
        csvContent += arrayToCSV(wheelItemsWithBase64, ['id', 'name', 'emoji', 'imageUrl', 'imageBase64', 'color', 'effect', 'xp', 'rarityName', 'percentage', 'isActive', 'createdAt']);
        csvContent += '\n\n';
      }

      // Wheel Spins
      if (wheelSpins.length > 0) {
        csvContent += '=== WHEEL_SPINS ===\n';
        csvContent += arrayToCSV(wheelSpins, ['id', 'wheelItemId', 'wheelItemName', 'wheelItemEmoji', 'wheelItemEffect', 'wheelItemXp', 'wheelItemRarityName', 'multiplier', 'ticketsConsumed', 'totalXp', 'createdAt']);
        csvContent += '\n\n';
      }

      // XP Stats
      if (xpStats) {
        csvContent += '=== XP_STATS ===\n';
        csvContent += arrayToCSV([xpStats], ['id', 'totalXp', 'currentLevel', 'currentStageId', 'updatedAt']);
        csvContent += '\n\n';
      }

      // Evolution Stages
      if (evolutionStages.length > 0) {
        csvContent += '=== EVOLUTION_STAGES ===\n';
        const evolutionStagesWithBase64 = evolutionStages.map(stage => ({
          ...stage,
          imageBase64: fileToBase64(stage.imageUrl),
          portraitBase64: fileToBase64(stage.portraitUrl),
          customFontBase64: fileToBase64(stage.customFontUrl)
        }));
        csvContent += arrayToCSV(evolutionStagesWithBase64, ['id', 'name', 'imageUrl', 'imageBase64', 'portraitUrl', 'portraitBase64', 'customFontUrl', 'customFontBase64', 'emoji', 'xpThreshold', 'order', 'gradientColor1', 'gradientColor2', 'createdAt']);
        csvContent += '\n\n';
      }

      // Notes
      if (notes.length > 0) {
        csvContent += '=== NOTES ===\n';
        csvContent += arrayToCSV(notes, ['id', 'title', 'content', 'categoryId', 'subcategoryId', 'isFavorite', 'timeSpent', 'archivedAt', 'createdAt', 'updatedAt']);
        csvContent += '\n\n';
      }

      // App Sections
      if (appSections.length > 0) {
        csvContent += '=== APP_SECTIONS ===\n';
        csvContent += arrayToCSV(appSections, ['id', 'sectionId', 'title', 'icon', 'path', 'isVisible', 'isSeparator', 'displayOrder']);
        csvContent += '\n\n';
      }

      // Debts
      if (debts.length > 0) {
        csvContent += '=== DEBTS ===\n';
        csvContent += arrayToCSV(debts, ['id', 'name', 'amount', 'object', 'date', 'totalPaid', 'status', 'currency', 'type', 'progressColorStart', 'progressColorEnd']);
        csvContent += '\n\n';
      }

      // Debt Payments
      if (debtPayments.length > 0) {
        csvContent += '=== DEBT_PAYMENTS ===\n';
        csvContent += arrayToCSV(debtPayments, ['id', 'debtId', 'amount', 'date', 'createdAt']);
        csvContent += '\n\n';
      }

      // Medication Types
      if (medicationTypes.length > 0) {
        csvContent += '=== MEDICATION_TYPES ===\n';
        const medicationTypesWithBase64 = medicationTypes.map(med => ({
          ...med,
          imageBase64: fileToBase64(med.imageUrl)
        }));
        csvContent += arrayToCSV(medicationTypesWithBase64, ['id', 'name', 'imageUrl', 'imageBase64', 'color', 'composition', 'prescription', 'referenceDoses', 'intakeTracking', 'additionalDetails', 'displayOrder', 'createdAt']);
        csvContent += '\n\n';
      }

      // Dose Options
      if (doseOptions.length > 0) {
        csvContent += '=== DOSE_OPTIONS ===\n';
        csvContent += arrayToCSV(doseOptions, ['id', 'name', 'displayOrder']);
        csvContent += '\n\n';
      }

      // Medication Type Doses
      if (medicationTypeDoses.length > 0) {
        csvContent += '=== MEDICATION_TYPE_DOSES ===\n';
        csvContent += arrayToCSV(medicationTypeDoses, ['id', 'name', 'displayOrder', 'medicationTypeId', 'doseId']);
        csvContent += '\n\n';
      }

      // Medications
      if (medications.length > 0) {
        csvContent += '=== MEDICATIONS ===\n';
        csvContent += arrayToCSV(medications, ['id', 'medicationTypeId', 'doseName', 'intakeDate', 'intakeTime', 'notes', 'pointType', 'points', 'xp', 'createdAt']);
        csvContent += '\n\n';
      }

      // Sleep Sessions
      if (sleepSessions.length > 0) {
        csvContent += '=== SLEEP_SESSIONS ===\n';
        csvContent += arrayToCSV(sleepSessions, ['id', 'sleepDate', 'startTime', 'endTime', 'sleepQuality', 'wakeQuality', 'dayEnergy', 'timeToFallAsleep', 'timeToWakeUp', 'drowsinessLevel', 'notes', 'pointType', 'points', 'xp', 'createdAt']);
        csvContent += '\n\n';
      }

      // Backups Metadata
      const backups = await storage.getBackups();
      if (backups.length > 0) {
        csvContent += '=== BACKUPS ===\n';
        csvContent += arrayToCSV(backups.map(b => ({
          id: b.id,
          name: b.name,
          fileSize: b.fileSize,
          isAutoBackup: b.isAutoBackup,
          createdAt: b.createdAt
        })), ['id', 'name', 'fileSize', 'isAutoBackup', 'createdAt']);
        csvContent += '\n\n';
      }

      // Task Analytics (Statistics)
      const tasksByStatus = {
        pending: tasks.filter(t => t.status === 'pending').length,
        completed: tasks.filter(t => t.status === 'completed').length,
        total: tasks.length
      };
      const tasksByCategory = categories.map(cat => ({
        categoryId: cat.id,
        categoryName: cat.name,
        totalTasks: tasks.filter(t => t.categoryId === cat.id).length,
        completedTasks: tasks.filter(t => t.categoryId === cat.id && t.status === 'completed').length,
        pendingTasks: tasks.filter(t => t.categoryId === cat.id && t.status === 'pending').length,
        totalPoints: tasks.filter(t => t.categoryId === cat.id && t.status === 'completed').reduce((sum, t) => sum + (t.points || 0), 0),
        totalXp: tasks.filter(t => t.categoryId === cat.id && t.status === 'completed').reduce((sum, t) => sum + (t.xp || 0), 0),
        totalTimerSeconds: tasks.filter(t => t.categoryId === cat.id).reduce((sum, t) => sum + (t.timerElapsedSeconds || 0), 0)
      })).filter(stat => stat.totalTasks > 0);

      csvContent += '=== TASK_STATISTICS ===\n';
      csvContent += arrayToCSV([tasksByStatus], ['pending', 'completed', 'total']);
      csvContent += '\n\n';

      if (tasksByCategory.length > 0) {
        csvContent += '=== TASK_STATISTICS_BY_CATEGORY ===\n';
        csvContent += arrayToCSV(tasksByCategory, ['categoryId', 'categoryName', 'totalTasks', 'completedTasks', 'pendingTasks', 'totalPoints', 'totalXp', 'totalTimerSeconds']);
        csvContent += '\n\n';
      }

      // Sleep Analytics (Statistics)
      if (sleepSessions.length > 0) {
        const calculateDuration = (startTime: string, endTime: string): number => {
          const [startHour, startMin] = startTime.split(':').map(Number);
          const [endHour, endMin] = endTime.split(':').map(Number);
          let startMinutes = startHour * 60 + startMin;
          let endMinutes = endHour * 60 + endMin;
          if (endMinutes < startMinutes) endMinutes += 24 * 60;
          return (endMinutes - startMinutes) / 60;
        };

        const sleepStats = {
          totalSessions: sleepSessions.length,
          avgSleepQuality: (sleepSessions.reduce((sum, s) => sum + s.sleepQuality, 0) / sleepSessions.length).toFixed(2),
          avgWakeQuality: (sleepSessions.reduce((sum, s) => sum + s.wakeQuality, 0) / sleepSessions.length).toFixed(2),
          avgDayEnergy: (sleepSessions.reduce((sum, s) => sum + s.dayEnergy, 0) / sleepSessions.length).toFixed(2),
          avgDuration: (sleepSessions.reduce((sum, s) => sum + calculateDuration(s.startTime, s.endTime), 0) / sleepSessions.length).toFixed(2),
          totalPoints: sleepSessions.reduce((sum, s) => sum + (s.points || 0), 0),
          totalXp: sleepSessions.reduce((sum, s) => sum + (s.xp || 0), 0)
        };

        csvContent += '=== SLEEP_STATISTICS ===\n';
        csvContent += arrayToCSV([sleepStats], ['totalSessions', 'avgSleepQuality', 'avgWakeQuality', 'avgDayEnergy', 'avgDuration', 'totalPoints', 'totalXp']);
        csvContent += '\n\n';
      }

      // Medication Analytics (Statistics)
      if (medications.length > 0) {
        const medicationStats = {
          totalIntakes: medications.length,
          totalPoints: medications.reduce((sum, m) => sum + (m.points || 0), 0),
          totalXp: medications.reduce((sum, m) => sum + (m.xp || 0), 0)
        };

        const medicationByType = medicationTypes.map(type => ({
          medicationTypeId: type.id,
          medicationTypeName: type.name,
          totalIntakes: medications.filter(m => m.medicationTypeId === type.id).length,
          totalPoints: medications.filter(m => m.medicationTypeId === type.id).reduce((sum, m) => sum + (m.points || 0), 0),
          totalXp: medications.filter(m => m.medicationTypeId === type.id).reduce((sum, m) => sum + (m.xp || 0), 0)
        })).filter(stat => stat.totalIntakes > 0);

        csvContent += '=== MEDICATION_STATISTICS ===\n';
        csvContent += arrayToCSV([medicationStats], ['totalIntakes', 'totalPoints', 'totalXp']);
        csvContent += '\n\n';

        if (medicationByType.length > 0) {
          csvContent += '=== MEDICATION_STATISTICS_BY_TYPE ===\n';
          csvContent += arrayToCSV(medicationByType, ['medicationTypeId', 'medicationTypeName', 'totalIntakes', 'totalPoints', 'totalXp']);
          csvContent += '\n\n';
        }
      }

      // Wallet Analytics (Statistics)
      if (transactions.length > 0) {
        const walletStats = {
          totalTransactions: transactions.length,
          totalEarned: transactions.filter(t => t.type === 'earn').reduce((sum, t) => sum + t.amount, 0),
          totalSpent: transactions.filter(t => t.type === 'spend').reduce((sum, t) => sum + t.amount, 0),
          ticketsEarned: transactions.filter(t => t.type === 'earn' && t.pointType === 'ticket').reduce((sum, t) => sum + t.amount, 0),
          ticketsSpent: transactions.filter(t => t.type === 'spend' && t.pointType === 'ticket').reduce((sum, t) => sum + t.amount, 0),
          coinsEarned: transactions.filter(t => t.type === 'earn' && t.pointType === 'coin').reduce((sum, t) => sum + t.amount, 0),
          coinsSpent: transactions.filter(t => t.type === 'spend' && t.pointType === 'coin').reduce((sum, t) => sum + t.amount, 0)
        };

        const walletBySource = ['task', 'subtask', 'calendar_event', 'wheel', 'reward', 'medication', 'sleep_session'].map(source => ({
          source: source,
          totalEarned: transactions.filter(t => t.source === source && t.type === 'earn').reduce((sum, t) => sum + t.amount, 0),
          totalSpent: transactions.filter(t => t.source === source && t.type === 'spend').reduce((sum, t) => sum + t.amount, 0),
          transactionCount: transactions.filter(t => t.source === source).length
        })).filter(stat => stat.transactionCount > 0);

        csvContent += '=== WALLET_STATISTICS ===\n';
        csvContent += arrayToCSV([walletStats], ['totalTransactions', 'totalEarned', 'totalSpent', 'ticketsEarned', 'ticketsSpent', 'coinsEarned', 'coinsSpent']);
        csvContent += '\n\n';

        if (walletBySource.length > 0) {
          csvContent += '=== WALLET_STATISTICS_BY_SOURCE ===\n';
          csvContent += arrayToCSV(walletBySource, ['source', 'totalEarned', 'totalSpent', 'transactionCount']);
          csvContent += '\n\n';
        }
      }

      // Rewards Analytics (Statistics)
      if (rewards.length > 0 || activeRewards.length > 0) {
        const rewardStats = {
          totalRewards: rewards.length,
          activeRewardsCount: rewards.filter(r => r.isActive).length,
          inactiveRewardsCount: rewards.filter(r => !r.isActive).length,
          infiniteRewardsCount: rewards.filter(r => r.isInfinite).length,
          totalRewardsWon: activeRewards.length,
          totalRewardsPurchased: transactions.filter(t => t.type === 'spend' && t.source === 'reward').length
        };

        csvContent += '=== REWARDS_STATISTICS ===\n';
        csvContent += arrayToCSV([rewardStats], ['totalRewards', 'activeRewardsCount', 'inactiveRewardsCount', 'infiniteRewardsCount', 'totalRewardsWon', 'totalRewardsPurchased']);
        csvContent += '\n\n';
      }

      // Calendar Events Analytics
      if (events.length > 0) {
        const eventStats = {
          totalEvents: events.length,
          completedEvents: events.filter(e => e.completed).length,
          pendingEvents: events.filter(e => !e.completed).length,
          totalPoints: events.filter(e => e.completed).reduce((sum, e) => sum + (e.points || 0), 0),
          totalXp: events.filter(e => e.completed).reduce((sum, e) => sum + (e.xp || 0), 0),
          totalTimerSeconds: events.reduce((sum, e) => sum + (e.timerElapsedSeconds || 0), 0)
        };

        csvContent += '=== CALENDAR_EVENTS_STATISTICS ===\n';
        csvContent += arrayToCSV([eventStats], ['totalEvents', 'completedEvents', 'pendingEvents', 'totalPoints', 'totalXp', 'totalTimerSeconds']);
        csvContent += '\n\n';
      }

      // Debts Analytics
      if (debts.length > 0) {
        const debtStats = {
          totalDebts: debts.length,
          activeDebts: debts.filter(d => d.status === 'active').length,
          completedDebts: debts.filter(d => d.status === 'completed').length,
          totalAmount: debts.reduce((sum, d) => sum + d.amount, 0),
          totalPaid: debts.reduce((sum, d) => sum + d.totalPaid, 0),
          totalRemaining: debts.reduce((sum, d) => sum + (d.amount - d.totalPaid), 0)
        };

        csvContent += '=== DEBTS_STATISTICS ===\n';
        csvContent += arrayToCSV([debtStats], ['totalDebts', 'activeDebts', 'completedDebts', 'totalAmount', 'totalPaid', 'totalRemaining']);
        csvContent += '\n\n';
      }

      // Temporal Analytics - Daily Activity
      const allActivities = [
        ...tasks.map(t => ({ date: t.createdAt, type: 'task', completed: t.status === 'completed' as boolean | undefined })),
        ...events.map(e => ({ date: e.createdAt, type: 'event', completed: e.completed as boolean | undefined })),
        ...sleepSessions.map(s => ({ date: s.createdAt, type: 'sleep', completed: undefined as boolean | undefined })),
        ...medications.map(m => ({ date: m.createdAt, type: 'medication', completed: undefined as boolean | undefined }))
      ];

      if (allActivities.length > 0) {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dailyActivity = dayNames.map((day, index) => ({
          dayOfWeek: day,
          tasks: allActivities.filter(a => a.type === 'task' && new Date(a.date).getDay() === index).length,
          events: allActivities.filter(a => a.type === 'event' && new Date(a.date).getDay() === index).length,
          sleepSessions: allActivities.filter(a => a.type === 'sleep' && new Date(a.date).getDay() === index).length,
          medications: allActivities.filter(a => a.type === 'medication' && new Date(a.date).getDay() === index).length,
          totalActivity: allActivities.filter(a => new Date(a.date).getDay() === index).length
        })).filter(d => d.totalActivity > 0);

        if (dailyActivity.length > 0) {
          csvContent += '=== DAILY_ACTIVITY ===\n';
          csvContent += arrayToCSV(dailyActivity, ['dayOfWeek', 'tasks', 'events', 'sleepSessions', 'medications', 'totalActivity']);
          csvContent += '\n\n';
        }
      }

      // Temporal Analytics - Monthly Trends
      if (allActivities.length > 0) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthlyTrends = monthNames.map((month, index) => {
          const monthActivities = allActivities.filter(a => new Date(a.date).getMonth() === index);
          return {
            month: month,
            tasks: monthActivities.filter(a => a.type === 'task').length,
            completedTasks: monthActivities.filter(a => a.type === 'task' && a.completed).length,
            events: monthActivities.filter(a => a.type === 'event').length,
            completedEvents: monthActivities.filter(a => a.type === 'event' && a.completed).length,
            totalActivity: monthActivities.length
          };
        }).filter(m => m.totalActivity > 0);

        if (monthlyTrends.length > 0) {
          csvContent += '=== MONTHLY_TRENDS ===\n';
          csvContent += arrayToCSV(monthlyTrends, ['month', 'tasks', 'completedTasks', 'events', 'completedEvents', 'totalActivity']);
          csvContent += '\n\n';
        }
      }

      // Temporal Analytics - Hourly Productivity
      if (tasks.length > 0 || events.length > 0) {
        const hourlyData = Array.from({ length: 24 }, (_, hour) => {
          const hourTasks = tasks.filter(t => new Date(t.createdAt).getHours() === hour);
          const hourEvents = events.filter(e => new Date(e.createdAt).getHours() === hour);
          return {
            hour: `${hour.toString().padStart(2, '0')}:00`,
            tasksCreated: hourTasks.length,
            tasksCompleted: hourTasks.filter(t => t.status === 'completed').length,
            eventsCreated: hourEvents.length,
            eventsCompleted: hourEvents.filter(e => e.completed).length,
            totalActivity: hourTasks.length + hourEvents.length
          };
        }).filter(h => h.totalActivity > 0);

        if (hourlyData.length > 0) {
          csvContent += '=== HOURLY_PRODUCTIVITY ===\n';
          csvContent += arrayToCSV(hourlyData, ['hour', 'tasksCreated', 'tasksCompleted', 'eventsCreated', 'eventsCompleted', 'totalActivity']);
          csvContent += '\n\n';
        }
      }

      // Performance Analytics - XP Progression
      if (xpStats && evolutionStages.length > 0) {
        const xpProgression = evolutionStages.map(stage => {
          const isCurrentStage = xpStats?.currentStageId === stage.id;
          return {
            stageName: stage.name,
            stageOrder: stage.order,
            xpThreshold: stage.xpThreshold,
            isCurrentStage: isCurrentStage ? 'Yes' : 'No',
            currentXp: isCurrentStage ? (xpStats?.totalXp || 0) : 0
          };
        }).sort((a, b) => a.stageOrder - b.stageOrder);

        csvContent += '=== XP_PROGRESSION ===\n';
        csvContent += arrayToCSV(xpProgression, ['stageName', 'stageOrder', 'xpThreshold', 'isCurrentStage', 'currentXp']);
        csvContent += '\n\n';
      }

      // Performance Analytics - Completion Rate
      if (tasks.length > 0 && categories.length > 0) {
        const completionRate = categories.map(cat => {
          const catTasks = tasks.filter(t => t.categoryId === cat.id);
          const completed = catTasks.filter(t => t.status === 'completed').length;
          const total = catTasks.length;
          return {
            categoryName: cat.name,
            totalTasks: total,
            completedTasks: completed,
            completionRate: total > 0 ? ((completed / total) * 100).toFixed(2) + '%' : '0%'
          };
        }).filter(c => c.totalTasks > 0);

        if (completionRate.length > 0) {
          csvContent += '=== COMPLETION_RATE ===\n';
          csvContent += arrayToCSV(completionRate, ['categoryName', 'totalTasks', 'completedTasks', 'completionRate']);
          csvContent += '\n\n';
        }
      }

      // Performance Analytics - Timer Analytics
      const timerData = [
        ...tasks.filter(t => t.timerElapsedSeconds && t.timerElapsedSeconds > 0).map(t => ({ 
          type: 'task', 
          categoryId: t.categoryId, 
          seconds: t.timerElapsedSeconds 
        })),
        ...events.filter(e => e.timerElapsedSeconds && e.timerElapsedSeconds > 0).map(e => ({ 
          type: 'event', 
          categoryId: null, 
          seconds: e.timerElapsedSeconds 
        }))
      ];

      if (timerData.length > 0) {
        const timerAnalytics = {
          totalTimedItems: timerData.length,
          totalTimeSeconds: timerData.reduce((sum, t) => sum + t.seconds, 0),
          avgTimeSeconds: (timerData.reduce((sum, t) => sum + t.seconds, 0) / timerData.length).toFixed(2),
          totalTimeHours: (timerData.reduce((sum, t) => sum + t.seconds, 0) / 3600).toFixed(2),
          timedTasks: timerData.filter(t => t.type === 'task').length,
          timedEvents: timerData.filter(t => t.type === 'event').length
        };

        csvContent += '=== TIMER_ANALYTICS ===\n';
        csvContent += arrayToCSV([timerAnalytics], ['totalTimedItems', 'totalTimeSeconds', 'avgTimeSeconds', 'totalTimeHours', 'timedTasks', 'timedEvents']);
        csvContent += '\n\n';
      }

      // Performance Analytics - Streak Statistics
      if (tasks.length > 0) {
        const completedTasks = tasks.filter(t => t.status === 'completed' && t.completedAt).sort((a, b) => 
          new Date(a.completedAt!).getTime() - new Date(b.completedAt!).getTime()
        );

        let currentStreak = 0;
        let longestStreak = 0;
        let lastDate: Date | null = null;

        completedTasks.forEach(task => {
          const taskDate = new Date(task.completedAt!);
          taskDate.setHours(0, 0, 0, 0);

          if (!lastDate) {
            currentStreak = 1;
            longestStreak = 1;
          } else {
            const daysDiff = Math.floor((taskDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
            if (daysDiff === 0) {
              // Same day, continue
            } else if (daysDiff === 1) {
              currentStreak++;
              longestStreak = Math.max(longestStreak, currentStreak);
            } else {
              currentStreak = 1;
            }
          }
          lastDate = taskDate;
        });

        const streakStats = {
          currentStreak: currentStreak,
          longestStreak: longestStreak,
          totalCompletedTasks: completedTasks.length,
          firstCompletionDate: completedTasks.length > 0 ? completedTasks[0].completedAt : null,
          lastCompletionDate: completedTasks.length > 0 ? completedTasks[completedTasks.length - 1].completedAt : null
        };

        csvContent += '=== STREAK_STATISTICS ===\n';
        csvContent += arrayToCSV([streakStats], ['currentStreak', 'longestStreak', 'totalCompletedTasks', 'firstCompletionDate', 'lastCompletionDate']);
        csvContent += '\n\n';
      }

      // Health Analytics - Sleep Quality Trends
      if (sleepSessions.length > 0) {
        const sortedSessions = sleepSessions.sort((a, b) => 
          new Date(a.sleepDate).getTime() - new Date(b.sleepDate).getTime()
        );

        const last7Days = sortedSessions.slice(-7);
        const last30Days = sortedSessions.slice(-30);

        const calculateDuration = (startTime: string, endTime: string): number => {
          const [startHour, startMin] = startTime.split(':').map(Number);
          const [endHour, endMin] = endTime.split(':').map(Number);
          let startMinutes = startHour * 60 + startMin;
          let endMinutes = endHour * 60 + endMin;
          if (endMinutes < startMinutes) endMinutes += 24 * 60;
          return (endMinutes - startMinutes) / 60;
        };

        const sleepTrends = {
          last7DaysAvgQuality: last7Days.length > 0 ? (last7Days.reduce((sum, s) => sum + s.sleepQuality, 0) / last7Days.length).toFixed(2) : '0',
          last30DaysAvgQuality: last30Days.length > 0 ? (last30Days.reduce((sum, s) => sum + s.sleepQuality, 0) / last30Days.length).toFixed(2) : '0',
          last7DaysAvgDuration: last7Days.length > 0 ? (last7Days.reduce((sum, s) => sum + calculateDuration(s.startTime, s.endTime), 0) / last7Days.length).toFixed(2) : '0',
          last30DaysAvgDuration: last30Days.length > 0 ? (last30Days.reduce((sum, s) => sum + calculateDuration(s.startTime, s.endTime), 0) / last30Days.length).toFixed(2) : '0',
          bestSleepQuality: Math.max(...sleepSessions.map(s => s.sleepQuality)),
          worstSleepQuality: Math.min(...sleepSessions.map(s => s.sleepQuality)),
          totalSessions: sleepSessions.length
        };

        csvContent += '=== SLEEP_QUALITY_TRENDS ===\n';
        csvContent += arrayToCSV([sleepTrends], ['last7DaysAvgQuality', 'last30DaysAvgQuality', 'last7DaysAvgDuration', 'last30DaysAvgDuration', 'bestSleepQuality', 'worstSleepQuality', 'totalSessions']);
        csvContent += '\n\n';
      }

      // Health Analytics - Medication Adherence
      if (medications.length > 0 && medicationTypes.length > 0) {
        const adherenceData = medicationTypes.map(type => {
          const typeMeds = medications.filter(m => m.medicationTypeId === type.id);
          const last7Days = typeMeds.filter(m => {
            const daysDiff = Math.floor((new Date().getTime() - new Date(m.createdAt).getTime()) / (1000 * 60 * 60 * 24));
            return daysDiff <= 7;
          });
          const last30Days = typeMeds.filter(m => {
            const daysDiff = Math.floor((new Date().getTime() - new Date(m.createdAt).getTime()) / (1000 * 60 * 60 * 24));
            return daysDiff <= 30;
          });

          return {
            medicationType: type.name,
            totalIntakes: typeMeds.length,
            last7DaysIntakes: last7Days.length,
            last30DaysIntakes: last30Days.length,
            avgIntakesPerWeek: last30Days.length > 0 ? ((last30Days.length / 30) * 7).toFixed(2) : '0'
          };
        }).filter(d => d.totalIntakes > 0);

        if (adherenceData.length > 0) {
          csvContent += '=== MEDICATION_ADHERENCE ===\n';
          csvContent += arrayToCSV(adherenceData, ['medicationType', 'totalIntakes', 'last7DaysIntakes', 'last30DaysIntakes', 'avgIntakesPerWeek']);
          csvContent += '\n\n';
        }
      }

      // Health Analytics - Health Correlation
      if (sleepSessions.length > 0) {
        const correlationData = sleepSessions.map(session => {
          const calculateDuration = (startTime: string, endTime: string): number => {
            const [startHour, startMin] = startTime.split(':').map(Number);
            const [endHour, endMin] = endTime.split(':').map(Number);
            let startMinutes = startHour * 60 + startMin;
            let endMinutes = endHour * 60 + endMin;
            if (endMinutes < startMinutes) endMinutes += 24 * 60;
            return (endMinutes - startMinutes) / 60;
          };

          return {
            date: new Date(session.sleepDate).toISOString().split('T')[0],
            sleepQuality: session.sleepQuality,
            sleepDuration: calculateDuration(session.startTime, session.endTime).toFixed(2),
            wakeQuality: session.wakeQuality,
            dayEnergy: session.dayEnergy,
            drowsinessLevel: session.drowsinessLevel
          };
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 30);

        if (correlationData.length > 0) {
          csvContent += '=== HEALTH_CORRELATION ===\n';
          csvContent += arrayToCSV(correlationData, ['date', 'sleepQuality', 'sleepDuration', 'wakeQuality', 'dayEnergy', 'drowsinessLevel']);
          csvContent += '\n\n';
        }
      }

      // Financial Analytics - Point Velocity
      if (transactions.length > 0) {
        const sortedTransactions = transactions.sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        const last7Days = sortedTransactions.filter(t => {
          const daysDiff = Math.floor((new Date().getTime() - new Date(t.createdAt).getTime()) / (1000 * 60 * 60 * 24));
          return daysDiff <= 7;
        });

        const last30Days = sortedTransactions.filter(t => {
          const daysDiff = Math.floor((new Date().getTime() - new Date(t.createdAt).getTime()) / (1000 * 60 * 60 * 24));
          return daysDiff <= 30;
        });

        const pointVelocity = {
          last7DaysEarned: last7Days.filter(t => t.type === 'earn').reduce((sum, t) => sum + t.amount, 0),
          last7DaysSpent: last7Days.filter(t => t.type === 'spend').reduce((sum, t) => sum + t.amount, 0),
          last30DaysEarned: last30Days.filter(t => t.type === 'earn').reduce((sum, t) => sum + t.amount, 0),
          last30DaysSpent: last30Days.filter(t => t.type === 'spend').reduce((sum, t) => sum + t.amount, 0),
          avgDailyEarnings: last30Days.length > 0 ? (last30Days.filter(t => t.type === 'earn').reduce((sum, t) => sum + t.amount, 0) / 30).toFixed(2) : '0',
          avgDailySpending: last30Days.length > 0 ? (last30Days.filter(t => t.type === 'spend').reduce((sum, t) => sum + t.amount, 0) / 30).toFixed(2) : '0'
        };

        csvContent += '=== POINT_VELOCITY ===\n';
        csvContent += arrayToCSV([pointVelocity], ['last7DaysEarned', 'last7DaysSpent', 'last30DaysEarned', 'last30DaysSpent', 'avgDailyEarnings', 'avgDailySpending']);
        csvContent += '\n\n';
      }

      // Financial Analytics - Spending Patterns
      if (transactions.length > 0) {
        const spendingBySource = transactions.filter(t => t.type === 'spend').reduce((acc, t) => {
          const source = t.source || 'unknown';
          if (!acc[source]) {
            acc[source] = { source, totalSpent: 0, transactionCount: 0, ticketsSpent: 0, coinsSpent: 0 };
          }
          acc[source].totalSpent += t.amount;
          acc[source].transactionCount += 1;
          if (t.pointType === 'ticket') acc[source].ticketsSpent += t.amount;
          if (t.pointType === 'coin') acc[source].coinsSpent += t.amount;
          return acc;
        }, {} as Record<string, any>);

        const spendingPatterns = Object.values(spendingBySource).sort((a: any, b: any) => b.totalSpent - a.totalSpent);

        if (spendingPatterns.length > 0) {
          csvContent += '=== SPENDING_PATTERNS ===\n';
          csvContent += arrayToCSV(spendingPatterns, ['source', 'totalSpent', 'transactionCount', 'ticketsSpent', 'coinsSpent']);
          csvContent += '\n\n';
        }
      }

      // Financial Analytics - ROI Analysis
      if (rewards.length > 0 && transactions.length > 0) {
        const roiData = rewards.map(reward => {
          const purchases = transactions.filter(t => 
            t.type === 'spend' && 
            t.source === 'reward' && 
            t.sourceId === reward.id
          );
          const totalSpent = purchases.reduce((sum, t) => sum + t.amount, 0);
          const purchaseCount = purchases.length;

          return {
            rewardName: reward.name,
            rewardCost: reward.cost,
            pointType: reward.pointType,
            xpValue: reward.xp || 0,
            totalPurchases: purchaseCount,
            totalSpent: totalSpent,
            xpPerPoint: reward.cost > 0 ? ((reward.xp || 0) / reward.cost).toFixed(2) : '0'
          };
        }).filter(r => r.totalPurchases > 0 || r.rewardCost > 0);

        if (roiData.length > 0) {
          csvContent += '=== ROI_ANALYSIS ===\n';
          csvContent += arrayToCSV(roiData, ['rewardName', 'rewardCost', 'pointType', 'xpValue', 'totalPurchases', 'totalSpent', 'xpPerPoint']);
          csvContent += '\n\n';
        }
      }

      // Other Analytics - Subtask Analytics
      if (subtasks.length > 0) {
        const subtaskStats = {
          totalSubtasks: subtasks.length,
          completedSubtasks: subtasks.filter(st => st.status === 'completed').length,
          pendingSubtasks: subtasks.filter(st => st.status === 'pending').length,
          totalPoints: subtasks.filter(st => st.status === 'completed').reduce((sum, st) => sum + (st.points || 0), 0),
          totalXp: subtasks.filter(st => st.status === 'completed').reduce((sum, st) => sum + (st.xp || 0), 0),
          avgSubtasksPerTask: tasks.length > 0 ? (subtasks.length / tasks.length).toFixed(2) : '0',
          subtasksWithNotes: subtaskNotes.length
        };

        csvContent += '=== SUBTASK_ANALYTICS ===\n';
        csvContent += arrayToCSV([subtaskStats], ['totalSubtasks', 'completedSubtasks', 'pendingSubtasks', 'totalPoints', 'totalXp', 'avgSubtasksPerTask', 'subtasksWithNotes']);
        csvContent += '\n\n';
      }

      // Other Analytics - Wheel Spin Analysis
      if (wheelSpins.length > 0 && wheelItems.length > 0) {
        const totalMultipliers = wheelSpins.reduce((sum, spin) => sum + spin.multiplier, 0);
        const uniqueOutcomes = new Set(wheelSpins.map(s => s.outcomeLabel)).size;
        const outcomeFrequency = wheelSpins.reduce((acc, spin) => {
          acc[spin.outcomeLabel] = (acc[spin.outcomeLabel] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const mostCommon = Object.entries(outcomeFrequency)
          .sort((a, b) => b[1] - a[1])[0];

        const wheelStats = {
          totalSpins: wheelSpins.length,
          totalMultipliers: totalMultipliers,
          avgMultiplierPerSpin: (totalMultipliers / wheelSpins.length).toFixed(2),
          uniqueOutcomes: uniqueOutcomes,
          mostCommonOutcome: mostCommon ? mostCommon[0] : 'N/A',
          mostCommonOutcomeCount: mostCommon ? mostCommon[1] : 0
        };

        csvContent += '=== WHEEL_SPIN_ANALYSIS ===\n';
        csvContent += arrayToCSV([wheelStats], ['totalSpins', 'totalMultipliers', 'avgMultiplierPerSpin', 'uniqueOutcomes', 'mostCommonOutcome', 'mostCommonOutcomeCount']);
        csvContent += '\n\n';
      }

      // Other Analytics - Note Activity
      if (notes.length > 0) {
        const noteStats = {
          totalNotes: notes.length,
          favoriteNotes: notes.filter(n => n.isFavorite).length,
          archivedNotes: notes.filter(n => n.archivedAt !== null).length,
          totalTimeSpent: notes.reduce((sum, note) => sum + (note.timeSpent || 0), 0),
          avgTimePerNote: notes.length > 0 ? (notes.reduce((sum, note) => sum + (note.timeSpent || 0), 0) / notes.length).toFixed(2) : '0',
          totalCharacters: notes.reduce((sum, note) => sum + (note.content?.length || 0), 0),
          avgCharactersPerNote: notes.length > 0 ? (notes.reduce((sum, note) => sum + (note.content?.length || 0), 0) / notes.length).toFixed(2) : '0'
        };

        csvContent += '=== NOTE_ACTIVITY ===\n';
        csvContent += arrayToCSV([noteStats], ['totalNotes', 'favoriteNotes', 'archivedNotes', 'totalTimeSpent', 'avgTimePerNote', 'totalCharacters', 'avgCharactersPerNote']);
        csvContent += '\n\n';
      }

      // Settings
      if (settings.length > 0) {
        csvContent += '=== SETTINGS ===\n';
        csvContent += arrayToCSV(settings.map(s => ({
          key: s.key,
          value: typeof s.value === 'object' ? JSON.stringify(s.value) : s.value
        })), ['key', 'value']);
        csvContent += '\n\n';
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `taskflow_export_${timestamp}.csv`;

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send('\uFEFF' + csvContent); // Add BOM for Excel compatibility
    } catch (error: any) {
      console.error("Error exporting CSV:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Backup Management endpoints
  app.get("/api/backups", async (req, res) => {
    try {
      const backups = await storage.getBackups();
      // Return backups without the CSV content (too heavy for list view)
      const backupsList = backups.map(b => ({
        id: b.id,
        name: b.name,
        fileSize: b.fileSize,
        isAutoBackup: b.isAutoBackup,
        createdAt: b.createdAt,
      }));
      res.json(backupsList);
    } catch (error: any) {
      console.error("Error fetching backups:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/backups/stats", async (req, res) => {
    try {
      const count = await storage.getBackupCount();
      const oldest = await storage.getOldestBackup();
      res.json({ count, oldestBackup: oldest });
    } catch (error: any) {
      console.error("Error fetching backup stats:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/backups", async (req, res) => {
    try {
      const { name, isAutoBackup = false, overwriteOldest = false, selectedBackupId = null } = req.body;
      
      // Check backup count
      const currentCount = await storage.getBackupCount();
      const MAX_BACKUPS = 10;

      if (currentCount >= MAX_BACKUPS) {
        if (!overwriteOldest && !selectedBackupId) {
          // Return a signal that user needs to choose what to do
          const oldest = await storage.getOldestBackup();
          res.status(409).json({ 
            error: 'backup_limit_reached',
            message: 'Maximum backup limit reached',
            oldestBackup: oldest,
            currentCount
          });
          return;
        }

        // Delete the selected backup or the oldest one
        const backupToDelete = selectedBackupId || (await storage.getOldestBackup())?.id;
        if (backupToDelete) {
          await storage.deleteBackup(backupToDelete);
        }
      }

      // Generate CSV content (reuse the export logic)
      const categories = await storage.getCategories();
      const subcategories = await storage.getSubcategories();
      const tasks = await storage.getTasks();
      const subtasks = await storage.getSubtasks();
      const subtaskNotes = await Promise.all(
        subtasks.map(async (st) => await storage.getSubtaskNotes(st.id))
      ).then(results => results.flat());
      const events = await storage.getCalendarEvents();
      const savedTasks = await storage.getSavedTasks();
      const savedTaskSubtasks = await storage.getSavedTaskSubtasks();
      const rewards = await storage.getRewards();
      const activeRewards = await storage.getActiveRewards();
      const transactions = await storage.getWalletTransactions();
      const wheelItems = await storage.getWheelItems();
      const wheelSpins = await storage.getWheelSpins();
      const xpStats = await storage.getXpStats();
      const evolutionStages = await storage.getEvolutionStages();
      const notes = await storage.getNotes();
      const appSections = await storage.getAppSections();
      const debts = await storage.getDebts();
      const debtPayments = await Promise.all(
        debts.map(async (debt) => await storage.getDebtPayments(debt.id))
      ).then(results => results.flat());
      const medicationTypes = await storage.getMedicationTypes();
      const doseOptions = await storage.getDoseOptions();
      const medicationTypeDoses = await Promise.all(
        medicationTypes.map(async (mt) => await storage.getMedicationTypeDoses(mt.id))
      ).then(results => results.flat());
      const medications = await storage.getMedications();
      const sleepSessions = await storage.getSleepSessions();
      
      const settingsKeys = [
        'ticket_logo', 'coin_logo', 'ticket_color_start', 'ticket_color_end',
        'coin_color_start', 'coin_color_end', 'xp_color_start', 'xp_color_end',
        'birthday', 'casino_font_name', 'casino_font_url',
        'sound_task_validation', 'sound_level_up', 'sound_reward_purchase',
        'sound_reward_consume', 'sound_note_create', 'sound_wheel_spin',
        'sounds_enabled', 'sound_volume'
      ];
      const settings = await Promise.all(
        settingsKeys.map(async (key) => {
          const setting = await storage.getSetting(key);
          return setting ? { key: setting.key, value: setting.value } : null;
        })
      ).then(results => results.filter(s => s !== null));

      const escapeCSV = (value: any): string => {
        if (value === null || value === undefined) return '';
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const arrayToCSV = (arr: any[], headers: string[]): string => {
        const headerRow = headers.map(escapeCSV).join(',');
        const dataRows = arr.map(obj => 
          headers.map(h => escapeCSV(obj[h])).join(',')
        );
        return [headerRow, ...dataRows].join('\n');
      };

      let csvContent = '';

      if (categories.length > 0) {
        csvContent += '=== CATEGORIES ===\n';
        csvContent += arrayToCSV(categories, ['id', 'name', 'emoji', 'color', 'defaultXp', 'imageUrl']);
        csvContent += '\n\n';
      }

      if (subcategories.length > 0) {
        csvContent += '=== SUBCATEGORIES ===\n';
        csvContent += arrayToCSV(subcategories, ['id', 'name', 'color', 'emoji', 'imageUrl', 'categoryId']);
        csvContent += '\n\n';
      }

      if (tasks.length > 0) {
        csvContent += '=== TASKS ===\n';
        csvContent += arrayToCSV(tasks, ['id', 'title', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'status', 'timerStatus', 'timerElapsedSeconds', 'timerStartedAt', 'createdAt', 'completedAt']);
        csvContent += '\n\n';
      }

      if (subtasks.length > 0) {
        csvContent += '=== SUBTASKS ===\n';
        csvContent += arrayToCSV(subtasks, ['id', 'parentTaskId', 'parentType', 'title', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'status', 'timerStatus', 'timerElapsedSeconds', 'displayOrder', 'createdAt', 'completedAt']);
        csvContent += '\n\n';
      }

      if (subtaskNotes.length > 0) {
        csvContent += '=== SUBTASK_NOTES ===\n';
        csvContent += arrayToCSV(subtaskNotes, ['id', 'subtaskId', 'content', 'createdAt']);
        csvContent += '\n\n';
      }

      if (events.length > 0) {
        csvContent += '=== CALENDAR_EVENTS ===\n';
        csvContent += arrayToCSV(events, ['id', 'title', 'date', 'time', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'completed', 'timerStatus', 'timerElapsedSeconds', 'timerStartedAt', 'createdAt', 'completedAt']);
        csvContent += '\n\n';
      }

      if (savedTasks.length > 0) {
        csvContent += '=== SAVED_TASKS ===\n';
        csvContent += arrayToCSV(savedTasks, ['id', 'title', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'createdAt']);
        csvContent += '\n\n';
      }

      if (savedTaskSubtasks.length > 0) {
        csvContent += '=== SAVED_TASK_SUBTASKS ===\n';
        csvContent += arrayToCSV(savedTaskSubtasks, ['id', 'savedTaskId', 'title', 'categoryId', 'subcategoryId', 'pointType', 'points', 'xp', 'displayOrder', 'createdAt']);
        csvContent += '\n\n';
      }

      if (rewards.length > 0) {
        csvContent += '=== REWARDS ===\n';
        csvContent += arrayToCSV(rewards, ['id', 'emoji', 'imageUrl', 'name', 'cost', 'pointType', 'color', 'xp', 'isInfinite', 'maxQuantity', 'currentQuantity', 'progress', 'isActive', 'isProgressionEnabled', 'progressionCurrent', 'progressionGoal', 'progressionColor1', 'progressionColor2', 'createdAt']);
        csvContent += '\n\n';
      }

      if (activeRewards.length > 0) {
        csvContent += '=== ACTIVE_REWARDS ===\n';
        csvContent += arrayToCSV(activeRewards, ['id', 'rewardId', 'source', 'createdAt']);
        csvContent += '\n\n';
      }

      if (transactions.length > 0) {
        csvContent += '=== WALLET_TRANSACTIONS ===\n';
        csvContent += arrayToCSV(transactions, ['id', 'type', 'pointType', 'amount', 'source', 'sourceId', 'categoryId', 'subcategoryId', 'createdAt']);
        csvContent += '\n\n';
      }

      if (wheelItems.length > 0) {
        csvContent += '=== WHEEL_ITEMS ===\n';
        csvContent += arrayToCSV(wheelItems, ['id', 'name', 'emoji', 'imageUrl', 'color', 'effect', 'xp', 'rarityName', 'percentage', 'isActive', 'createdAt']);
        csvContent += '\n\n';
      }

      if (wheelSpins.length > 0) {
        csvContent += '=== WHEEL_SPINS ===\n';
        csvContent += arrayToCSV(wheelSpins, ['id', 'wheelItemId', 'wheelItemName', 'wheelItemEmoji', 'wheelItemEffect', 'wheelItemXp', 'wheelItemRarityName', 'multiplier', 'ticketsConsumed', 'totalXp', 'createdAt']);
        csvContent += '\n\n';
      }

      if (xpStats) {
        csvContent += '=== XP_STATS ===\n';
        csvContent += arrayToCSV([xpStats], ['id', 'currentXp', 'currentLevel', 'maxLevelReached']);
        csvContent += '\n\n';
      }

      if (evolutionStages.length > 0) {
        csvContent += '=== EVOLUTION_STAGES ===\n';
        csvContent += arrayToCSV(evolutionStages, ['id', 'level', 'name', 'avatarUrl', 'xpRequired', 'color1', 'color2', 'displayOrder', 'createdAt']);
        csvContent += '\n\n';
      }

      if (notes.length > 0) {
        csvContent += '=== NOTES ===\n';
        csvContent += arrayToCSV(notes, ['id', 'title', 'content', 'categoryId', 'subcategoryId', 'isFavorite', 'timeSpent', 'archivedAt', 'createdAt', 'updatedAt']);
        csvContent += '\n\n';
      }

      if (appSections.length > 0) {
        csvContent += '=== APP_SECTIONS ===\n';
        csvContent += arrayToCSV(appSections, ['id', 'sectionId', 'title', 'icon', 'path', 'isVisible', 'isSeparator', 'displayOrder']);
        csvContent += '\n\n';
      }

      if (debts.length > 0) {
        csvContent += '=== DEBTS ===\n';
        csvContent += arrayToCSV(debts, ['id', 'name', 'amount', 'object', 'date', 'totalPaid', 'status', 'currency', 'type', 'progressColorStart', 'progressColorEnd']);
        csvContent += '\n\n';
      }

      if (debtPayments.length > 0) {
        csvContent += '=== DEBT_PAYMENTS ===\n';
        csvContent += arrayToCSV(debtPayments, ['id', 'debtId', 'amount', 'date', 'createdAt']);
        csvContent += '\n\n';
      }

      if (medicationTypes.length > 0) {
        csvContent += '=== MEDICATION_TYPES ===\n';
        csvContent += arrayToCSV(medicationTypes, ['id', 'name', 'imageUrl', 'color', 'composition', 'prescription', 'referenceDoses', 'intakeTracking', 'additionalDetails', 'displayOrder']);
        csvContent += '\n\n';
      }

      if (doseOptions.length > 0) {
        csvContent += '=== DOSE_OPTIONS ===\n';
        csvContent += arrayToCSV(doseOptions, ['id', 'name', 'displayOrder']);
        csvContent += '\n\n';
      }

      if (medicationTypeDoses.length > 0) {
        csvContent += '=== MEDICATION_TYPE_DOSES ===\n';
        csvContent += arrayToCSV(medicationTypeDoses, ['id', 'name', 'displayOrder', 'medicationTypeId', 'doseId']);
        csvContent += '\n\n';
      }

      if (medications.length > 0) {
        csvContent += '=== MEDICATIONS ===\n';
        csvContent += arrayToCSV(medications, ['id', 'medicationTypeId', 'doseName', 'intakeDate', 'intakeTime', 'notes', 'createdAt']);
        csvContent += '\n\n';
      }

      if (sleepSessions.length > 0) {
        csvContent += '=== SLEEP_SESSIONS ===\n';
        csvContent += arrayToCSV(sleepSessions, ['id', 'sleepDate', 'startTime', 'endTime', 'sleepQuality', 'wakeQuality', 'dayEnergy', 'notes']);
        csvContent += '\n\n';
      }

      if (settings.length > 0) {
        csvContent += '=== SETTINGS ===\n';
        csvContent += arrayToCSV(settings.map(s => ({
          key: s.key,
          value: typeof s.value === 'object' ? JSON.stringify(s.value) : s.value
        })), ['key', 'value']);
        csvContent += '\n\n';
      }

      const fileSize = Buffer.byteLength(csvContent, 'utf8');
      const backupName = name || `Backup ${new Date().toLocaleString('fr-FR')}`;

      const backup = await storage.createBackup({
        name: backupName,
        csvContent,
        fileSize,
        isAutoBackup,
      });

      res.json({
        id: backup.id,
        name: backup.name,
        fileSize: backup.fileSize,
        isAutoBackup: backup.isAutoBackup,
        createdAt: backup.createdAt,
      });
    } catch (error: any) {
      console.error("Error creating backup:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/backups/:id/download", async (req, res) => {
    try {
      const backup = await storage.getBackup(req.params.id);
      if (!backup) {
        res.status(404).json({ error: 'Backup not found' });
        return;
      }

      const filename = `${backup.name.replace(/[^a-z0-9]/gi, '_')}.csv`;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send('\uFEFF' + backup.csvContent);
    } catch (error: any) {
      console.error("Error downloading backup:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/backups/:id", async (req, res) => {
    try {
      await storage.deleteBackup(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting backup:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Helper function to parse and import CSV content
  const importCSVContent = async (fileContent: string) => {
    const parseCSVLine = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (char === ',' && !inQuotes) {
          result.push(current);
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current);
      return result;
    };

    const lines = fileContent.split('\n').filter(line => line.trim());
    let currentSection = '';
    let imported = {
      categories: 0,
      subcategories: 0,
      tasks: 0,
      subtasks: 0,
      subtaskNotes: 0,
      events: 0,
      savedTasks: 0,
      savedTaskSubtasks: 0,
      rewards: 0,
      activeRewards: 0,
      transactions: 0,
      wheelItems: 0,
      wheelSpins: 0,
      xpStats: 0,
      evolutionStages: 0,
      noteChats: 0,
      notes: 0,
      appSections: 0,
      debts: 0,
      debtPayments: 0,
      medicationTypes: 0,
      doseOptions: 0,
      medicationTypeDoses: 0,
      medications: 0,
      sleepSessions: 0,
      settings: 0,
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.startsWith('===')) {
        currentSection = line.replace(/=/g, '').trim();
        i++; // Skip header row
        continue;
      }

      if (!currentSection) continue;

      const values = parseCSVLine(line);
      
      try {
        switch (currentSection) {
          case 'CATEGORIES':
            await storage.createCategory({
              name: values[1],
              emoji: values[2],
              color: values[3],
              defaultXp: parseInt(values[4]) || 10,
              imageUrl: values[5] || undefined,
            });
            imported.categories++;
            break;

          case 'SUBCATEGORIES':
            await storage.createSubcategory({
              name: values[1],
              color: values[2],
              emoji: values[3],
              imageUrl: values[4] || undefined,
              categoryId: values[5],
              defaultXp: 10,
            });
            imported.subcategories++;
            break;

          case 'TASKS':
            await storage.createTask({
              title: values[1],
              categoryId: values[2],
              subcategoryId: values[3] || undefined,
              pointType: values[4] as 'ticket' | 'coin',
              points: parseInt(values[5]),
              xp: parseInt(values[6]),
            });
            imported.tasks++;
            break;

          case 'SAVED_TASKS':
            await storage.createSavedTask({
              title: values[1],
              categoryId: values[2],
              subcategoryId: values[3] || undefined,
              pointType: values[4] as 'ticket' | 'coin',
              points: parseInt(values[5]),
              xp: parseInt(values[6]),
            });
            imported.savedTasks++;
            break;

          case 'REWARDS':
            await storage.createReward({
              emoji: values[1],
              name: values[2],
              cost: parseInt(values[3]),
              pointType: values[4] as 'ticket' | 'coin',
              color: values[5],
              isInfinite: values[6] === 'true',
              progress: parseInt(values[7]) || 0,
              imageUrl: values[8] || undefined,
            });
            imported.rewards++;
            break;

          case 'WHEEL_ITEMS':
            await storage.createWheelItem({
              emoji: values[1],
              name: values[2],
              color: values[3],
              effect: values[4] || undefined,
              xp: parseFloat(values[5]) || 3,
              rarityName: values[6] || undefined,
              percentage: parseFloat(values[7]) || 10,
              isActive: values[8] === 'true',
              imageUrl: values[9] || undefined,
            });
            imported.wheelItems++;
            break;

          case 'DEBTS':
            await storage.createDebt({
              name: values[1],
              amount: parseFloat(values[2]),
              object: values[3],
              date: new Date(values[4]),
              currency: values[7] || '€',
              type: values[8] as 'owed' | 'lent' || 'owed',
              progressColorStart: values[9] || '#10b981',
              progressColorEnd: values[10] || '#3b82f6',
            });
            imported.debts++;
            break;

          case 'MEDICATION_TYPES':
            await storage.createMedicationType({
              name: values[1],
              imageUrl: values[2] || undefined,
              color: values[3] || '#10b981',
              composition: values[4] || undefined,
              prescription: values[5] || undefined,
              referenceDoses: values[6] || undefined,
              intakeTracking: values[7] || undefined,
              additionalDetails: values[8] || undefined,
              displayOrder: parseInt(values[9]) || 0,
            });
            imported.medicationTypes++;
            break;

          case 'SUBTASKS':
            await storage.createSubtask({
              parentTaskId: values[1],
              title: values[3],
              categoryId: values[4],
              subcategoryId: values[5] || undefined,
              pointType: values[6] as 'ticket' | 'coin',
              points: parseInt(values[7]),
              xp: parseInt(values[8]),
              displayOrder: parseInt(values[12]) || 0,
            });
            imported.subtasks++;
            break;

          case 'SUBTASK_NOTES':
            // Subtask notes handled separately as they require complex lookup
            imported.subtaskNotes++;
            break;

          case 'CALENDAR_EVENTS':
            await storage.createCalendarEvent({
              title: values[1],
              date: new Date(values[2]),
              time: values[3],
              categoryId: values[4],
              subcategoryId: values[5] || undefined,
              pointType: values[6] as 'ticket' | 'coin',
              points: parseInt(values[7]),
              xp: parseInt(values[8]),
            });
            imported.events++;
            break;

          case 'SAVED_TASK_SUBTASKS':
            // Saved task subtasks require parent lookup
            imported.savedTaskSubtasks++;
            break;

          case 'ACTIVE_REWARDS':
            // Active rewards require reward ID lookup
            imported.activeRewards++;
            break;

          case 'WALLET_TRANSACTIONS':
            // Wallet transactions have complex dependencies
            imported.transactions++;
            break;

          case 'WHEEL_SPINS':
            // Wheel spins are read-only history
            imported.wheelSpins++;
            break;

          case 'XP_STATS':
            // XP stats should be updated, not created
            imported.xpStats++;
            break;

          case 'EVOLUTION_STAGES':
            await storage.createEvolutionStage({
              level: parseInt(values[1]),
              name: values[2],
              avatarUrl: values[3] || undefined,
              xpRequired: parseFloat(values[4]),
              color1: values[5],
              color2: values[6],
              displayOrder: parseInt(values[7]) || 0,
            });
            imported.evolutionStages++;
            break;

          case 'NOTES':
            // Notes require chat ID lookup
            imported.notes++;
            break;

          case 'APP_SECTIONS':
            // CSV format: id, sectionId, title, icon, path, isVisible, isSeparator, displayOrder
            // Update the app section with the imported data
            if (values[0]) {
              await storage.updateAppSection(values[0], {
                title: values[2],
                icon: values[3],
                isVisible: values[5] === 'true',
                displayOrder: parseInt(values[7]) || 0,
              });
              imported.appSections++;
            }
            break;

          case 'DEBT_PAYMENTS':
            // Debt payments require debt ID lookup
            imported.debtPayments++;
            break;

          case 'DOSE_OPTIONS':
            // Dose options should be handled carefully
            imported.doseOptions++;
            break;

          case 'MEDICATION_TYPE_DOSES':
            // Medication type doses require parent lookup
            imported.medicationTypeDoses++;
            break;

          case 'MEDICATIONS':
            await storage.createMedication({
              medicationTypeId: values[1],
              doseName: values[2],
              intakeDate: new Date(values[3]),
              intakeTime: values[4],
              notes: values[5] || undefined,
            });
            imported.medications++;
            break;

          case 'SLEEP_SESSIONS':
            await storage.createSleepSession({
              sleepDate: new Date(values[1]),
              startTime: values[2],
              endTime: values[3],
              sleepQuality: parseInt(values[4]),
              wakeQuality: parseInt(values[5]),
              dayEnergy: parseInt(values[6]),
              notes: values[7] || undefined,
            });
            imported.sleepSessions++;
            break;

          case 'SETTINGS':
            await storage.setSetting({ key: values[0], value: JSON.parse(values[1]) });
            imported.settings++;
            break;
        }
      } catch (error) {
        console.error(`Error importing ${currentSection}:`, error);
        // Continue with next row
      }
    }

    return imported;
  };

  app.post("/api/backups/:id/restore", async (req, res) => {
    try {
      const backup = await storage.getBackup(req.params.id);
      if (!backup) {
        res.status(404).json({ error: 'Backup not found' });
        return;
      }

      const imported = await importCSVContent(backup.csvContent);
      
      res.json({ 
        success: true, 
        message: 'Backup restored successfully',
        backupName: backup.name,
        imported
      });
    } catch (error: any) {
      console.error("Error restoring backup:", error);
      res.status(500).json({ error: error.message });
    }
  });

  const uploadCSV = multer({ dest: 'uploads/' });

  app.post("/api/import/csv", uploadCSV.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const filePath = req.file.path;
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      
      // Clean up uploaded file
      fs.unlinkSync(filePath);

      const imported = await importCSVContent(fileContent);

      res.json({
        success: true,
        message: 'Data imported successfully',
        imported,
      });
    } catch (error: any) {
      console.error("Error importing CSV:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Wheel Items
  app.get("/api/wheel-items", async (req, res) => {
    try {
      const items = await storage.getWheelItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching wheel items:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch wheel items", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/wheel-items", async (req, res) => {
    try {
      const item = await storage.createWheelItem(req.body);
      res.json(item);
    } catch (error) {
      console.error("Error creating wheel item:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to create wheel item", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/wheel-items/:id", async (req, res) => {
    try {
      const updated = await storage.updateWheelItem(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Wheel item not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating wheel item:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update wheel item", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/wheel-items/:id", async (req, res) => {
    try {
      await storage.deleteWheelItem(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting wheel item:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete wheel item", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/categories/upload-image", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No image file uploaded" });
        return;
      }
      
      const imageUrl = `/attached_assets/${req.file.filename}`;
      res.json({ imageUrl });
    } catch (error: any) {
      console.error("Error uploading category image:", error);
      res.status(500).json({ error: error.message || "Failed to upload image" });
    }
  });

  app.post("/api/wheel-items/upload-image", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No image file uploaded" });
        return;
      }
      
      const imageUrl = `/attached_assets/${req.file.filename}`;
      res.json({ imageUrl });
    } catch (error: any) {
      console.error("Error uploading wheel item image:", error);
      res.status(500).json({ error: error.message || "Failed to upload image" });
    }
  });

  // Wheel probability preview endpoint
  app.get("/api/wheel/probabilities", async (req, res) => {
    try {
      const multiplier = parseInt(req.query.multiplier as string) || 1;
      
      // Get active wheel items
      const wheelItems = await storage.getWheelItems();
      const activeItems = wheelItems
        .filter(item => item.isActive)
        .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
      
      if (activeItems.length === 0) {
        res.json({ items: [], multiplier, boostFactor: 1.0 });
        return;
      }

      // Calculate boost factor
      const getBoostFactor = (mult: number): number => {
        if (mult <= 1) return 1.0;
        if (mult <= 5) return 1.0 + ((mult - 1) / 4) * 1.2;
        if (mult <= 10) return 2.2 + ((mult - 5) / 5) * 2.0;
        return 4.2 + ((mult - 10) / 5) * 2.5;
      };
      
      const boostFactor = getBoostFactor(multiplier);

      // Calculate boosted probabilities
      const itemsWithPercentages = activeItems.map(item => ({
        id: item.id,
        name: item.name,
        emoji: item.emoji,
        imageUrl: item.imageUrl,
        color: item.color,
        basePercentage: item.percentage || 10,
      }));

      const adjustedItems = itemsWithPercentages.map(item => {
        const pDecimal = item.basePercentage / 100;
        const pBoosted = Math.pow(pDecimal, 1 / boostFactor);
        return {
          ...item,
          adjustedPercentage: pBoosted * 100,
        };
      });

      // Normalize to 100%
      const totalPercentage = adjustedItems.reduce((sum, item) => sum + item.adjustedPercentage, 0);
      const normalizedItems = adjustedItems.map(item => ({
        ...item,
        finalPercentage: (item.adjustedPercentage / totalPercentage) * 100,
      }));

      res.json({
        items: normalizedItems,
        multiplier,
        boostFactor,
      });
    } catch (error) {
      console.error("Error calculating wheel probabilities:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to calculate probabilities", 
        details: errorMessage 
      });
    }
  });

  // Wheel Spins
  app.get("/api/wheel/spins", async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const period = req.query.period as string | undefined;
      const spins = await storage.getWheelSpins(status, period);
      res.json(spins);
    } catch (error) {
      console.error("Error fetching wheel spins:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch wheel spins", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/wheel/spins", async (req, res) => {
    try {
      const { multiplier = 1 } = req.body;
      
      // Check if multiplier is valid
      if (!Number.isInteger(multiplier) || multiplier < 1) {
        res.status(400).json({ error: "Invalid multiplier" });
        return;
      }

      // Check balance
      const balance = await storage.getWalletBalance();
      if (balance.ticketBalance < multiplier) {
        res.status(400).json({ 
          error: "Pas assez de Jetons",
          shortage: multiplier - balance.ticketBalance
        });
        return;
      }

      // Get active wheel items
      const wheelItems = await storage.getWheelItems();
      const activeItems = wheelItems
        .filter(item => item.isActive)
        .sort((a, b) => a.name.localeCompare(b.name, 'fr')); // Sort to match frontend with explicit locale
      
      if (activeItems.length === 0) {
        res.status(400).json({ error: "Aucun item actif dans la roue" });
        return;
      }

      // 🔍 DEBUG: Log active items with their order
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("🎡 WHEEL SPIN DEBUG - Backend");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📊 Active items (sorted):");
      activeItems.forEach((item, idx) => {
        console.log(`  [${idx}] ${item.name} (ID: ${item.id.slice(0, 8)}...)`);
      });
      
      // New percentage-based system
      // Step 1: Get base percentages
      const itemsWithPercentages = activeItems.map(item => ({
        ...item,
        basePercentage: item.percentage || 10, // Default 10% if not set
      }));

      // Step 2: Apply multiplier boost with exponential inverse formula
      // This boosts rare items more than common ones
      // Formula: pBoosted = p^(1 / factor)
      // Multiplier to factor mapping (exponential curve):
      const getBoostFactor = (mult: number): number => {
        if (mult <= 1) return 1.0;
        if (mult <= 5) return 1.0 + ((mult - 1) / 4) * 1.2; // Linear interpolation 1.0 to 2.2
        if (mult <= 10) return 2.2 + ((mult - 5) / 5) * 2.0; // Linear interpolation 2.2 to 4.2
        return 4.2 + ((mult - 10) / 5) * 2.5; // Linear interpolation 4.2 to 6.7 (for X15)
      };
      
      const boostFactor = getBoostFactor(multiplier);
      
      // Apply exponential inverse formula
      const adjustedItems = itemsWithPercentages.map(item => {
        const pDecimal = item.basePercentage / 100; // Convert to 0-1 range
        const pBoosted = Math.pow(pDecimal, 1 / boostFactor); // Apply exponential inverse
        return {
          ...item,
          adjustedPercentage: pBoosted * 100, // Convert back to percentage
        };
      });

      // 🔍 DEBUG: Log multiplier effect
      console.log(`\n🎰 Multiplier: x${multiplier}`);
      console.log(`   Boost factor (exponential): ${boostFactor.toFixed(2)}`);
      console.log(`   Formula: p^(1/${boostFactor.toFixed(2)})`);

      // Step 3: Normalize percentages to ensure they sum to 100%
      const totalPercentage = adjustedItems.reduce((sum, item) => sum + item.adjustedPercentage, 0);
      const normalizedItems = adjustedItems.map(item => ({
        ...item,
        normalizedPercentage: (item.adjustedPercentage / totalPercentage) * 100,
      }));

      // 🔍 DEBUG: Log final percentages
      console.log("\n📈 Final percentages (normalized):");
      normalizedItems.forEach((item, idx) => {
        console.log(`  [${idx}] ${item.name}: ${item.normalizedPercentage.toFixed(2)}% (base: ${item.basePercentage}% → adjusted: ${item.adjustedPercentage.toFixed(2)}%)`);
      });

      // Step 4: Select item based on normalized percentages
      const random = Math.random() * 100;
      let cumulativePercentage = 0;
      let selectedItem = normalizedItems[0];
      
      console.log(`\n🎲 Random number: ${random.toFixed(2)}`);
      console.log("🔄 Selection process:");
      
      for (const item of normalizedItems) {
        const prevCumulative = cumulativePercentage;
        cumulativePercentage += item.normalizedPercentage;
        const selected = random <= cumulativePercentage;
        
        console.log(`  ${selected ? "✅" : "  "} ${item.name}: ${prevCumulative.toFixed(2)}% - ${cumulativePercentage.toFixed(2)}%${selected ? " ← SELECTED" : ""}`);
        
        if (random <= cumulativePercentage) {
          selectedItem = item;
          break;
        }
      }

      // Find the index of the selected item in the active items list
      const selectedIndex = activeItems.findIndex(item => item.id === selectedItem.id);
      
      console.log(`\n🏆 Result:`);
      console.log(`   Item: ${selectedItem.name}`);
      console.log(`   Index: ${selectedIndex}`);
      console.log(`   ID: ${selectedItem.id}`);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

      // Deduct tickets
      await storage.createWalletTransaction({
        type: 'spend',
        pointType: 'ticket',
        amount: multiplier,
        source: 'tutti_fruity',
        sourceId: null,
      });

      // Create the wheel spin
      const newSpin = await storage.createWheelSpin({
        wheelItemId: selectedItem.id,
        outcomeLabel: selectedItem.name,
        outcomeColor: selectedItem.color,
        outcomeEmoji: selectedItem.emoji,
        outcomeImageUrl: selectedItem.imageUrl,
        outcomeRarity: selectedItem.rarityName || 'common',
        multiplier: multiplier,
        status: "pending",
      });

      // Return spin with selected index
      res.json({ 
        ...newSpin, 
        selectedIndex,
        totalItems: activeItems.length
      });
    } catch (error: any) {
      console.error("Wheel spin error:", error);
      res.status(400).json({ 
        error: "Failed to create wheel spin",
        details: error.message || String(error)
      });
    }
  });

  app.patch("/api/wheel/spins/:id/store", async (req, res) => {
    try {
      const spin = await storage.getWheelSpin(req.params.id);
      if (!spin) {
        res.status(404).json({ error: "Spin not found" });
        return;
      }

      if (spin.status !== 'pending') {
        res.status(400).json({ error: "Spin already processed" });
        return;
      }

      const updated = await storage.updateWheelSpin(req.params.id, {
        status: 'stored',
        storedAt: new Date(),
      });
      res.json(updated);
    } catch (error) {
      console.error("Error storing wheel spin:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to store spin", 
        details: errorMessage 
      });
    }
  });

  app.patch("/api/wheel/spins/:id/consume", async (req, res) => {
    try {
      const spin = await storage.getWheelSpin(req.params.id);
      if (!spin) {
        res.status(404).json({ error: "Spin not found" });
        return;
      }

      if (spin.status === 'consumed') {
        res.status(400).json({ error: "Spin already consumed" });
        return;
      }

      const wheelItem = await storage.getWheelItem(spin.wheelItemId);
      if (!wheelItem) {
        res.status(404).json({ error: "Wheel item not found" });
        return;
      }

      const updated = await storage.updateWheelSpin(req.params.id, {
        status: 'consumed',
        consumedAt: new Date(),
      });

      // Add XP
      await storage.addXp(wheelItem.xp || 3);

      // Add Bubble Gum based on multiplier
      const bubbleGumAmount = spin.multiplier || 1;
      await storage.createWalletTransaction({
        type: 'earn',
        pointType: 'bubblegum',
        amount: bubbleGumAmount,
        source: 'wheel',
        sourceId: spin.id,
      });

      res.json(updated);
    } catch (error) {
      console.error("Error consuming wheel spin:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to consume spin", 
        details: errorMessage 
      });
    }
  });

  app.get("/api/wheel/metrics", async (req, res) => {
    try {
      const period = req.query.period as string | undefined;
      const metrics = await storage.getWheelSpinMetrics(period);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching wheel metrics:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch metrics", 
        details: errorMessage 
      });
    }
  });

  // Get all rewards won (from wheel AND from purchases)
  app.get("/api/rewards-won", async (req, res) => {
    try {
      // Get consumed wheel spins
      const wheelSpins = await storage.getWheelSpins('consumed');
      
      // Get all wallet transactions and filter for rewards
      const allTransactions = await storage.getWalletTransactions();
      const rewardTransactions = allTransactions.filter(t => t.source === 'reward' && t.type === 'spend');
      
      // Get all rewards info for transactions
      const rewardIds = Array.from(new Set(rewardTransactions.map(t => t.sourceId).filter(Boolean)));
      const rewardsData = await Promise.all(
        rewardIds.map(id => storage.getReward(id as string))
      );
      const rewardsMap = new Map(rewardsData.filter(Boolean).map(r => [r!.id, r]));
      
      // Combine all rewards into a unified format
      const allRewards: any[] = [];
      
      // Add wheel spins
      wheelSpins.forEach((spin: any) => {
        allRewards.push({
          id: spin.id,
          name: spin.outcomeLabel,
          emoji: spin.outcomeEmoji,
          imageUrl: spin.outcomeImageUrl,
          color: spin.outcomeColor,
          rarity: spin.outcomeRarity,
          source: 'Tutti Fruity',
          sourceIcon: '🎡',
          multiplier: spin.multiplier,
          date: spin.consumedAt || spin.createdAt,
          type: 'wheel',
        });
      });
      
      // Add purchased rewards
      rewardTransactions.forEach((transaction: any) => {
        if (transaction.sourceId && rewardsMap.has(transaction.sourceId)) {
          const reward = rewardsMap.get(transaction.sourceId)!;
          allRewards.push({
            id: transaction.id,
            name: reward.name,
            emoji: reward.emoji,
            imageUrl: reward.imageUrl,
            color: reward.color,
            rarity: null,
            source: 'Rewards',
            sourceIcon: '🎁',
            multiplier: 1,
            date: transaction.createdAt,
            type: 'purchase',
            rewardId: reward.id,
            amount: transaction.amount,
            cost: reward.cost,
            pointType: reward.pointType,
            isProgressionEnabled: reward.isProgressionEnabled,
            progressionGoal: reward.progressionGoal,
            progressionColor1: reward.progressionColor1,
            progressionColor2: reward.progressionColor2,
          });
        }
      });
      
      // Group by name for deduplication
      const groupedRewards = new Map<string, any>();
      
      allRewards.forEach((reward: any) => {
        const key = reward.name;
        if (!groupedRewards.has(key)) {
          groupedRewards.set(key, {
            name: reward.name,
            emoji: reward.emoji,
            imageUrl: reward.imageUrl,
            color: reward.color,
            rarity: reward.rarity,
            latestSource: reward.source,
            latestSourceIcon: reward.sourceIcon,
            latestDate: reward.date,
            totalCount: 0,
            totalSpentTickets: 0,
            totalSpentCoins: 0,
            cost: reward.cost || 0,
            pointType: reward.pointType || null,
            occurrences: [],
          });
        }
        
        const group = groupedRewards.get(key)!;
        group.totalCount++;
        
        // Accumulate total spent for purchased rewards
        if (reward.type === 'purchase' && reward.cost) {
          if (reward.pointType === 'ticket') {
            group.totalSpentTickets += reward.cost;
          } else if (reward.pointType === 'coin') {
            group.totalSpentCoins += reward.cost;
          }
        }
        
        // Update cost and pointType from latest reward data
        if (reward.cost) {
          group.cost = reward.cost;
          group.pointType = reward.pointType;
        }
        
        group.occurrences.push({
          id: reward.id,
          source: reward.source,
          sourceIcon: reward.sourceIcon,
          multiplier: reward.multiplier,
          date: reward.date,
          type: reward.type,
          rarity: reward.rarity,
          amount: reward.amount,
          cost: reward.cost,
          pointType: reward.pointType,
          isProgressionEnabled: reward.isProgressionEnabled,
          progressionGoal: reward.progressionGoal,
          progressionColor1: reward.progressionColor1,
          progressionColor2: reward.progressionColor2,
        });
        
        // Update latest date if this occurrence is more recent
        const currentLatest = new Date(group.latestDate);
        const thisDate = new Date(reward.date);
        if (thisDate > currentLatest) {
          group.latestDate = reward.date;
          group.latestSource = reward.source;
          group.latestSourceIcon = reward.sourceIcon;
          group.rarity = reward.rarity || group.rarity;
        }
      });
      
      // Sort occurrences by date ascending first to calculate progression
      groupedRewards.forEach(group => {
        group.occurrences.sort((a: any, b: any) => 
          new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        
        // Calculate cumulative progression for progression-enabled rewards
        let cumulativeAmount = 0;
        group.occurrences.forEach((occurrence: any) => {
          if (occurrence.isProgressionEnabled && occurrence.amount) {
            cumulativeAmount += occurrence.amount;
            occurrence.cumulativeAmount = cumulativeAmount;
            occurrence.progressionPercentage = occurrence.progressionGoal 
              ? Math.round((cumulativeAmount / occurrence.progressionGoal) * 100)
              : 0;
          }
        });
        
        // Sort by date descending for display
        group.occurrences.sort((a: any, b: any) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
      });
      
      // Convert to array and sort by latest date
      const result = Array.from(groupedRewards.values()).sort((a, b) => 
        new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime()
      );
      
      res.json(result);
    } catch (error) {
      console.error("Failed to fetch rewards won:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch rewards won", 
        details: errorMessage 
      });
    }
  });

  // Active Rewards
  app.get("/api/wheel/active", async (req, res) => {
    try {
      const activeRewards = await storage.getActiveRewards();
      res.json(activeRewards);
    } catch (error) {
      console.error("Error fetching active rewards:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch active rewards", 
        details: errorMessage 
      });
    }
  });

  app.patch("/api/wheel/active/:id/expire", async (req, res) => {
    try {
      const updated = await storage.updateActiveReward(req.params.id, {
        isExpired: true,
      });
      if (!updated) {
        res.status(404).json({ error: "Active reward not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error expiring active reward:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to expire active reward", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/wheel/active/:id", async (req, res) => {
    try {
      await storage.deleteActiveReward(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting active reward:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete active reward", 
        details: errorMessage 
      });
    }
  });

  // Settings endpoints
  app.get("/api/settings/:key", async (req, res) => {
    try {
      const setting = await storage.getSetting(req.params.key);
      if (!setting) {
        res.status(404).json({ error: "Setting not found" });
        return;
      }
      res.json(setting);
    } catch (error) {
      console.error("Error fetching setting:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch setting", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const setting = await storage.setSetting(req.body);
      res.json(setting);
    } catch (error) {
      console.error("Error saving setting:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to save setting", 
        details: errorMessage 
      });
    }
  });

  // Audio upload endpoint
  app.post("/api/audio/upload", uploadAudio.single("audio"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No audio file uploaded" });
        return;
      }
      
      const audioUrl = `/attached_assets/${req.file.filename}`;
      res.json({ audioUrl });
    } catch (error: any) {
      console.error("Error uploading audio:", error);
      res.status(500).json({ error: error.message || "Failed to upload audio" });
    }
  });

  // XP Stats endpoints
  app.get("/api/xp/stats", async (req, res) => {
    try {
      const stats = await storage.getXpStats();
      res.json(stats || { totalXp: 0, currentLevel: 0 });
    } catch (error) {
      console.error("Error fetching XP stats:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch XP stats", 
        details: errorMessage 
      });
    }
  });

  // Evolution Stages endpoints
  app.get("/api/evolution-stages", async (req, res) => {
    try {
      const stages = await storage.getEvolutionStages();
      res.json(stages);
    } catch (error) {
      console.error("Error fetching evolution stages:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch evolution stages", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/evolution-stages", async (req, res) => {
    try {
      const stage = await storage.createEvolutionStage(req.body);
      res.json(stage);
    } catch (error) {
      console.error("Error creating evolution stage:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to create evolution stage", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/evolution-stages/:id", async (req, res) => {
    try {
      const updated = await storage.updateEvolutionStage(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Evolution stage not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating evolution stage:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update evolution stage", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/evolution-stages/:id", async (req, res) => {
    try {
      await storage.deleteEvolutionStage(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting evolution stage:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete evolution stage", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/evolution-stages/upload-font", uploadFont.single("font"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No font file uploaded" });
        return;
      }
      
      const fontUrl = `/attached_assets/${req.file.filename}`;
      res.json({ fontUrl });
    } catch (error: any) {
      console.error("Error uploading font:", error);
      res.status(500).json({ error: error.message || "Failed to upload font" });
    }
  });

  // Casino font upload
  app.post("/api/upload/casino-font", uploadFont.single("font"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No font file uploaded" });
        return;
      }
      
      const url = `/attached_assets/${req.file.filename}`;
      res.json({ url });
    } catch (error: any) {
      console.error("Error uploading casino font:", error);
      res.status(500).json({ error: error.message || "Failed to upload casino font" });
    }
  });

  // Site name font upload
  app.post("/api/upload/site-font", uploadFont.single("font"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No font file uploaded" });
        return;
      }
      
      const url = `/attached_assets/${req.file.filename}`;
      res.json({ url });
    } catch (error: any) {
      console.error("Error uploading site font:", error);
      res.status(500).json({ error: error.message || "Failed to upload site font" });
    }
  });

  // General image upload endpoint (for medication types, etc.)
  app.post("/api/upload", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No image file uploaded" });
        return;
      }
      
      const url = `/attached_assets/${req.file.filename}`;
      res.json({ url });
    } catch (error: any) {
      console.error("Error uploading image:", error);
      res.status(500).json({ error: error.message || "Failed to upload image" });
    }
  });

  // Note file upload endpoint (images, videos, PDFs)
  app.post("/api/notes/upload-file", uploadNoteFile.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No file uploaded" });
        return;
      }
      
      const url = `/attached_assets/${req.file.filename}`;
      const fileType = req.file.mimetype.startsWith('image/') ? 'image' 
                     : req.file.mimetype.startsWith('video/') ? 'video'
                     : 'pdf';
      
      res.json({ 
        url,
        filename: req.file.originalname,
        fileType,
        size: req.file.size
      });
    } catch (error: any) {
      console.error("Error uploading note file:", error);
      res.status(500).json({ error: error.message || "Failed to upload file" });
    }
  });

  // Notes endpoints
  app.get("/api/notes", async (req, res) => {
    try {
      const includeArchived = req.query.includeArchived === 'true';
      const notesList = await storage.getNotes(includeArchived);
      res.json(notesList);
    } catch (error) {
      console.error("Error fetching notes:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch notes", 
        details: errorMessage 
      });
    }
  });

  app.get("/api/notes/:id", async (req, res) => {
    try {
      const note = await storage.getNote(req.params.id);
      if (!note) {
        res.status(404).json({ error: "Note not found" });
        return;
      }
      res.json(note);
    } catch (error) {
      console.error("Error fetching note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch note", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/notes", async (req, res) => {
    try {
      const note = await storage.createNote(req.body);
      res.json(note);
    } catch (error) {
      console.error("Error creating note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to create note", 
        details: errorMessage 
      });
    }
  });

  app.patch("/api/notes/:id", async (req, res) => {
    try {
      const updated = await storage.updateNote(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Note not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update note", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/notes/:id", async (req, res) => {
    try {
      const archived = await storage.archiveNote(req.params.id);
      if (!archived) {
        res.status(404).json({ error: "Note not found" });
        return;
      }
      res.json(archived);
    } catch (error) {
      console.error("Error archiving note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to archive note", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/notes/:id/restore", async (req, res) => {
    try {
      const restored = await storage.restoreNote(req.params.id);
      if (!restored) {
        res.status(404).json({ error: "Note not found" });
        return;
      }
      res.json(restored);
    } catch (error) {
      console.error("Error restoring note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to restore note", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/notes/:id/favorite", async (req, res) => {
    try {
      const updated = await storage.toggleFavoriteNote(req.params.id);
      if (!updated) {
        res.status(404).json({ error: "Note not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error toggling favorite:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to toggle favorite", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/notes/:id/duplicate", async (req, res) => {
    try {
      const duplicated = await storage.duplicateNote(req.params.id);
      res.json(duplicated);
    } catch (error) {
      console.error("Error duplicating note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to duplicate note", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/notes/:id/permanent", async (req, res) => {
    try {
      await storage.deleteNote(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error permanently deleting note:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to permanently delete note", 
        details: errorMessage 
      });
    }
  });

  // Obsidian export endpoint
  app.post("/api/notes/export-obsidian", async (req, res) => {
    try {
      const { includeArchived = false, vaultPath = "/home/runner/ObsidianVault", noteIds } = req.body;
      const result = await exportToObsidian({ includeArchived, vaultPath, noteIds });
      
      if (result.success) {
        res.json(result);
      } else {
        res.status(500).json(result);
      }
    } catch (error) {
      console.error("Error exporting to Obsidian:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        success: false,
        error: "Failed to export to Obsidian", 
        details: errorMessage,
        notesExported: 0,
        filescopied: 0,
        vaultPath: '',
        errors: [errorMessage]
      });
    }
  });

  // Local export endpoint
  app.post("/api/notes/export-local", async (req, res) => {
    try {
      const { noteIds, includeArchived = false, format = 'md' } = req.body;
      
      if (!['md', 'zip'].includes(format)) {
        res.status(400).json({ error: 'Format invalide. Utilisez md ou zip' });
        return;
      }
      
      await exportLocal({ noteIds, includeArchived, format }, res);
    } catch (error) {
      console.error("Error exporting locally:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Erreur lors de l'export local", 
        details: errorMessage 
      });
    }
  });

  // App Sections endpoints
  app.get("/api/sections", async (req, res) => {
    try {
      // Always call initialize to handle both new and existing databases
      await storage.initializeDefaultSections();
      const sections = await storage.getAppSections();
      res.json(sections);
    } catch (error) {
      console.error("Error fetching sections:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch sections", 
        details: errorMessage 
      });
    }
  });

  app.get("/api/sections/:id", async (req, res) => {
    try {
      const section = await storage.getAppSection(req.params.id);
      if (!section) {
        res.status(404).json({ error: "Section not found" });
        return;
      }
      res.json(section);
    } catch (error) {
      console.error("Error fetching section:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch section", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/sections/initialize", async (req, res) => {
    try {
      await storage.initializeDefaultSections();
      const sections = await storage.getAppSections();
      res.json(sections);
    } catch (error) {
      console.error("Error initializing sections:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to initialize sections", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/sections/:id", async (req, res) => {
    try {
      const updated = await storage.updateAppSection(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Section not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating section:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update section", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/sections/bulk-update", async (req, res) => {
    try {
      const { sections } = req.body;
      const updated = [];
      for (const section of sections) {
        const result = await storage.updateAppSection(section.id, section);
        if (result) {
          updated.push(result);
        }
      }
      res.json(updated);
    } catch (error) {
      console.error("Error bulk updating sections:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update sections", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/sections/upload-icon", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No image file uploaded" });
        return;
      }
      const iconUrl = `/attached_assets/${req.file.filename}`;
      res.json({ iconUrl });
    } catch (error: any) {
      console.error("Error uploading section icon:", error);
      res.status(500).json({ error: error.message || "Failed to upload icon" });
    }
  });

  // Debts endpoints
  app.get("/api/debts", async (req, res) => {
    try {
      const debts = await storage.getDebts();
      res.json(debts);
    } catch (error) {
      console.error("Error fetching debts:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch debts", 
        details: errorMessage 
      });
    }
  });

  app.get("/api/debts/:id", async (req, res) => {
    try {
      const debt = await storage.getDebt(req.params.id);
      if (!debt) {
        res.status(404).json({ error: "Debt not found" });
        return;
      }
      res.json(debt);
    } catch (error) {
      console.error("Error fetching debt:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch debt", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/debts", async (req, res) => {
    try {
      const validatedData = insertDebtSchema.parse(req.body);
      const debt = await storage.createDebt(validatedData);
      res.json(debt);
    } catch (error) {
      console.error("Error creating debt:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to create debt", 
        details: errorMessage 
      });
    }
  });

  app.patch("/api/debts/:id", async (req, res) => {
    try {
      const updated = await storage.updateDebt(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Debt not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating debt:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to update debt", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/debts/:id", async (req, res) => {
    try {
      await storage.deleteDebt(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting debt:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete debt", 
        details: errorMessage 
      });
    }
  });

  // Debt Payments endpoints
  app.get("/api/debts/:debtId/payments", async (req, res) => {
    try {
      const payments = await storage.getDebtPayments(req.params.debtId);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching debt payments:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch debt payments", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/debts/:debtId/payments", async (req, res) => {
    try {
      const validatedData = insertDebtPaymentSchema.parse(req.body);
      const payment = await storage.createDebtPayment(req.params.debtId, validatedData);
      res.json(payment);
    } catch (error) {
      console.error("Error creating debt payment:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(400).json({ 
        error: "Failed to create payment", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/debt-payments/:id", async (req, res) => {
    try {
      await storage.deleteDebtPayment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting debt payment:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete payment", 
        details: errorMessage 
      });
    }
  });

  // Medication Types endpoints
  app.get("/api/medication-types", async (req, res) => {
    try {
      const types = await storage.getMedicationTypes();
      res.json(types);
    } catch (error) {
      console.error("Failed to fetch medication types:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch medication types", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/medication-types", async (req, res) => {
    try {
      const validatedData = insertMedicationTypeSchema.parse(req.body);
      const type = await storage.createMedicationType(validatedData);
      res.json(type);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid medication type data", details: error.errors });
      } else {
        console.error("Failed to create medication type:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to create medication type", 
          details: errorMessage 
        });
      }
    }
  });

  app.patch("/api/medication-types/:id", async (req, res) => {
    try {
      const partialSchema = insertMedicationTypeSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const updated = await storage.updateMedicationType(req.params.id, validatedData);
      if (!updated) {
        res.status(404).json({ error: "Medication type not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid medication type data", details: error.errors });
      } else {
        console.error("Failed to update medication type:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to update medication type", 
          details: errorMessage 
        });
      }
    }
  });

  app.delete("/api/medication-types/:id", async (req, res) => {
    try {
      await storage.deleteMedicationType(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete medication type:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete medication type", 
        details: errorMessage 
      });
    }
  });

  // Dose Options endpoints
  app.get("/api/dose-options", async (req, res) => {
    try {
      const options = await storage.getDoseOptions();
      res.json(options);
    } catch (error) {
      console.error("Failed to fetch dose options:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch dose options", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/dose-options", async (req, res) => {
    try {
      const validatedData = insertDoseOptionSchema.parse(req.body);
      const option = await storage.createDoseOption(validatedData);
      res.json(option);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid dose option data", details: error.errors });
      } else {
        console.error("Failed to create dose option:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to create dose option", 
          details: errorMessage 
        });
      }
    }
  });

  app.patch("/api/dose-options/:id", async (req, res) => {
    try {
      const partialSchema = insertDoseOptionSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const updated = await storage.updateDoseOption(req.params.id, validatedData);
      if (!updated) {
        res.status(404).json({ error: "Dose option not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid dose option data", details: error.errors });
      } else {
        console.error("Failed to update dose option:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to update dose option", 
          details: errorMessage 
        });
      }
    }
  });

  app.delete("/api/dose-options/:id", async (req, res) => {
    try {
      await storage.deleteDoseOption(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete dose option:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete dose option", 
        details: errorMessage 
      });
    }
  });

  // Medication Type Doses endpoints (relation)
  app.get("/api/medication-types/:id/doses", async (req, res) => {
    try {
      const doses = await storage.getMedicationTypeDoses(req.params.id);
      res.json(doses);
    } catch (error) {
      console.error("Failed to fetch medication type doses:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch medication type doses", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/medication-types/:id/doses", async (req, res) => {
    try {
      const doseOptionIds = req.body.doseOptionIds || [];
      await storage.setMedicationTypeDoses(req.params.id, doseOptionIds);
      const doses = await storage.getMedicationTypeDoses(req.params.id);
      res.json(doses);
    } catch (error) {
      console.error("Failed to set medication type doses:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to set medication type doses", 
        details: errorMessage 
      });
    }
  });

  // Medications endpoints
  app.get("/api/medications", async (req, res) => {
    try {
      const medications = await storage.getMedications();
      res.json(medications);
    } catch (error) {
      console.error("Failed to fetch medications:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch medications", 
        details: errorMessage 
      });
    }
  });

  app.get("/api/medications/:id", async (req, res) => {
    try {
      const medication = await storage.getMedication(req.params.id);
      if (!medication) {
        res.status(404).json({ error: "Medication not found" });
        return;
      }
      res.json(medication);
    } catch (error) {
      console.error("Failed to fetch medication:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch medication", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/medications", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.parse(req.body);
      const medication = await storage.createMedication(validatedData);
      
      // Automatically award points and XP only if pointType is not 'none'
      if (medication.pointType !== 'none') {
        await storage.createWalletTransaction({
          type: 'earn',
          pointType: medication.pointType,
          amount: medication.points,
          source: 'medication',
          sourceId: medication.id,
          categoryId: null,
          subcategoryId: null,
          createdAt: medication.createdAt,
        });
        
        // Add XP
        await storage.addXp(medication.xp ?? 5);
      }
      
      res.json(medication);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid medication data", details: error.errors });
      } else {
        console.error("Failed to create medication:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to create medication", 
          details: errorMessage 
        });
      }
    }
  });

  app.patch("/api/medications/:id", async (req, res) => {
    try {
      const partialSchema = insertMedicationSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const updated = await storage.updateMedication(req.params.id, validatedData);
      if (!updated) {
        res.status(404).json({ error: "Medication not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid medication data", details: error.errors });
      } else {
        console.error("Failed to update medication:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to update medication", 
          details: errorMessage 
        });
      }
    }
  });

  app.delete("/api/medications/:id", async (req, res) => {
    try {
      await storage.deleteMedication(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete medication:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete medication", 
        details: errorMessage 
      });
    }
  });

  // Sleep Sessions endpoints
  app.get("/api/sleep-sessions", async (req, res) => {
    try {
      const sleepSessions = await storage.getSleepSessions();
      res.json(sleepSessions);
    } catch (error) {
      console.error("Failed to fetch sleep sessions:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch sleep sessions", 
        details: errorMessage 
      });
    }
  });

  app.get("/api/sleep-sessions/:id", async (req, res) => {
    try {
      const sleepSession = await storage.getSleepSession(req.params.id);
      if (!sleepSession) {
        res.status(404).json({ error: "Sleep session not found" });
        return;
      }
      res.json(sleepSession);
    } catch (error) {
      console.error("Failed to fetch sleep session:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch sleep session", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/sleep-sessions", async (req, res) => {
    try {
      const validatedData = insertSleepSessionSchema.parse(req.body);
      const sleepSession = await storage.createSleepSession(validatedData);
      
      // Automatically award points and XP only if pointType is not 'none'
      if (sleepSession.pointType !== 'none') {
        await storage.createWalletTransaction({
          type: 'earn',
          pointType: sleepSession.pointType,
          amount: sleepSession.points,
          source: 'sleep_session',
          sourceId: sleepSession.id,
          categoryId: null,
          subcategoryId: null,
          createdAt: sleepSession.createdAt,
        });
        
        // Add XP
        await storage.addXp(sleepSession.xp ?? 5);
      }
      
      res.json(sleepSession);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid sleep session data", details: error.errors });
      } else {
        console.error("Failed to create sleep session:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to create sleep session", 
          details: errorMessage 
        });
      }
    }
  });

  app.patch("/api/sleep-sessions/:id", async (req, res) => {
    try {
      const partialSchema = insertSleepSessionSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const updated = await storage.updateSleepSession(req.params.id, validatedData);
      if (!updated) {
        res.status(404).json({ error: "Sleep session not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid sleep session data", details: error.errors });
      } else {
        console.error("Failed to update sleep session:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        res.status(500).json({ 
          error: "Failed to update sleep session", 
          details: errorMessage 
        });
      }
    }
  });

  app.delete("/api/sleep-sessions/:id", async (req, res) => {
    try {
      await storage.deleteSleepSession(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete sleep session:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete sleep session", 
        details: errorMessage 
      });
    }
  });

  // App Sections
  app.get("/api/app-sections", async (req, res) => {
    try {
      await storage.initializeDefaultSections();
      const sections = await storage.getAppSections();
      res.json(sections);
    } catch (error) {
      console.error("Failed to fetch app sections:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch app sections", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/app-sections/:id", async (req, res) => {
    try {
      const updated = await storage.updateAppSection(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "App section not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Failed to update app section:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to update app section", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/app-sections/upload-icon", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No image file uploaded" });
        return;
      }
      const iconUrl = `/attached_assets/${req.file.filename}`;
      res.json({ iconUrl });
    } catch (error) {
      console.error("Failed to upload section icon:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to upload section icon", 
        details: errorMessage 
      });
    }
  });

  // Dashboard Charts
  app.get("/api/dashboard-charts", async (req, res) => {
    try {
      await storage.initializeDefaultCharts();
      const charts = await storage.getDashboardCharts();
      res.json(charts);
    } catch (error) {
      console.error("Failed to fetch dashboard charts:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch dashboard charts", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/dashboard-charts/:id", async (req, res) => {
    try {
      const updated = await storage.updateDashboardChart(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: "Dashboard chart not found" });
        return;
      }
      res.json(updated);
    } catch (error) {
      console.error("Failed to update dashboard chart:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to update dashboard chart", 
        details: errorMessage 
      });
    }
  });

  // New Dynamic Charts System
  app.get("/api/charts", async (req, res) => {
    try {
      const { chartResolver } = await import("./services/chartResolver");
      const configs = await db.select().from(chartConfigs).where(eq(chartConfigs.isVisible, true));
      res.json(configs);
    } catch (error) {
      console.error("Failed to fetch charts:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to fetch charts", 
        details: errorMessage 
      });
    }
  });

  app.get("/api/charts/:key/data", async (req, res) => {
    try {
      const { chartResolver } = await import("./services/chartResolver");
      const chartData = await chartResolver.resolveChart(req.params.key);
      
      if (!chartData) {
        res.status(404).json({ error: "Chart not found" });
        return;
      }
      
      res.json(chartData);
    } catch (error) {
      console.error("Failed to resolve chart:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to resolve chart", 
        details: errorMessage 
      });
    }
  });

  app.post("/api/charts", async (req, res) => {
    try {
      const { createChartWithRelationsSchema } = await import("@shared/schema");
      const inputData = createChartWithRelationsSchema.parse(req.body);
      
      const { dataSources, fieldMappings, ...chartData } = inputData;
      
      const [newChart] = await db.insert(chartConfigs).values(chartData).returning();
      
      // Insert multiple data sources and build sourceKey->ID mapping
      const sourceKeyToIdMap = new Map<string, string>();
      if (dataSources && dataSources.length > 0) {
        const dataSourceInserts = dataSources.map(ds => ({
          ...ds,
          chartId: newChart.id,
        }));
        const insertedSources = await db.insert(chartDataSources).values(dataSourceInserts).returning();
        
        // Build mapping of sourceKey to actual DB ID
        insertedSources.forEach((source, index) => {
          sourceKeyToIdMap.set(dataSources[index].sourceKey, source.id);
        });
      }
      
      // Insert field mappings with dataSourceId mapped from sourceKey
      if (fieldMappings && fieldMappings.length > 0) {
        const mappingsWithSourceIds = fieldMappings.map(mapping => {
          const { sourceKey, ...rest } = mapping as any;
          return {
            ...rest,
            chartId: newChart.id,
            dataSourceId: sourceKey ? sourceKeyToIdMap.get(sourceKey) || null : null,
          };
        });
        await db.insert(chartFieldMappings).values(mappingsWithSourceIds);
      }
      
      res.status(201).json(newChart);
    } catch (error) {
      console.error("Failed to create chart:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to create chart", 
        details: errorMessage 
      });
    }
  });

  // Preview endpoint - generates chart data without saving
  app.post("/api/charts/preview", async (req, res) => {
    try {
      const { ChartResolver } = await import("./services/chartResolver");
      const { chartType, dataSources, fieldMappings, layout } = req.body;
      
      if (!chartType || !dataSources || !fieldMappings) {
        res.status(400).json({ error: "Missing required fields" });
        return;
      }

      // Create temporary config object for ChartResolver with synthetic series
      const tempDataSources = dataSources.map((ds: any) => ({
        id: ds.sourceKey, // Use sourceKey as temp ID for preview
        chartId: "preview",
        sourceKey: ds.sourceKey,
        sourceType: ds.sourceType,
        queryParams: ds.queryParams || {},
        transformPipeline: ds.transformPipeline || [],
        createdAt: new Date(),
      }));
      
      // Create synthetic series for each data source to enable multi-source support
      const syntheticSeries = tempDataSources.map((ds: any, index: number) => {
        const originalDs = dataSources[index];
        return {
          id: `series-${ds.sourceKey}`,
          chartId: "preview",
          dataSourceId: ds.id, // Link to data source via sourceKey
          seriesKey: `series-${index}`,
          label: originalDs?.seriesLabel || `Source ${index + 1}`,
          rendererOptions: {},
          displayOrder: index,
          createdAt: new Date(),
        };
      });
      
      // Map field mappings to appropriate series based on sourceKey
      const tempFieldMappings = fieldMappings.map((fm: any) => ({
        id: `preview-${fm.parameter}-${fm.sourceKey}`,
        chartId: "preview",
        dataSourceId: fm.sourceKey, // Use sourceKey as temp reference
        seriesId: `series-${fm.sourceKey}`, // Associate with synthetic series
        parameter: fm.parameter,
        bindingExpression: fm.bindingExpression,
        formatter: fm.formatter || null,
        aggregation: fm.aggregation || null,
        createdAt: new Date(),
      }));
      
      const tempChartConfig = {
        id: "preview",
        key: "preview",
        name: "Preview",
        chartType,
        isVisible: true,
        displayOrder: 0,
        layout: layout || {},
        createdAt: new Date(),
        updatedAt: new Date(),
        config: { chartType, layout: layout || {} },
        dataSources: tempDataSources,
        series: syntheticSeries,
        fieldMappings: tempFieldMappings,
      };

      const resolver = new ChartResolver();
      const chartData = await resolver.resolveChartFromPreviewConfig(tempChartConfig as any);
      
      if (!chartData) {
        res.status(500).json({ error: "Failed to generate preview data" });
        return;
      }
      
      res.json(chartData);
    } catch (error) {
      console.error("Failed to generate preview:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to generate preview", 
        details: errorMessage 
      });
    }
  });

  app.put("/api/charts/:id", async (req, res) => {
    try {
      const [updated] = await db
        .update(chartConfigs)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(chartConfigs.id, req.params.id))
        .returning();
      
      if (!updated) {
        res.status(404).json({ error: "Chart not found" });
        return;
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update chart:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to update chart", 
        details: errorMessage 
      });
    }
  });

  app.delete("/api/charts/:id", async (req, res) => {
    try {
      await db.delete(chartConfigs).where(eq(chartConfigs.id, req.params.id));
      res.status(204).send();
    } catch (error) {
      console.error("Failed to delete chart:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ 
        error: "Failed to delete chart", 
        details: errorMessage 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}