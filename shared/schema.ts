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
  creatorId: integer("creator_id").notNull(), // Teachers create courses
  teacherId: integer("teacher_id"), // New explicit teacher reference
  recommendedFor: jsonb("recommended_for").$type<string[]>(),
  courseCode: text("course_code").unique(), // For enrollment codes
  requiresApproval: boolean("requires_approval").default(false), // Teacher approval required
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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

// New tables for course enrollment and class scheduling
export const enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  courseId: integer("course_id").notNull(),
  status: text("status").notNull().default("pending"), // "pending", "approved", "rejected"
  enrollmentCode: text("enrollment_code"),
  email: text("email").notNull(),
  enrolledAt: timestamp("enrolled_at").defaultNow(),
});

export const classSchedules = pgTable("class_schedules", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  timeZone: text("time_zone").notNull().default("UTC"),
  meetingPlatform: text("meeting_platform").notNull(), // "google_meet", "ms_teams", "zoom", "custom"
  meetingUrl: text("meeting_url").notNull(),
  isRecurring: boolean("is_recurring").default(false),
  recurringPattern: text("recurring_pattern"), // "weekly", "bi-weekly"
  isCanceled: boolean("is_canceled").default(false),
  canceledAt: timestamp("canceled_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Update courses table to ensure teacher_id reference

export const insertUserSchema = createInsertSchema(users);
export const insertQuizResultSchema = createInsertSchema(quizResults).omit({ id: true, createdAt: true });
export const insertCourseSchema = createInsertSchema(courses).omit({ id: true });
export const insertProgressSchema = createInsertSchema(userProgress).omit({ id: true });
export const insertCourseSessionSchema = createInsertSchema(courseSessions).omit({ id: true });
export const insertEnrollmentSchema = createInsertSchema(enrollments).omit({ id: true, enrolledAt: true });
export const insertClassScheduleSchema = createInsertSchema(classSchedules).omit({ id: true, createdAt: true, updatedAt: true });

export type User = typeof users.$inferSelect;
export type QuizResult = typeof quizResults.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type CourseSession = typeof courseSessions.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;
export type ClassSchedule = typeof classSchedules.$inferSelect;

export type CreateQuizResult = z.infer<typeof insertQuizResultSchema>;
export type UpdateProgress = z.infer<typeof insertProgressSchema>;
export type CreateCourse = z.infer<typeof insertCourseSchema>;
export type CreateCourseSession = z.infer<typeof insertCourseSessionSchema>;
export type CreateEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type CreateClassSchedule = z.infer<typeof insertClassScheduleSchema>;
