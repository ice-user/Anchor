// Assume this file is server/services/userService.ts
import { db } from '../db'; // Your Drizzle instance from server/db.ts
import { users as userSchema, User } from '@shared/schema'; // Assuming User type and users schema
import { eq } from 'drizzle-orm';
import { SQL } from 'drizzle-orm/pg-core'; // For potential complex queries if needed

// Function to get all users with their roles
export const getAllUsers = async (): Promise<User[]> => {
  // Fetch all users, selecting essential fields like id, username, email, role, name
  return db.query.users.findMany({
    columns: {
      id: true,
      username: true,
      email: true,
      role: true,
      name: true,
    },
    // Optionally, you might exclude sensitive fields like password hashes if any
  });
};

// Function to update a user's role
export const updateUserRole = async (userId: number, newRole: string): Promise<User | undefined> => {
  // Basic role validation
  const validRoles = ['admin', 'teacher', 'student'];
  if (!validRoles.includes(newRole)) {
    throw new Error(`Invalid role specified. Must be one of: ${validRoles.join(', ')}`);
  }

  const result = await db.update(userSchema)
    .set({ role: newRole })
    .where(eq(userSchema.id, userId))
    .returning({
      id: userSchema.id,
      username: userSchema.username,
      email: userSchema.email,
      role: userSchema.role,
      name: userSchema.name,
    });
  return result[0];
};
