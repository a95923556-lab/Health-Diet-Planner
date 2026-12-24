import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { SEED_FOOD_ITEMS } from './src/data/seedData';
import { calculateNutritionTargets } from './src/lib/nutrition/calculations';
import { detectMedicalSafetyPrompt, findAllergenConflicts } from './src/lib/validation/safety';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_ID = 'gemini-helium';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Add your API key in Settings > Secrets to enable live AI features.'
    ) as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function handleGeminiError(res: express.Response, err: unknown) {
  const errorObj = err as { status?: number; message?: string; code?: number };
  const status = typeof errorObj?.status === 'number' ? errorObj.status : 502;
  const message =
    errorObj?.message || 'Unable to complete AI request right now. Please try again.';
  res.status(status >= 400 && status < 600 ? status : 502).json({
    error: message,
    code: status === 503 ? 'AI_NOT_CONFIGURED' : 'AI_UPSTREAM_ERROR',
  });
}

const app = express();
app.use(express.json({ limit: '8mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'health-diet-planner',
    ai_configured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    model: MODEL_ID,
    billing_configured: Boolean(process.env.STRIPE_SECRET_KEY),
    storage_mode: process.env.R2_BUCKET_CONFIGURED ? 'cloudflare_r2' : 'local_preview',
    timestamp: new Date().toISOString(),
  });
});

// Barcode lookup from catalog
app.post('/api/food/barcode-lookup', (req, res) => {
  const parsed = z.object({ barcode: z.string().min(4).max(32) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid barcode.' });
    return;
  }
  const item = SEED_FOOD_ITEMS.find((f) => f.barcode === parsed.data.barcode.trim());
  if (!item) {
    res.status(404).json({ error: 'No catalog match found for this barcode.' });
    return;
  }
  res.json({ item });
});

// AI Diet Plan Builder (high thinking via gemini-helium)
const DietPlanInputSchema = z.object({
  birthYear: z.number().int().min(1910).max(new Date().getFullYear()),
  sexForCalc: z.enum(['female', 'male', 'prefer_not_to_say']),
  heightCm: z.number().min(120).max(240),
  weightKg: z.number().min(30).max(300),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  goalType: z.enum([
    'maintain',
    'gradual_loss',
    'muscle_support',
    'energy_balance',
    'heart_friendly',
    'habit_consistency',
  ]),
  paceKgPerWeek: z.number().min(0.2).max(0.75).optional().nullable(),
  allergens: z.array(z.string()).default([]),
  dietaryRestrictions: z.array(z.string()).default([]),
  cuisines: z.array(z.string()).default(['Mediterranean', 'South Asian']),
  cookingTimeLimitMin: z.number().min(10).max(120).default(30),
  language: z.enum(['en', 'ur']).default('en'),
});

app.post('/api/ai/diet-plan', async (req, res) => {
  const parsed = DietPlanInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid diet plan inputs.', details: parsed.error.flatten() });
    return;
  }

  const input = parsed.data;
  const age = new Date().getFullYear() - input.birthYear;
  if (age < 18) {
    res.status(403).json({
      error: 'Automated diet plan generation is available only for adults aged 18 and older.',
    });
    return;
  }

  const targets = calculateNutritionTargets({
    birthYear: input.birthYear,
    sexForCalc: input.sexForCalc,
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    activityLevel: input.activityLevel,
    goalType: input.goalType,
    paceKgPerWeek: input.paceKgPerWeek,
  });

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      store: false,
      generation_config: { thinking_level: 'high' },
      system_instruction:
        'You are a careful nutrition meal-planning assistant. Generate a 7-day practical adult meal plan draft matching the deterministic calorie/macro targets provided. NEVER include any listed allergens. Do not diagnose, prescribe, or promise specific weight outcomes. Label values as estimates. Respond strictly as JSON matching the schema.',
      input: JSON.stringify({
        targets,
        allergensToExcludeStrictly: input.allergens,
        dietaryRestrictions: input.dietaryRestrictions,
        preferredCuisines: input.cuisines,
        cookingTimeLimitMin: input.cookingTimeLimitMin,
        language: input.language,
      }),
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            summary_note: { type: 'string' },
            days: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  day_index: { type: 'integer' },
                  label: { type: 'string' },
                  meals: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        slot: { type: 'string' },
                        title: { type: 'string' },
                        calories_est: { type: 'number' },
                        protein_g: { type: 'number' },
                        carbs_g: { type: 'number' },
                        fat_g: { type: 'number' },
                        fiber_g: { type: 'number' },
                        prep_time_min: { type: 'integer' },
                        allergen_codes: { type: 'array', items: { type: 'string' } },
                        notes: { type: 'string' },
                      },
                      required: ['slot', 'title', 'calories_est', 'protein_g', 'carbs_g', 'fat_g'],
                    },
                  },
                },
                required: ['day_index', 'label', 'meals'],
              },
            },
          },
          required: ['title', 'summary_note', 'days'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Empty response received from AI model.' });
      return;
    }
    const planJson = JSON.parse(rawText) as {
      title: string;
      summary_note: string;
      days: Array<{
        day_index: number;
        label: string;
        meals: Array<{ allergen_codes?: string[]; title: string; slot: string; calories_est: number; protein_g: number; carbs_g: number; fat_g: number; fiber_g?: number; prep_time_min?: number; notes?: string }>;
      }>;
    };

    // Post-validate allergen exclusions
    const flaggedAllergens: string[] = [];
    for (const day of planJson.days || []) {
      for (const meal of day.meals || []) {
        const conflicts = findAllergenConflicts(meal.allergen_codes ?? [], input.allergens);
        if (conflicts.length > 0) flaggedAllergens.push(`${meal.title} (${conflicts.join(', ')})`);
      }
    }

    res.json({
      targets,
      plan: planJson,
      modelUsed: MODEL_ID,
      thinkingUsed: true,
      allergenConflictsDetected: flaggedAllergens,
    });
  } catch (err) {
    handleGeminiError(res, err);
  }
});

