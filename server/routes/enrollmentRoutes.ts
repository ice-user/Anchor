import type { Express, Request, Response, NextFunction } from "express";
import { storage } from "../storage";
import { api } from "@shared/routes";
import { z } from "zod";

const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Not authenticated" });
};

export async function registerEnrollmentRoutes(app: Express) {
  // Get public course info for enrollment
  app.get(api.publicEnrollments.get.path, async (req, res) => {
    try {
      const courseId = Number(req.params.id);
      const course = await storage.getCourse(courseId);
      
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      const enrollments = await storage.getCourseEnrollments(courseId);
      
      res.json({
        ...course,
        enrolledCount: enrollments.filter(e => e.status === "approved").length,
      });
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  // Enroll in a course
  app.post(api.enrollments.enroll.path, isAuthenticated, async (req, res) => {
    try {
      const studentId = (req.user as any).id;
      const input = api.enrollments.enroll.input.parse(req.body);
      
      const course = await storage.getCourse(input.courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      // Check if already enrolled
      const existing = await storage.getEnrollment(studentId, input.courseId);
      if (existing) {
        return res.status(400).json({ message: "Already enrolled in this course" });
      }
      
      // If enrollment code is required, validate it
      if (course.courseCode && input.enrollmentCode !== course.courseCode) {
        return res.status(400).json({ message: "Invalid enrollment code" });
      }
      
      const status = course.requiresApproval ? "pending" : "approved";
      
      const enrollment = await storage.enrollStudent({
        studentId,
        courseId: input.courseId,
        status,
        enrollmentCode: input.enrollmentCode,
        email: input.email,
      });
      
      res.status(201).json(enrollment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to enroll in course" });
    }
  });

  // Get student's enrollments
  app.get(api.enrollments.list.path, isAuthenticated, async (req, res) => {
    try {
      const studentId = (req.user as any).id;
      const enrollments = await storage.getStudentEnrollments(studentId);
      res.json(enrollments);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  // Get student's class schedules
  app.get(api.classSchedules.studentClasses.path, isAuthenticated, async (req, res) => {
    try {
      const studentId = (req.user as any).id;
      const classes = await storage.getStudentClassSchedules(studentId);
      res.json(classes);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch class schedules" });
    }
  });
}
