import { z } from 'zod';
import { quizResults, courses, userProgress, liveSessions, users } from './schema';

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
  liveSessions: {
    list: {
      method: 'GET' as const,
      path: '/api/live-sessions',
      responses: {
        200: z.array(z.custom<typeof liveSessions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/live-sessions',
      input: z.object({
        title: z.string(),
        description: z.string(),
        scheduledAt: z.string(),
        meetingUrl: z.string().optional(),
      }),
      responses: {
        201: z.custom<typeof liveSessions.$inferSelect>(),
        403: z.object({ message: z.string() }),
      },
    },
    toggleLive: {
      method: 'PATCH' as const,
      path: '/api/live-sessions/:id/toggle',
      responses: {
        200: z.custom<typeof liveSessions.$inferSelect>(),
        403: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      }
    }
  }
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
