import {
  aiText,
  authenticate,
  consumeAiQuota,
  containsAllergen,
  isResponse,
  json,
  loadUserAllergens,
  mergeAllergens,
  PagesEnv,
  readJson,
} from '../../_shared/runtime';

export async function onRequestPost({ request, env }: { request: Request; env: PagesEnv }): Promise<Response> {
  const user = await authenticate(request, env);
  if (isResponse(user)) return user;
  const body = await readJson(request);
  if (isResponse(body)) return body;

  const ingredients = Array.isArray(body.ingredients)
    ? body.ingredients.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean).slice(0, 20)
    : [];
  if (!ingredients.length) return json({ error: 'Add at least one ingredient.' }, 400);
  if (ingredients.some((item) => item.length > 80)) return json({ error: 'Each ingredient must be 80 characters or fewer.' }, 400);
  if (!env.AI) return json({ error: 'AI recipe service is not configured yet.' }, 503);

  const savedAllergens = await loadUserAllergens(user, request, env);
  if (isResponse(savedAllergens)) return savedAllergens;
  const allergens = mergeAllergens(savedAllergens, body.allergens);
  const blockedIngredient = ingredients.find((item) => containsAllergen(item, allergens));
  if (blockedIngredient) return json({ error: `The ingredient “${blockedIngredient}” may conflict with your saved allergen profile. Remove it before generating a recipe.` }, 422);

  const servings = Number.isInteger(body.servings) ? Math.min(12, Math.max(1, Number(body.servings))) : 2;
  const maxTimeMin = Number.isInteger(body.maxTimeMin) ? Math.min(120, Math.max(10, Number(body.maxTimeMin))) : 30;
  const cuisine = typeof body.cuisine === 'string' ? body.cuisine.slice(0, 60) : 'Global';
  const language = body.language === 'ur' ? 'Urdu' : 'English';

  const prompt = [
    'Create one practical adult meal recipe. This is general food information, not medical advice.',
    'Return only a JSON object with keys: title, summary, cuisine, prep_time_min, cook_time_min, servings, ingredients, steps, nutrition_per_serving, allergen_codes, cross_contact_note.',
    'ingredients must be an array of objects with name, quantity, unit, grams. steps must be an array of strings.',
    'nutrition_per_serving must contain calories, protein_g, carbs_g, fat_g, fiber_g, sodium_mg. Mark values as estimates in the summary.',
    'Never include or suggest an allergen in the saved user allergen list. Do not infer that packaged products are allergen-free. Include label and cross-contact caution.',
    `Saved allergens to exclude: ${allergens.join(', ') || 'none'}.`,
    `Requested ingredients: ${ingredients.join(', ')}.`,
    `Cuisine: ${cuisine}. Servings: ${servings}. Maximum total preparation/cooking time: ${maxTimeMin} minutes. Language: ${language}.`,
  ].join('\n');

  const model = env.AI_MODEL_RECIPE || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  const quotaError = await consumeAiQuota(request, env, 'recipe', model);
  if (quotaError) return quotaError;

  try {
    const result = await env.AI.run(model, {
      prompt,
      response_format: { type: 'json_object' },
      max_tokens: 1100,
      temperature: 0.2,
    });
    const text = aiText(result);
    const parsed = JSON.parse(text) as Record<string, unknown>;
    if (
      typeof parsed.title !== 'string' ||
      typeof parsed.summary !== 'string' ||
      !Array.isArray(parsed.ingredients) ||
      !Array.isArray(parsed.steps) ||
      !parsed.nutrition_per_serving ||
      typeof parsed.nutrition_per_serving !== 'object'
    ) {
      return json({ error: 'The generated recipe did not pass validation. Please try again.' }, 502);
    }

    const generatedIngredients = (parsed.ingredients as Array<{ name?: unknown }>).filter((item) => item && typeof item.name === 'string');
    const unsafe = generatedIngredients.find((item) => containsAllergen(String(item.name), allergens));
    if (unsafe) return json({ error: 'The generated recipe may conflict with your saved allergen profile and was blocked. Please try different ingredients.' }, 422);

    const safeRecipe = {
      title: parsed.title.slice(0, 120),
      summary: parsed.summary.slice(0, 600),
      cuisine: typeof parsed.cuisine === 'string' ? parsed.cuisine.slice(0, 60) : cuisine,
      prep_time_min: Math.min(180, Math.max(0, Number(parsed.prep_time_min) || 10)),
      cook_time_min: Math.min(180, Math.max(0, Number(parsed.cook_time_min) || 20)),
      servings,
      ingredients: generatedIngredients.slice(0, 30),
      steps: (parsed.steps as unknown[]).filter((step): step is string => typeof step === 'string').slice(0, 20).map((step) => step.slice(0, 500)),
      nutrition_per_serving: parsed.nutrition_per_serving,
      allergen_codes: [],
      cross_contact_note: typeof parsed.cross_contact_note === 'string' ? parsed.cross_contact_note.slice(0, 500) : 'Check every packaged ingredient for allergens and cross-contact.',
    };
    return json({ recipe: safeRecipe, modelUsed: model });
  } catch {
    return json({ error: 'The AI recipe service returned an invalid response or is temporarily unavailable.' }, 502);
  }
}
