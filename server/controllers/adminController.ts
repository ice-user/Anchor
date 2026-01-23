// Assume this file is server/controllers/adminController.ts
import { Request, Response, NextFunction } from 'express';
import { api } from '@shared/routes'; // Your shared API route definitions
import { User } from '@shared/schema'; // User type
import * as userService from '../services/userService'; // Your user service functions

// Controller function to get all users
export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await userService.getAllUsers();
    res.json(users);
  } catch (error) {
    next(error); // Pass error to the Express error handling middleware
  }
};

// Controller function to update a user's role
export const updateUserRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const { role: newRole } = req.body; // Expecting { role: 'newRole' } in body

    if (isNaN(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format.' });
    }
    if (!newRole || typeof newRole !== 'string') {
      return res.status(400).json({ message: 'Role must be provided as a string.' });
    }

    // Optional: Prevent self-modification or critical role changes via UI unless explicitly intended
    // This check assumes req.user is populated by passport middleware
    // if (userId === (req.user as User).id && newRole !== (req.user as User).role) {
    //   return res.status(403).json({ message: 'Cannot change your own role directly through this endpoint.' });
    // }

    const updatedUser = await userService.updateUserRole(userId, newRole);
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(updatedUser);
  } catch (error: any) {
    if (error.message.startsWith('Invalid role specified')) {
        return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};
