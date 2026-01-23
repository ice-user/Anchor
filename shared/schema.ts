import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"), // "user", "admin", "creator"
});

export const quizResults = pgTable("quiz_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  personalityType: text("personality_type").notNull(),
  traits: jsonb("traits").$type<string[]>(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  totalModules: integer("total_modules").notNull().default(10),
  creatorId: integer("creator_id").notNull(),
  recommendedFor: jsonb("recommended_for").$type<string[]>(),
});

export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  courseId: integer("course_id").notNull(),
  completedModules: integer("completed_modules").notNull().default(0),
  isCompleted: boolean("is_completed").default(false),
});

export const courseSessions = pgTable("course_sessions", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  scheduledAt: timestamp("scheduled_at").notNull(),
  meetingUrl: text("meeting_url"),
});

export const insertUserSchema = createInsertSchema(users);
export const insertQuizResultSchema = createInsertSchema(quizResults).omit({ id: true, createdAt: true });
export const insertCourseSchema = createInsertSchema(courses).omit({ id: true });
export const insertProgressSchema = createInsertSchema(userProgress).omit({ id: true });
export const insertCourseSessionSchema = createInsertSchema(courseSessions).omit({ id: true });

export type User = typeof users.$inferSelect;
export type QuizResult = typeof quizResults.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type CourseSession = typeof courseSessions.$inferSelect;

export type CreateQuizResult = z.infer<typeof insertQuizResultSchema>;
export type UpdateProgress = z.infer<typeof insertProgressSchema>;
export type CreateCourse = z.infer<typeof insertCourseSchema>;
export type CreateCourseSession = z.infer<typeof insertCourseSessionSchema>;
