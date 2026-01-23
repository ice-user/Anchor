import { Request, Response, NextFunction } from 'express';
import passport from 'passport';
import { User } from 'shared/schema'; // Assuming User type includes role

// Middleware to check if the user is authenticated
export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: 'You are not authenticated.' });
};

// Middleware to check if the user is an Admin
export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated() && (req.user as User).role === 'admin') {
    return next();
  }
  res.status(403).json({ message: 'You do not have admin privileges.' });
};

// Middleware to check if the user is a Teacher
export const isTeacher = (req: Request, res: Response, next: NextFunction) => {
  // Allowing admins to also act as teachers for course management if needed
  if (req.isAuthenticated() && ((req.user as User).role === 'teacher' || (req.user as User).role === 'admin')) {
    return next();
  }
  res.status(403).json({ message: 'You do not have teacher privileges.' });
};

// Middleware to check if the user is a Student (or enrolled user)
export const isStudent = (req: Request, res: Response, next: NextFunction) => {
   // Allowing admins to also view content as students if needed
  if (req.isAuthenticated() && ((req.user as User).role === 'student' || (req.user as User).role === 'admin')) {
    return next();
  }
  res.status(403).json({ message: 'You do not have student privileges.' });
};
