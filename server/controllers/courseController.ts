// Assume this file is server/controllers/courseController.ts
import { Request, Response, NextFunction } from 'express';
// Import necessary shared route definitions
import { api } from '@shared/routes'; // Assuming your API routes are defined here
// Import the User type to access user details from the request
import { User } from '@shared/schema'; // Assuming User type is exported from shared/schema
// Import the course service functions
import * as courseService from '../services/courseService'; // Adjust path as necessary

// Controller function to get all courses
export const getAllCourses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const courses = await courseService.getAllCourses();
    res.json(courses);
  } catch (error) {
    next(error); // Pass error to the Express error handling middleware
  }
};

// Controller function to get a single course by ID
export const getCourseById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    // Basic validation for courseId
    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID format.' });
    }
    const course = await courseService.getCourseById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    res.json(course);
  } catch (error) {
    next(error);
  }
};

// Controller function to create a new course
export const createCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract course data from request body
    const courseData = req.body;
    // Get the authenticated user's ID for setting the creatorId
    // Ensure req.user is correctly populated by passport deserializeUser and includes 'id'
    const userId = (req.user as User).id;

    // Optional: Use Zod schema for validation before creating course
    // const validatedCourseData = insertCourseSchema.parse(courseData); // Assuming insertCourseSchema is exported

    const newCourse = await courseService.createCourse(courseData, userId);
    res.status(201).json(newCourse); // Respond with the created course and 201 status
  } catch (error) {
    next(error);
  }
};

// Controller function to update an existing course
export const updateCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID format.' });
    }
    const courseData = req.body;
    const userId = (req.user as User).id; // Get user ID for potential permission checks

    const updatedCourse = await courseService.updateCourse(courseId, courseData, userId);
    if (!updatedCourse) {
      return res.status(404).json({ message: 'Course not found or permission denied.' });
    }
    res.json(updatedCourse);
  } catch (error) {
    next(error);
  }
};

// Controller function to delete a course
export const deleteCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'Invalid course ID format.' });
    }
    const userId = (req.user as User).id; // Get user ID for potential permission checks

    await courseService.deleteCourse(courseId, userId);
    res.status(204).send(); // 204 No Content indicates successful deletion
  } catch (error) {
    next(error);
  }
};
