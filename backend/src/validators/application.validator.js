import { z } from 'zod';
import { PAGINATION, SORT_OPTIONS, STATUSES } from '../constants/application.constants.js';

// Accepts '', null or anything Date can parse; empty values are stored as null.
const optionalDate = z
  .union([z.literal(''), z.null(), z.coerce.date({ error: 'Invalid date' })])
  .transform((value) => value || null);

// Only http(s): the URL is rendered as a link, so schemes like javascript: must be rejected.
const optionalUrl = z.union([
  z.literal(''),
  z.url({ protocol: /^https?$/, message: 'Enter a valid URL (https://...)' }),
]);

// z.object strips unknown keys, so a client cannot set fields like `user` or `_id`.
export const createApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(100),
  role: z.string().trim().min(1, 'Role is required').max(100),
  status: z.enum(STATUSES).optional(),
  location: z.string().trim().max(100).optional(),
  jobUrl: optionalUrl.optional(),
  appliedDate: optionalDate.optional(),
  followUpDate: optionalDate.optional(),
  notes: z.string().max(2000, 'Notes must be at most 2000 characters').optional(),
});

export const updateApplicationSchema = createApplicationSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const listQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(Object.keys(SORT_OPTIONS)).default('updated'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(PAGINATION.maxLimit).default(PAGINATION.defaultLimit),
});
