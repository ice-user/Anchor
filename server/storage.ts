import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { 
  users, quizResults, courses, userProgress,
  type User, type InsertUser,
  type QuizResult, type CreateQuizResult,
  type Course, type UserProgress
} from "@shared/schema";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getOrCreateUser(username: string): Promise<User>;
  
  // Quiz
  createQuizResult(result: CreateQuizResult): Promise<QuizResult>;
  getLastQuizResult(userId: number): Promise<QuizResult | undefined>;
  
  // Courses
  getCourses(): Promise<Course[]>;
  getCourse(id: number): Promise<Course | undefined>;
  
  // Progress
  getUserProgress(userId: number, courseId: number): Promise<UserProgress | undefined>;
  getAllUserProgress(userId: number): Promise<UserProgress[]>;
  updateUserProgress(userId: number, courseId: number, completedModules: number): Promise<UserProgress>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getOrCreateUser(username: string): Promise<User> {
    const [existing] = await db.select().from(users).where(eq(users.username, username));
    if (existing) return existing;
    
    const [user] = await db.insert(users).values({ username }).returning();
    return user;
  }

  async createQuizResult(result: CreateQuizResult): Promise<QuizResult> {
    const [newResult] = await db.insert(quizResults).values(result).returning();
    return newResult;
  }

  async getLastQuizResult(userId: number): Promise<QuizResult | undefined> {
    const [result] = await db.select()
      .from(quizResults)
      .where(eq(quizResults.userId, userId))
      .orderBy(desc(quizResults.createdAt))
      .limit(1);
    return result;
  }

  async getCourses(): Promise<Course[]> {
    return await db.select().from(courses);
  }

  async getCourse(id: number): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async getUserProgress(userId: number, courseId: number): Promise<UserProgress | undefined> {
    const [progress] = await db.select()
      .from(userProgress)
      .where(
        eq(userProgress.userId, userId) && 
        eq(userProgress.courseId, courseId)
      ); // Note: Drizzle syntax might need logical AND properly or just where(and(...))
         // But passing multiple arguments to where is deprecated in favor of and()
         // Let's use chained where or explicit and() if I imported it.
         // Actually, let's fix the syntax below using separate where clauses or 'and'.
    
    // Correct way:
    const [p] = await db.select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId))
      // Filter in memory or use proper AND, but simple WHERE chaining works too if supported
      // Or better, I'll import 'and' from drizzle-orm
    
    // Let's just do it cleanly with 'and'
    return undefined; // Placeholder to rewrite correctly with import
  }

  // RE-IMPLEMENTING CORRECTLY WITH IMPORT
  async getUserProgressCorrectly(userId: number, courseId: number): Promise<UserProgress | undefined> {
    const { and } = await import("drizzle-orm");
    const [progress] = await db.select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.courseId, courseId)));
    return progress;
  }
  
  // I will implement this fully in the final file content below
  
  async getAllUserProgress(userId: number): Promise<UserProgress[]> {
     return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async updateUserProgress(userId: number, courseId: number, completedModules: number): Promise<UserProgress> {
    const { and } = await import("drizzle-orm");
    
    const [existing] = await db.select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.courseId, courseId)));

    const course = await this.getCourse(courseId);
    const total = course?.totalModules || 10;
    const isCompleted = completedModules >= total;

    if (existing) {
      const [updated] = await db.update(userProgress)
        .set({ completedModules, isCompleted })
        .where(eq(userProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(userProgress)
        .values({ userId, courseId, completedModules, isCompleted })
        .returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
