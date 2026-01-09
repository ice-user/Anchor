import { z } from 'zod';
import { quizResults, courses, userProgress } from './schema';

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
