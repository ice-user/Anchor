import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import passport from "passport";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { and } from "drizzle-orm"; // Need this if using explicit drizzle queries here, but we use storage
import { registerTeacherRoutes } from "./routes/teacherRoutes";
import { registerEnrollmentRoutes } from "./routes/enrollmentRoutes";

// Helper to calculate personality from answers
const personalityTypes = {
    ISTJ: { type: "The Inspector", description: "Practical and fact-minded individuals, whose reliability cannot be doubted." },
    ISFJ: { type: "The Protector", description: "Very dedicated and warm protectors, always ready to defend their loved ones." },
    INFJ: { type: "The Advocate", description: "Quiet and mystical, yet very inspiring and tireless idealists." },
    INTJ: { type: "The Architect", description: "Imaginative and strategic thinkers, with a plan for everything." },
    ISTP: { type: "The Crafter", description: "Bold and practical experimenters, masters of all kinds of tools." },
    ISFP: { type: "The Artist", description: "Flexible and charming artists, always ready to explore and experience something new." },
    INFP: { type: "The Mediator", description: "Poetic, kind and altruistic people, always eager to help a good cause." },
    INTP: { type: "The Thinker", description: "Innovative inventors with an unquenchable thirst for knowledge." },
    ESTP: { type: "The Persuader", description: "Smart, energetic and very perceptive people, who truly enjoy living on the edge." },
    ESFP: { type: "The Entertainer", description: "Spontaneous, energetic and enthusiastic people – life is never boring around them." },
    ENFP: { type: "The Champion", description: "Enthusiastic, creative and sociable free spirits, who can always find a reason to smile." },
    ENTP: { type: "The Debater", description: "Smart and curious thinkers who cannot resist an intellectual challenge." },
    ESTJ: { type: "The Director", description: "Excellent administrators, unsurpassed at managing things – or people." },
    ESFJ: { type: "The Caregiver", description: "Extraordinarily caring, social and popular people, always eager to help." },
    ENFJ: { type: "The Protagonist", description: "Charismatic and inspiring leaders, able to mesmerize their listeners." },
    ENTJ: { type: "The Commander", description: "Bold, imaginative and strong-willed leaders, always finding a way – or making one." },
};

function calculatePersonality(answers: string[]): { type: string; description: string; traits: string[] } {
  const counts: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  answers.forEach((answer) => {
    if (answer in counts) {
      counts[answer]++;
    }
  });

  const personalityCode = [
    counts.E > counts.I ? "E" : "I",
    counts.S > counts.N ? "S" : "N",
    counts.T > counts.F ? "T" : "F",
    counts.J > counts.P ? "J" : "P",
  ].join("");

  const personality = personalityTypes[personalityCode as keyof typeof personalityTypes];

  // Simple trait mapping for now
  const traits = personalityCode.split('');

  return { ...personality, traits };
}

// Seed function
async function seedDatabase() {
  const courses = await storage.getCourses();
  if (courses.length > 0) return;

  const { db } = await import("./db");
  const { courses: coursesTable, users } = await import("@shared/schema");

  // 1️⃣ Ensure a creator user exists
  const hashedPassword = await bcrypt.hash("password", 10);
  const [creator] = await db
    .insert(users)
    .values({
      username: "admin",
      password: hashedPassword,
      role: "admin",
    })
    .returning();

  if (!creator) {
    throw new Error("Failed to create or fetch seed user");
  }

  // 2️⃣ Seed courses with creatorId
  const seedCourses = [
    {
      title: "Introduction to Psychology",
      description: "Understand the basics of human behavior.",
      totalModules: 5,
      thumbnailUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c",
      creatorId: creator.id,
      recommendedFor: ["INFJ", "INFP", "ENFJ", "ENFP"],
    },
    {
      title: "Advanced React Patterns",
      description: "Master modern React development.",
      totalModules: 8,
      thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee",
      creatorId: creator.id,
      recommendedFor: ["INTJ", "INTP", "ISTJ", "ISTP"],
    },
    {
      title: "Data Science Fundamentals",
      description: "Learn to analyze and visualize data.",
      totalModules: 12,
      thumbnailUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
      creatorId: creator.id,
      recommendedFor: ["INTJ", "INTP", "ESTJ", "ISTJ"],
    },
  ];

  await db.insert(coursesTable).values(seedCourses);
}


