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

const isTeacher = (req: Request, res: Response, next: NextFunction) => {
  const user = req.user as any;
  if (user?.role === "creator" || user?.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Only teachers can access this resource" });
};

export async function registerTeacherRoutes(app: Express) {
  // Get teacher's courses
  app.get(api.teacherCourses.list.path, isAuthenticated, isTeacher, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const courses = await storage.getTeacherCourses(userId);
      res.json(courses);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  // Create a new course
  app.post(api.teacherCourses.create.path, isAuthenticated, isTeacher, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const input = api.teacherCourses.create.input.parse(req.body);
      
      const course = await storage.createCourse({
        ...input,
        creatorId: userId,
        totalModules: 0,
        recommendedFor: [],
      });
      
      res.status(201).json(course);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  // Update a course
  app.patch(api.teacherCourses.update.path, isAuthenticated, isTeacher, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const courseId = Number(req.params.id);
      const input = api.teacherCourses.update.input.parse(req.body);
      
      const course = await storage.getCourse(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      if (course.creatorId !== userId) {
        return res.status(403).json({ message: "You can only edit your own courses" });
      }
      
      const updated = await storage.updateCourse(courseId, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  // Delete a course
  app.delete(api.teacherCourses.delete.path, isAuthenticated, isTeacher, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const courseId = Number(req.params.id);
      
      const course = await storage.getCourse(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      if (course.creatorId !== userId) {
        return res.status(403).json({ message: "You can only delete your own courses" });
      }
      
      await storage.deleteCourse(courseId);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete course" });
    }
  });

  // Get enrolled students for a course
  app.get(api.enrollments.getStudents.path, isAuthenticated, isTeacher, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const courseId = Number(req.params.courseId);
      
      const course = await storage.getCourse(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      if (course.creatorId !== userId) {
        return res.status(403).json({ message: "You can only view students in your courses" });
      }
      
      const enrollments = await storage.getCourseEnrollments(courseId);
      
      // Get user info for each enrollment
      const students = await Promise.all(
        enrollments.map(async (e) => {
          const user = await storage.getUserById(e.studentId);
          return {
            id: e.studentId,
            username: user?.username || "Unknown",
            enrollmentStatus: e.status,
          };
        })
      );
      
      res.json(students);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  // Create a class schedule
  app.post(api.classSchedules.create.path, isAuthenticated, isTeacher, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const courseId = Number(req.params.courseId);
      const input = api.classSchedules.create.input.parse(req.body);
      
      const course = await storage.getCourse(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      if (course.creatorId !== userId) {
        return res.status(403).json({ message: "You can only schedule classes for your courses" });
      }
      
      const schedule = await storage.createClassSchedule({
        ...input,
        courseId,
        startTime: new Date(input.startTime),
        endTime: new Date(input.endTime),
      });
      
      res.status(201).json(schedule);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to create class schedule" });
    }
  });

  // Update a class schedule
  app.patch(api.classSchedules.update.path, isAuthenticated, isTeacher, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const scheduleId = Number(req.params.id);
      const input = api.classSchedules.update.input.parse(req.body);
      
      const schedule = await storage.getClassSchedule(scheduleId);
      if (!schedule) {
        return res.status(404).json({ message: "Class schedule not found" });
      }
      
      const course = await storage.getCourse(schedule.courseId);
      if (course?.creatorId !== userId) {
        return res.status(403).json({ message: "You can only edit classes in your courses" });
      }
      
      const updateData: any = {};
      if (input.title) updateData.title = input.title;
      if (input.description) updateData.description = input.description;
      if (input.startTime) updateData.startTime = new Date(input.startTime);
      if (input.endTime) updateData.endTime = new Date(input.endTime);
      if (input.timeZone) updateData.timeZone = input.timeZone;
      if (input.meetingPlatform) updateData.meetingPlatform = input.meetingPlatform;
      if (input.meetingUrl) updateData.meetingUrl = input.meetingUrl;
      
      const updated = await storage.updateClassSchedule(scheduleId, updateData);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to update class schedule" });
    }
  });

  // Cancel a class schedule
  app.post(api.classSchedules.cancel.path, isAuthenticated, isTeacher, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const scheduleId = Number(req.params.id);
      
      const schedule = await storage.getClassSchedule(scheduleId);
      if (!schedule) {
        return res.status(404).json({ message: "Class schedule not found" });
      }
      
      const course = await storage.getCourse(schedule.courseId);
      if (course?.creatorId !== userId) {
        return res.status(403).json({ message: "You can only cancel classes in your courses" });
      }
      
      const canceled = await storage.cancelClassSchedule(scheduleId);
      res.json(canceled);
    } catch (err) {
      res.status(500).json({ message: "Failed to cancel class schedule" });
    }
  });

  // Get all class schedules for a course
  app.get(api.classSchedules.list.path, isAuthenticated, async (req, res) => {
    try {
      const courseId = Number(req.params.courseId);
      const course = await storage.getCourse(courseId);
      
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      const schedules = await storage.getClassSchedules(courseId);
      res.json(schedules);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch class schedules" });
    }
  });
}
