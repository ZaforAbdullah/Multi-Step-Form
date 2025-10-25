import { z } from 'zod';

export const personalInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .refine(val => val.length > 0, 'This field is required')
    .refine(val => val.length >= 2, 'Name must be at least 2 characters')
    .refine(val => val.length <= 50, 'Name must not exceed 50 characters'),
  email: z
    .string()
    .trim()
    .min(1, 'This field is required')
    .email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(1, 'This field is required')
    .regex(/^[+]?[\d\s\-()]+$/, 'Please enter a valid phone number')
    .refine(value => value.replace(/[^\d]/g, '').length >= 8, 'Phone number is too short'),
});

export type PersonalInfoFormData = z.infer<typeof personalInfoSchema>;