export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Auth routes
  app.post(api.register.path, async (req, res, next) => {
    try {
      const { username, password } = api.register.input.parse(req.body);
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        return res.status(409).json({ message: "User already exists" });
      }
      const user = await storage.createUser(username, password);
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (err) {
      next(err);
    }
  });

  app.post(api.login.path, passport.authenticate("local"), (req, res) => {
    res.json(req.user);
  });

  app.post(api.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.status(204).send();
    });
  });

  // Middleware to protect routes
  const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Not authenticated" });
  };
  
  // Seed data
  await seedDatabase();

  app.get(api.me.path, isAuthenticated, async (req, res) => {
    res.json(req.user);
  });

  app.patch(api.updateRole.path, isAuthenticated, async (req, res) => {
    const { role } = api.updateRole.input.parse(req.body);
    const updated = await storage.updateUserRole((req.user as any).id, role);
    res.json(updated);
  });

  // Quiz Routes
  app.post(api.quiz.submit.path, isAuthenticated, async (req, res) => {
    try {
      const { answers } = api.quiz.submit.input.parse(req.body);
      
      const { type, description, traits } = calculatePersonality(answers);
      
      const result = await storage.createQuizResult({
        userId: (req.user as any).id,
        personalityType: type,
        description,
        traits: traits as any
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

  app.get(api.quiz.getLastResult.path, isAuthenticated, async (req, res) => {
    const result = await storage.getLastQuizResult((req.user as any).id);
    res.json(result || null);
  });

  // Course Routes
  app.get(api.courses.list.path, isAuthenticated, async (req, res) => {
    let allCourses = await storage.getCourses();
    const progressList = await storage.getAllUserProgress((req.user as any).id);
    const quizResult = await storage.getLastQuizResult((req.user as any).id);

    if (quizResult?.personalityType) {
      allCourses = allCourses.filter(course => 
        course.recommendedFor?.includes(quizResult.personalityType)
      );
    }
    
    // Merge progress
    const response = allCourses.map(course => {
      const prog = progressList.find(p => p.courseId === course.id);
      return {
        ...course,
        progress: prog ? prog.completedModules : 0,
        isCompleted: prog ? prog.isCompleted : false
      };
    });
    
    res.json(response);
  });

  app.post(api.courses.create.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    if (user?.role !== "admin" && user?.role !== "creator") {
      return res.status(403).json({ message: "Only creators can add courses" });
    }
    const input = api.courses.create.input.parse(req.body);
    const course = await storage.createCourse({ ...input, creatorId: user.id });
    res.status(201).json(course);
  });

  app.post(api.courses.updateProgress.path, isAuthenticated, async (req, res) => {
    const courseId = Number(req.params.id);
    const { completedModules } = api.courses.updateProgress.input.parse(req.body);
    
    const course = await storage.getCourse(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const updated = await storage.updateUserProgress((req.user as any).id, courseId, completedModules);
    res.json(updated);
  });

  // Course Session Routes
  app.get(api.courseSessions.list.path, isAuthenticated, async (req, res) => {
    const courseId = Number(req.params.courseId);
    const sessions = await storage.getCourseSessions(courseId);
    res.json(sessions);
  });

  app.post(api.courseSessions.create.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    if (user?.role !== "admin" && user?.role !== "creator") {
      return res.status(403).json({ message: "Only creators can schedule sessions" });
    }
    const courseId = Number(req.params.courseId);
    const input = api.courseSessions.create.input.parse(req.body);
    const session = await storage.createCourseSession({
      ...input,
      scheduledAt: new Date(input.scheduledAt),
      courseId
    });
    res.status(201).json(session);
  });

  // Register teacher and enrollment routes
  await registerTeacherRoutes(app);
  await registerEnrollmentRoutes(app);

  return httpServer;
}