// AI Recipe Creator
const RecipeInputSchema = z.object({
  ingredients: z.array(z.string()).min(1),
  cuisine: z.string().default('Mediterranean'),
  servings: z.number().int().min(1).max(12).default(2),
  maxTimeMin: z.number().int().min(10).max(120).default(30),
  allergens: z.array(z.string()).default([]),
  dietaryRestrictions: z.array(z.string()).default([]),
  deepThinking: z.boolean().default(true),
  language: z.enum(['en', 'ur']).default('en'),
});

app.post('/api/ai/recipe', async (req, res) => {
  const parsed = RecipeInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please include at least one ingredient.' });
    return;
  }
  const input = parsed.data;
  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      store: false,
      generation_config: { thinking_level: input.deepThinking ? 'high' : 'low' },
      system_instruction:
        'You are a careful recipe developer. Create ONE realistic, appetizing recipe honoring dietary restrictions and strictly excluding all user allergens. Always flag cross-contact notes and label nutrition as estimates. Return strictly JSON.',
      input: JSON.stringify(input),
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            summary: { type: 'string' },
            cuisine: { type: 'string' },
            prep_time_min: { type: 'integer' },
            cook_time_min: { type: 'integer' },
            servings: { type: 'integer' },
            allergen_codes: { type: 'array', items: { type: 'string' } },
            cross_contact_note: { type: 'string' },
            ingredients: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  quantity: { type: 'number' },
                  unit: { type: 'string' },
                  grams: { type: 'number' },
                },
                required: ['name', 'quantity', 'unit', 'grams'],
              },
            },
            steps: { type: 'array', items: { type: 'string' } },
            nutrition_per_serving: {
              type: 'object',
              properties: {
                calories: { type: 'number' },
                protein_g: { type: 'number' },
                carbs_g: { type: 'number' },
                fat_g: { type: 'number' },
                fiber_g: { type: 'number' },
                sodium_mg: { type: 'number' },
              },
              required: ['calories', 'protein_g', 'carbs_g', 'fat_g', 'fiber_g'],
            },
          },
          required: ['title', 'summary', 'ingredients', 'steps', 'nutrition_per_serving'],
        },
      },
    });
    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Empty response received from AI model.' });
      return;
    }
    const recipe = JSON.parse(raw);
    const conflicts = findAllergenConflicts(recipe.allergen_codes ?? [], input.allergens);
    res.json({
      recipe,
      modelUsed: MODEL_ID,
      thinkingUsed: input.deepThinking,
      allergenConflicts: conflicts,
    });
  } catch (err) {
    handleGeminiError(res, err);
  }
});

// AI Nutrition Assistant Chat
const ChatInputSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() }))
    .default([]),
  allergens: z.array(z.string()).default([]),
  deepThinking: z.boolean().default(false),
  language: z.enum(['en', 'ur']).default('en'),
});

