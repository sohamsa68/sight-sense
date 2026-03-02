import { z } from 'zod';
import { identifications } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  identifications: {
    create: {
      method: 'POST' as const,
      path: '/api/identifications' as const,
      input: z.object({
        image: z.string().describe("Base64 encoded data URL of the image")
      }),
      responses: {
        200: z.object({
          result: z.string()
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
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
