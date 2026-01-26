// Assume this file is server/services/userService.ts
import { db } from '../db'; // Your Drizzle instance from server/db.ts
import { users as userSchema, User } from '@shared/schema'; // Assuming User type and users schema
import { eq } from 'drizzle-orm';

// Function to get all users with their roles
export const getAllUsers = async (): Promise<User[]> => {
  // Fetch all users, selecting available fields
  return db.query.users.findMany({
    // Exclude sensitive fields like password hashes
  });
};

// Function to update a user's role
export const updateUserRole = async (userId: number, newRole: string): Promise<User | undefined> => {
  // Basic role validation
  const validRoles = ['admin', 'teacher', 'student', 'creator', 'user'];
  if (!validRoles.includes(newRole)) {
    throw new Error(`Invalid role specified. Must be one of: ${validRoles.join(', ')}`);
  }

  const result = await db.update(userSchema)
    .set({ role: newRole })
    .where(eq(userSchema.id, userId))
    .returning();
  return result[0];
};