app.post('/api/ai/chat', async (req, res) => {
  const parsed = ChatInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid message.' });
    return;
  }
  const { message, history, allergens, deepThinking, language } = parsed.data;
  const safetyCheck = detectMedicalSafetyPrompt(message);
  if (safetyCheck.triggered) {
    res.json({
      reply:
        safetyCheck.bannerMessage +
        ' If you would like, we can discuss gentle everyday balanced meals or help you prepare questions to bring to your clinician or registered dietitian.',
      safetyBanner: safetyCheck.bannerMessage,
      safetyCategory: safetyCheck.category,
      modelUsed: 'safety-guard',
      thinkingUsed: false,
    });
    return;
  }

  try {
    const ai = getGeminiClient();
    const promptLines = [
      ...history.slice(-6).map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`),
      `User: ${message}`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      store: false,
      generation_config: { thinking_level: deepThinking ? 'high' : 'low' },
      system_instruction: `You are a calm, practical, evidence-minded nutrition education assistant for Health Diet Planner. Respond in ${
        language === 'ur' ? 'Urdu' : 'English'
      }. Respect the user's allergens strictly: ${
        allergens.length > 0 ? allergens.join(', ') : 'none specified'
      }. Never diagnose, prescribe, or adjust medications. Label all nutrient values as estimates. Keep answers concise, warm, and actionable.`,
      input: promptLines,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'No reply generated. Please try again.' });
      return;
    }
    res.json({
      reply,
      modelUsed: MODEL_ID,
      thinkingUsed: deepThinking,
    });
  } catch (err) {
    handleGeminiError(res, err);
  }
});

// AI Food Photo Scanner (multimodal)
const FoodIdentifySchema = z.object({
  imageBase64: z.string().min(20),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).default('image/jpeg'),
  allergens: z.array(z.string()).default([]),
});

app.post('/api/ai/food-identify', async (req, res) => {
  const parsed = FoodIdentifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP photo.' });
    return;
  }
  const cleanBase64 = parsed.data.imageBase64.replace(/^data:[^;]+;base64,/, '');
  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      store: false,
      generation_config: { thinking_level: 'low' },
      system_instruction:
        'Identify visible foods on the plate with realistic estimated portion grams and nutrition estimates. Warn about possible hidden allergens. Return strictly JSON.',
      input: [
        { type: 'image', mime_type: parsed.data.mimeType, data: cleanBase64 },
        {
          type: 'text',
          text: `Identify foods and estimate portions. User allergens to flag if possibly present: ${
            parsed.data.allergens.join(', ') || 'none'
          }.`,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  portion_g: { type: 'number' },
                  calories_kcal: { type: 'number' },
                  protein_g: { type: 'number' },
                  carbs_g: { type: 'number' },
                  fat_g: { type: 'number' },
                  fiber_g: { type: 'number' },
                  confidence: { type: 'string' },
                  allergen_warnings: { type: 'array', items: { type: 'string' } },
                },
                required: ['name', 'portion_g', 'calories_kcal', 'protein_g', 'carbs_g', 'fat_g'],
              },
            },
          },
          required: ['items'],
        },
      },
    });
    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Unable to read photo analysis response.' });
      return;
    }
    res.json({
      result: JSON.parse(raw),
      disclaimer: 'All detected items and portions are estimates. Please edit quantities before logging.',
      modelUsed: MODEL_ID,
    });
  } catch (err) {
    handleGeminiError(res, err);
  }
});

// Safe unconfigured adapters for R2 uploads, private media, and Stripe billing
app.post('/api/upload', (_req, res) => {
  res.status(501).json({
    error: 'Cloudflare R2 upload binding is not active in local preview. Configure R2 buckets in Wrangler before deploying.',
    code: 'STORAGE_NOT_CONFIGURED',
  });
});

app.get('/api/private-media/:assetId', (req, res) => {
  res.status(501).json({
    error: `Private media asset ${req.params.assetId} requires Cloudflare R2 deployment binding.`,
    code: 'STORAGE_NOT_CONFIGURED',
  });
});

app.post('/api/billing/checkout', (_req, res) => {
  if (!process.env.STRIPE_SECRET_KEY) {
    res.status(501).json({
      error: 'Billing checkout is not configured in this environment. No charges were made.',
      code: 'BILLING_NOT_CONFIGURED',
    });
    return;
  }
  res.status(501).json({ error: 'Connect live Stripe price IDs to enable checkout.' });
});

app.post('/api/billing/webhook', (_req, res) => {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    res.status(501).json({ error: 'Stripe webhook secret not configured.' });
    return;
  }
  res.json({ received: true });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'API route not found' });
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Health Diet Planner server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
