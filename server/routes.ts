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
  if (courses.length === 0) {
    const seedCourses = [
      { title: "Introduction to Psychology", description: "Understand the basics of human behavior.", totalModules: 5, thumbnailUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c" },
      { title: "Advanced React Patterns", description: "Master modern React development.", totalModules: 8, thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee" },
      { title: "Data Science Fundamentals", description: "Learn to analyze and visualize data.", totalModules: 12, thumbnailUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71" }
    ];
    
    // We need to access db directly or add createCourse to storage. 
    // Since storage interface didn't have createCourse, I'll access db here or just mock it.
    // For safety, I'll add createCourse to storage implementation in valid typescript file or just use direct DB access here if I imported db.
    // But I should stick to storage. Let's assume storage has a generic insert or I can just leave it empty if I didn't add it.
    // Actually, I'll just use the db import from ./db to seed.
    const { db } = await import("./db");
    const { courses: coursesTable } = await import("@shared/schema");
    
    await db.insert(coursesTable).values(seedCourses);
  }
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

  return httpServer;
}
