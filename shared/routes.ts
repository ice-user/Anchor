import { z } from 'zod';
import { quizResults, courses, userProgress, users, courseSessions, enrollments, classSchedules } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  register: {
    method: 'POST' as const,
    path: '/api/register',
    input: z.object({
      username: z.string(),
      password: z.string(),
    }),
    responses: {
      201: z.custom<typeof users.$inferSelect>(),
      409: z.object({ message: z.string() }),
    }
  },
  login: {
    method: 'POST' as const,
    path: '/api/login',
    input: z.object({
      username: z.string(),
      password: z.string(),
    }),
    responses: {
      200: z.custom<typeof users.$inferSelect>(),
      401: z.object({ message: z.string() }),
    }
  },
  logout: {
    method: 'POST' as const,
    path: '/api/logout',
    responses: {
      204: z.void(),
    }
  },
  me: {
    method: 'GET' as const,
    path: '/api/me',
    responses: {
      200: z.custom<typeof users.$inferSelect>(),
      401: z.object({ message: z.string() }),
    }
  },
  updateRole: {
    method: 'PATCH' as const,
    path: '/api/me/role',
    input: z.object({ role: z.enum(['user', 'creator', 'admin']) }),
    responses: {
      200: z.custom<typeof users.$inferSelect>(),
    }
  },
  quiz: {
    submit: {
      method: 'POST' as const,
      path: '/api/quiz/submit',
      input: z.object({
        answers: z.array(z.string())
      }),
      responses: {
        201: z.custom<typeof quizResults.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    getLastResult: {
      method: 'GET' as const,
      path: '/api/quiz/result',
      responses: {
        200: z.custom<typeof quizResults.$inferSelect | null>(),
      },
    }
  },
  courses: {
    list: {
      method: 'GET' as const,
      path: '/api/courses',
      responses: {
        200: z.array(z.custom<typeof courses.$inferSelect & { progress: number; isCompleted: boolean }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/courses',
      input: z.object({
        title: z.string(),
        description: z.string(),
        thumbnailUrl: z.string().optional(),
        totalModules: z.number().default(10),
      }),
      responses: {
        201: z.custom<typeof courses.$inferSelect>(),
        403: z.object({ message: z.string() }),
      },
    },
    getById: {
      method: 'GET' as const,
      path: '/api/courses/:id',
      responses: {
        200: z.custom<typeof courses.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/courses/:id',
      input: z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        thumbnailUrl: z.string().optional(),
        totalModules: z.number().optional(),
      }),
      responses: {
        200: z.custom<typeof courses.$inferSelect>(),
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/courses/:id',
      responses: {
        204: z.void(),
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    updateProgress: {
      method: 'POST' as const,
      path: '/api/courses/:id/progress',
      input: z.object({
        completedModules: z.number()
      }),
      responses: {
        200: z.custom<typeof userProgress.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  courseSessions: {
    list: {
      method: 'GET' as const,
      path: '/api/courses/:courseId/sessions',
      responses: {
        200: z.array(z.custom<typeof courseSessions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/courses/:courseId/sessions',
      input: z.object({
        title: z.string(),
        description: z.string(),
        scheduledAt: z.string(),
        meetingUrl: z.string().optional(),
      }),
      responses: {
        201: z.custom<typeof courseSessions.$inferSelect>(),
        403: z.object({ message: z.string() }),
      },
    },
  },
  // New enrollment endpoints
  enrollments: {
    list: {
      method: 'GET' as const,
      path: '/api/enrollments',
      responses: {
        200: z.array(z.custom<typeof enrollments.$inferSelect>()),
      },
    },
    enroll: {
      method: 'POST' as const,
      path: '/api/enrollments',
      input: z.object({
        courseId: z.number(),
        email: z.string().email("Please enter a valid email"),
        enrollmentCode: z.string().optional(),
      }),
      responses: {
        201: z.custom<typeof enrollments.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    getStudents: {
      method: 'GET' as const,
      path: '/api/courses/:courseId/students',
      responses: {
        200: z.array(z.custom<{ id: number; username: string; enrollmentStatus: string }>()),
      },
    },
  },
  // New class schedule endpoints
  classSchedules: {
    list: {
      method: 'GET' as const,
      path: '/api/courses/:courseId/classes',
      responses: {
        200: z.array(z.custom<typeof classSchedules.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/courses/:courseId/classes',
      input: z.object({
        title: z.string(),
        description: z.string().optional(),
        startTime: z.string(),
        endTime: z.string(),
        timeZone: z.string().default('UTC'),
        meetingPlatform: z.enum(['google_meet', 'ms_teams', 'zoom', 'custom']),
        meetingUrl: z.string(),
        isRecurring: z.boolean().optional(),
        recurringPattern: z.enum(['weekly', 'bi-weekly']).optional(),
      }),
      responses: {
        201: z.custom<typeof classSchedules.$inferSelect>(),
        403: z.object({ message: z.string() }),
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/class-schedules/:id',
      input: z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        timeZone: z.string().optional(),
        meetingPlatform: z.enum(['google_meet', 'ms_teams', 'zoom', 'custom']).optional(),
        meetingUrl: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof classSchedules.$inferSelect>(),
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    cancel: {
      method: 'POST' as const,
      path: '/api/class-schedules/:id/cancel',
      responses: {
        200: z.custom<typeof classSchedules.$inferSelect>(),
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    studentClasses: {
      method: 'GET' as const,
      path: '/api/my-classes',
      responses: {
        200: z.array(z.custom<typeof classSchedules.$inferSelect & { courseName: string }>()),
      },
    },
  },
  // Teacher courses
  teacherCourses: {
    list: {
      method: 'GET' as const,
      path: '/api/teacher/courses',
      responses: {
        200: z.array(z.custom<typeof courses.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/teacher/courses',
      input: z.object({
        title: z.string(),
        description: z.string(),
        thumbnailUrl: z.string().optional(),
        requiresApproval: z.boolean().default(false),
      }),
      responses: {
        201: z.custom<typeof courses.$inferSelect>(),
        403: z.object({ message: z.string() }),
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/teacher/courses/:id',
      input: z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        thumbnailUrl: z.string().optional(),
        requiresApproval: z.boolean().optional(),
      }),
      responses: {
        200: z.custom<typeof courses.$inferSelect>(),
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/teacher/courses/:id',
      responses: {
        204: z.void(),
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
  },
  // Public enrollments
  publicEnrollments: {
    get: {
      method: 'GET' as const,
      path: '/api/public/courses/:id',
      responses: {
        200: z.custom<typeof courses.$inferSelect & { enrolledCount: number }>(),
        404: errorSchemas.notFound,
      },
    },
  },
  // Admin routes
  admin: {
    users: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/users',
        responses: {
          200: z.array(z.custom<typeof users.$inferSelect>()),
        },
      },
      updateRole: {
        method: 'PUT' as const,
        path: '/api/admin/users/:userId/role',
        input: z.object({
          role: z.enum(['user', 'creator', 'admin']),
        }),
        responses: {
          200: z.custom<typeof users.$inferSelect>(),
          404: errorSchemas.notFound,
        },
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
