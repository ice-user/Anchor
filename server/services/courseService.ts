// Assume this file is server/services/courseService.ts
import { db } from '../db'; // Your Drizzle instance from server/db.ts
import { courses as courseSchema, insertCourseSchema, CreateCourse, Course } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Function to get all courses. Can be filtered by role if needed.
export const getAllCourses = async (): Promise<Course[]> => {
  // Fetch all courses. You might add filtering logic here based on user role if needed.
  return db.query.courses.findMany({
    // orderBy: [desc(courseSchema.createdAt)] // Example: order by creation date
  });
};

// Function to get a single course by its ID.
export const getCourseById = async (id: number): Promise<Course | undefined> => {
  return db.query.courses.findFirst({
    where: eq(courseSchema.id, id),
  });
};

// Function to create a new course. Requires creatorId.
export const createCourse = async (courseData: CreateCourse, creatorId: number): Promise<Course> => {
  // Ensure creatorId is included, as it's required by the schema
  const newCourseData = { 
    ...courseData, 
    creatorId: creatorId,
    recommendedFor: courseData.recommendedFor ? Array.from(courseData.recommendedFor) : null
  } as any;
  const result = await db.insert(courseSchema).values(newCourseData).returning();
  return result[0]; // Drizzle's returning() returns an array, so we take the first element.
};

// Function to update an existing course.
export const updateCourse = async (id: number, courseData: Partial<CreateCourse>, userId: number): Promise<Course | undefined> => {
  // Optional: Add permission check here to ensure userId is the creator or an admin
  // For now, relying on middleware for role checks and assuming creatorId is managed
  // If a course requires the creatorId to be set, you might need to fetch it first.
  // For simplicity, we'll allow updates if the course exists and the user has permission (handled by middleware).

  const updateData = courseData as any;
  if (updateData.recommendedFor) {
    updateData.recommendedFor = Array.from(updateData.recommendedFor);
  }

  const result = await db.update(courseSchema)
    .set(updateData)
    .where(eq(courseSchema.id, id))
    .returning();
  return result[0];
};

// Function to delete a course.
export const deleteCourse = async (id: number, userId: number): Promise<void> => {
  // Optional: Add permission check here similar to updateCourse

  await db.delete(courseSchema)
    .where(eq(courseSchema.id, id));
};
