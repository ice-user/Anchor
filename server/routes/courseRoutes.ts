// Assume this file is server/routes/courseRoutes.ts
import express from 'express';
import { isAuthenticated, isTeacher } from '../middleware/authMiddleware'; // Your RBAC middleware
import * as courseController from '../controllers/courseController'; // Your course controllers
import { api } from '@shared/routes'; // Your shared API route definitions

const router = express.Router();

// Define API routes for courses
// GET /api/courses - Accessible by any authenticated user (e.g., students to view courses)
router.get(api.courses.list.path, isAuthenticated, courseController.getAllCourses);

// POST /api/courses - Only accessible by Teachers or Admins
router.post(api.courses.create.path, isTeacher, courseController.createCourse);

// GET /api/courses/:id - Accessible by any authenticated user
router.get(api.courses.getById.path, isAuthenticated, courseController.getCourseById);

// PUT /api/courses/:id - Only accessible by Teachers or Admins
router.put(api.courses.update.path, isTeacher, courseController.updateCourse);

// DELETE /api/courses/:id - Only accessible by Teachers or Admins
router.delete(api.courses.delete.path, isTeacher, courseController.deleteCourse);

export default router;
