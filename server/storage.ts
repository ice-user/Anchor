import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import { 
  users, quizResults, courses, userProgress, liveSessions,
  type User, type InsertUser,
  type QuizResult, type CreateQuizResult,
  type Course, type CreateCourse,
  type UserProgress, type LiveSession, type CreateLiveSession
} from "@shared/schema";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getOrCreateUser(username: string): Promise<User>;
  updateUserRole(userId: number, role: string): Promise<User>;
  
  // Quiz
  createQuizResult(result: CreateQuizResult): Promise<QuizResult>;
  getLastQuizResult(userId: number): Promise<QuizResult | undefined>;
  
  // Courses
  getCourses(): Promise<Course[]>;
  getCourse(id: number): Promise<Course | undefined>;
  createCourse(course: CreateCourse): Promise<Course>;
  
  // Progress
  getUserProgress(userId: number, courseId: number): Promise<UserProgress | undefined>;
  getAllUserProgress(userId: number): Promise<UserProgress[]>;
  updateUserProgress(userId: number, courseId: number, completedModules: number): Promise<UserProgress>;

  // Live Sessions
  getLiveSessions(): Promise<LiveSession[]>;
  createLiveSession(session: CreateLiveSession): Promise<LiveSession>;
  toggleLiveSession(id: number): Promise<LiveSession | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getOrCreateUser(username: string): Promise<User> {
    const [existing] = await db.select().from(users).where(eq(users.username, username));
    if (existing) return existing;
    
    const [user] = await db.insert(users).values({ username, role: "user" }).returning();
    return user;
  }

  async updateUserRole(userId: number, role: string): Promise<User> {
    const [updated] = await db.update(users)
      .set({ role })
      .where(eq(users.id, userId))
      .returning();
    return updated;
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

  async createCourse(course: CreateCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async getUserProgress(userId: number, courseId: number): Promise<UserProgress | undefined> {
    const [progress] = await db.select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.courseId, courseId)));
    return progress;
  }

  async getAllUserProgress(userId: number): Promise<UserProgress[]> {
     return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async updateUserProgress(userId: number, courseId: number, completedModules: number): Promise<UserProgress> {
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

  async getLiveSessions(): Promise<LiveSession[]> {
    return await db.select().from(liveSessions).orderBy(desc(liveSessions.scheduledAt));
  }

  async createLiveSession(session: CreateLiveSession): Promise<LiveSession> {
    const [newSession] = await db.insert(liveSessions).values(session).returning();
    return newSession;
  }

  async toggleLiveSession(id: number): Promise<LiveSession | undefined> {
    const [current] = await db.select().from(liveSessions).where(eq(liveSessions.id, id));
    if (!current) return undefined;

    const [updated] = await db.update(liveSessions)
      .set({ isLive: !current.isLive })
      .where(eq(liveSessions.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
