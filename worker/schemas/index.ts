import { z } from 'zod';

export const DietPlanRequestSchema = z.object({
  birthYear: z.number().int(),
  heightCm: z.number(),
  weightKg: z.number(),
  activityLevel: z.string(),
  goalType: z.string(),
  allergens: z.array(z.string()).default([]),
});

export const RecipeRequestSchema = z.object({
  ingredients: z.array(z.string()).min(1),
  cuisine: z.string().default('Mediterranean'),
  allergens: z.array(z.string()).default([]),
});

export const ChatRequestSchema = z.object({
  message: z.string().min(1).max(2000),
  allergens: z.array(z.string()).default([]),
});
