import { z } from 'zod';

/**
 * Validate payload for creating a new workshop.
 * Rejects past dates (before today's UTC date) unless allowPastDate is true.
 */
export const createWorkshopSchema = z
  .object({
    workshopName: z
      .string({ required_error: 'Workshop name is required' })
      .trim()
      .min(1, 'Workshop name is required')
      .max(120, 'Workshop name cannot exceed 120 characters'),
    trainerName: z
      .string({ required_error: 'Trainer name is required' })
      .trim()
      .min(1, 'Trainer name is required')
      .max(100, 'Trainer name cannot exceed 100 characters'),
    date: z
      .string({ required_error: 'Workshop date is required' })
      .trim()
      .min(1, 'Workshop date is required')
      .refine((val) => !Number.isNaN(new Date(val).getTime()), {
        message: 'Please provide a valid date',
      }),
    availableSeats: z.coerce
      .number({
        required_error: 'Available seats is required',
        invalid_type_error: 'Available seats must be a number',
      })
      .int('Available seats must be a whole number')
      .min(1, 'Available seats must be at least 1'),
    allowPastDate: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (!data.allowPastDate) {
      const parsedDate = new Date(data.date);
      const todayUtcStart = new Date();
      todayUtcStart.setUTCHours(0, 0, 0, 0);

      if (parsedDate < todayUtcStart) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['date'],
          message: 'Workshop date cannot be in the past unless explicitly allowed',
        });
      }
    }
  });

/**
 * Validate payload for registering a student to a workshop.
 */
export const registerStudentSchema = z.object({
  studentName: z
    .string({ required_error: 'Student name is required' })
    .trim()
    .min(1, 'Student name is required')
    .max(100, 'Student name cannot exceed 100 characters'),
  rollNumber: z
    .string({ required_error: 'Roll number is required' })
    .trim()
    .min(1, 'Roll number is required')
    .max(40, 'Roll number cannot exceed 40 characters')
    .transform((val) => val.toUpperCase()),
});
