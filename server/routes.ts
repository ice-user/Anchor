import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { and } from "drizzle-orm"; // Need this if using explicit drizzle queries here, but we use storage

// Helper to calculate personality from answers
function calculatePersonality(answers: string[]): { type: string; description: string; traits: string[] } {
  // Simple deterministic logic for demo
  const traits = ["Analytical", "Creative", "Pragmatic"];
  // Just pick one based on length or random for now, or something simple
  const types = [
    { type: "The Architect", description: "You love structure and logic.", traits: ["Logical", "Organized", "Detail-oriented"] },
    { type: "The Dreamer", description: "You are imaginative and idealistic.", traits: ["Creative", "Empathetic", "Visionary"] },
    { type: "The Doer", description: "You focus on action and results.", traits: ["Active", "Practical", "Results-driven"] }
  ];
  
  const index = answers.length % types.length;
  return types[index];
}

// Seed function
async function seedDatabase() {
  const courses = await storage.getCourses();
  if (courses.length > 0) return;

  const { db } = await import("./db");
  const { courses: coursesTable, users } = await import("@shared/schema");

  // 1️⃣ Ensure a creator user exists
  const [creator] = await db
    .insert(users)
    .values({
      username: "admin",
      name: "Admin",
      email: "admin@example.com",
      role: "user",
    })
    .onConflictDoNothing({ target: users.email })
    .returning();

  // If user already existed, fetch it
  const creatorUser =
    creator ??
    (await db.select().from(users).where(eq(users.email, "admin@example.com")))[0];

  if (!creatorUser) {
    throw new Error("Failed to create or fetch seed user");
  }

  // 2️⃣ Seed courses with creatorId
  const seedCourses = [
    {
      title: "Introduction to Psychology",
      description: "Understand the basics of human behavior.",
      totalModules: 5,
      thumbnailUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c",
      creatorId: creatorUser.id,
    },
    {
      title: "Advanced React Patterns",
      description: "Master modern React development.",
      totalModules: 8,
      thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee",
      creatorId: creatorUser.id,
    },
    {
      title: "Data Science Fundamentals",
      description: "Learn to analyze and visualize data.",
      totalModules: 12,
      thumbnailUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
      creatorId: creatorUser.id,
    },
  ];

  await db.insert(coursesTable).values(seedCourses);
}


export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Hardcoded user ID for demo
  const DEMO_USER_ID = 1;

  // Ensure demo user exists
  await storage.getOrCreateUser("demo_user");
  
  // Seed data
  await seedDatabase();

  app.get(api.me.path, async (req, res) => {
    const user = await storage.getUser(DEMO_USER_ID);
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    res.json(user);
  });

  app.patch(api.updateRole.path, async (req, res) => {
    const { role } = api.updateRole.input.parse(req.body);
    const updated = await storage.updateUserRole(DEMO_USER_ID, role);
    res.json(updated);
  });

  // Quiz Routes
  app.post(api.quiz.submit.path, async (req, res) => {
    try {
      const { answers } = api.quiz.submit.input.parse(req.body);
      
      const { type, description, traits } = calculatePersonality(answers);
      
      const result = await storage.createQuizResult({
        userId: DEMO_USER_ID,
        personalityType: type,
        description,
        traits
      });
      
      res.status(201).json(result);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.quiz.getLastResult.path, async (req, res) => {
    const result = await storage.getLastQuizResult(DEMO_USER_ID);
    res.json(result || null);
  });

  // Course Routes
  app.get(api.courses.list.path, async (req, res) => {
    const courses = await storage.getCourses();
    const progressList = await storage.getAllUserProgress(DEMO_USER_ID);
    
    // Merge progress
    const response = courses.map(course => {
      const prog = progressList.find(p => p.courseId === course.id);
      return {
        ...course,
        progress: prog ? prog.completedModules : 0,
        isCompleted: prog ? prog.isCompleted : false
      };
    });
    
    res.json(response);
  });

  app.post(api.courses.create.path, async (req, res) => {
    const user = await storage.getUser(DEMO_USER_ID);
    if (user?.role !== "admin" && user?.role !== "creator") {
      return res.status(403).json({ message: "Only creators can add courses" });
    }
    const input = api.courses.create.input.parse(req.body);
    const course = await storage.createCourse({ ...input, creatorId: DEMO_USER_ID });
    res.status(201).json(course);
  });

  app.post(api.courses.updateProgress.path, async (req, res) => {
    const courseId = Number(req.params.id);
    const { completedModules } = api.courses.updateProgress.input.parse(req.body);
    
    const course = await storage.getCourse(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const updated = await storage.updateUserProgress(DEMO_USER_ID, courseId, completedModules);
    res.json(updated);
  });

  // Live Session Routes
  app.get(api.liveSessions.list.path, async (req, res) => {
    const sessions = await storage.getLiveSessions();
    res.json(sessions);
  });

  app.post(api.liveSessions.create.path, async (req, res) => {
    const user = await storage.getUser(DEMO_USER_ID);
    if (user?.role !== "admin" && user?.role !== "creator") {
      return res.status(403).json({ message: "Only creators can schedule sessions" });
    }
    const input = api.liveSessions.create.input.parse(req.body);
    const session = await storage.createLiveSession({
      ...input,
      scheduledAt: new Date(input.scheduledAt),
      creatorId: DEMO_USER_ID
    });
    res.status(201).json(session);
  });

  app.patch(api.liveSessions.toggleLive.path, async (req, res) => {
    const id = Number(req.params.id);
    const session = await storage.toggleLiveSession(id);
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json(session);
  });

  return httpServer;
}
