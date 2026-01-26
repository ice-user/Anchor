import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import bcrypt from "bcrypt";
import { 
  users, quizResults, courses, userProgress, courseSessions, enrollments, classSchedules,
  type User,
  type QuizResult, type CreateQuizResult,
  type Course, type CreateCourse,
  type UserProgress, type CourseSession, type CreateCourseSession,
  type Enrollment, type CreateEnrollment,
  type ClassSchedule, type CreateClassSchedule
} from "@shared/schema";

export interface IStorage {
  // User
  getUserById(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(username: string, password: string): Promise<User>;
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

  // Course Sessions
  getCourseSessions(courseId: number): Promise<CourseSession[]>;
  createCourseSession(session: CreateCourseSession): Promise<CourseSession>;
  
  // Enrollments
  enrollStudent(enrollment: CreateEnrollment): Promise<Enrollment>;
  getStudentEnrollments(studentId: number): Promise<Enrollment[]>;
  getCourseEnrollments(courseId: number): Promise<Enrollment[]>;
  getEnrollment(studentId: number, courseId: number): Promise<Enrollment | undefined>;
  approveEnrollment(enrollmentId: number): Promise<Enrollment>;
  rejectEnrollment(enrollmentId: number): Promise<Enrollment>;
  
  // Class Schedules
  getClassSchedules(courseId: number): Promise<ClassSchedule[]>;
  getClassSchedule(id: number): Promise<ClassSchedule | undefined>;
  createClassSchedule(schedule: CreateClassSchedule): Promise<ClassSchedule>;
  updateClassSchedule(id: number, data: Partial<CreateClassSchedule>): Promise<ClassSchedule>;
  cancelClassSchedule(id: number): Promise<ClassSchedule>;
  getStudentClassSchedules(studentId: number): Promise<(ClassSchedule & { courseName: string })[]>;
  
  // Teacher courses
  getTeacherCourses(teacherId: number): Promise<Course[]>;
  updateCourse(courseId: number, data: Partial<CreateCourse>): Promise<Course>;
  deleteCourse(courseId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(username: string, password: string): Promise<User> {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [user] = await db.insert(users).values({ username, password: hashedPassword, role: "user" }).returning();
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
    const quizData = {
      ...result,
      traits: result.traits ? Array.from(result.traits) : null
    } as any;
    const [newResult] = await db.insert(quizResults).values(quizData).returning();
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
    const courseData = { 
      ...course, 
      recommendedFor: course.recommendedFor ? Array.from(course.recommendedFor) : null 
    } as any;
    const [newCourse] = await db.insert(courses).values(courseData).returning();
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

  async getCourseSessions(courseId: number): Promise<CourseSession[]> {
    return await db.select().from(courseSessions).where(eq(courseSessions.courseId, courseId)).orderBy(desc(courseSessions.scheduledAt));
  }

  async createCourseSession(session: CreateCourseSession): Promise<CourseSession> {
    const [newSession] = await db.insert(courseSessions).values(session).returning();
    return newSession;
  }

  // ===== ENROLLMENTS =====
  async enrollStudent(enrollment: CreateEnrollment): Promise<Enrollment> {
    const [newEnrollment] = await db.insert(enrollments).values(enrollment).returning();
    return newEnrollment;
  }

  async getStudentEnrollments(studentId: number): Promise<Enrollment[]> {
    return await db.select().from(enrollments).where(eq(enrollments.studentId, studentId));
  }

  async getCourseEnrollments(courseId: number): Promise<Enrollment[]> {
    return await db.select().from(enrollments).where(eq(enrollments.courseId, courseId));
  }

  async getEnrollment(studentId: number, courseId: number): Promise<Enrollment | undefined> {
    const [enrollment] = await db.select()
      .from(enrollments)
      .where(and(eq(enrollments.studentId, studentId), eq(enrollments.courseId, courseId)));
    return enrollment;
  }

  async approveEnrollment(enrollmentId: number): Promise<Enrollment> {
    const [updated] = await db.update(enrollments)
      .set({ status: "approved" })
      .where(eq(enrollments.id, enrollmentId))
      .returning();
    return updated;
  }

  async rejectEnrollment(enrollmentId: number): Promise<Enrollment> {
    const [updated] = await db.update(enrollments)
      .set({ status: "rejected" })
      .where(eq(enrollments.id, enrollmentId))
      .returning();
    return updated;
  }

  // ===== CLASS SCHEDULES =====
  async getClassSchedules(courseId: number): Promise<ClassSchedule[]> {
    return await db.select()
      .from(classSchedules)
      .where(eq(classSchedules.courseId, courseId))
      .orderBy(classSchedules.startTime);
  }

  async getClassSchedule(id: number): Promise<ClassSchedule | undefined> {
    const [schedule] = await db.select().from(classSchedules).where(eq(classSchedules.id, id));
    return schedule;
  }

  async createClassSchedule(schedule: CreateClassSchedule): Promise<ClassSchedule> {
    const [newSchedule] = await db.insert(classSchedules).values(schedule).returning();
    return newSchedule;
  }

  async updateClassSchedule(id: number, data: Partial<CreateClassSchedule>): Promise<ClassSchedule> {
    const [updated] = await db.update(classSchedules)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(classSchedules.id, id))
      .returning();
    return updated;
  }

  async cancelClassSchedule(id: number): Promise<ClassSchedule> {
    const [updated] = await db.update(classSchedules)
      .set({ isCanceled: true, canceledAt: new Date(), updatedAt: new Date() })
      .where(eq(classSchedules.id, id))
      .returning();
    return updated;
  }

  async getStudentClassSchedules(studentId: number): Promise<(ClassSchedule & { courseName: string })[]> {
    // Get all enrollments for the student
    const studentEnrollments = await this.getStudentEnrollments(studentId);
    
    if (studentEnrollments.length === 0) {
      return [];
    }

    const courseIds = studentEnrollments.map(e => e.courseId);
    
    // Get all class schedules for those courses
    const schedules = await db.select({
      id: classSchedules.id,
      courseId: classSchedules.courseId,
      title: classSchedules.title,
      description: classSchedules.description,
      startTime: classSchedules.startTime,
      endTime: classSchedules.endTime,
      timeZone: classSchedules.timeZone,
      meetingPlatform: classSchedules.meetingPlatform,
      meetingUrl: classSchedules.meetingUrl,
      isRecurring: classSchedules.isRecurring,
      recurringPattern: classSchedules.recurringPattern,
      isCanceled: classSchedules.isCanceled,
      canceledAt: classSchedules.canceledAt,
      createdAt: classSchedules.createdAt,
      updatedAt: classSchedules.updatedAt,
      courseName: courses.title,
    })
    .from(classSchedules)
    .innerJoin(courses, eq(classSchedules.courseId, courses.id))
    .where(and(
      eq(classSchedules.isCanceled, false),
      // Check if courseId is in the list of enrolled courses
    ));

    return schedules.filter(s => courseIds.includes(s.courseId)) as any;
  }

  // ===== TEACHER COURSES =====
  async getTeacherCourses(teacherId: number): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.creatorId, teacherId));
  }

  async updateCourse(courseId: number, data: Partial<CreateCourse>): Promise<Course> {
    const updateData = data as any;
    if (updateData.recommendedFor) {
      updateData.recommendedFor = Array.from(updateData.recommendedFor);
    }
    const [updated] = await db.update(courses)
      .set(updateData)
      .where(eq(courses.id, courseId))
      .returning();
    return updated;
  }

  async deleteCourse(courseId: number): Promise<void> {
    await db.delete(courses).where(eq(courses.id, courseId));
  }
}

export const storage = new DatabaseStorage();
