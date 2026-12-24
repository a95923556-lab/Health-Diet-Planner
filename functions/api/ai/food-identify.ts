import {
  aiText,
  authenticate,
  consumeAiQuota,
  isResponse,
  json,
  loadUserAllergens,
  mergeAllergens,
  PagesEnv,
} from '../../_shared/runtime';

const MAX_IMAGE_DATA_URL = 4_500_000;

export async function onRequestPost({ request, env }: { request: Request; env: PagesEnv }): Promise<Response> {
  const user = await authenticate(request, env);
  if (isResponse(user)) return user;
  if (!request.headers.get('Content-Type')?.toLowerCase().includes('application/json')) {
    return json({ error: 'Content-Type must be application/json.' }, 415);
  }

  let body: Record<string, unknown>;
  try {
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > MAX_IMAGE_DATA_URL + 20_000) return json({ error: 'Image is too large. Choose a smaller photo.' }, 413);
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return json({ error: 'Invalid request body.' }, 400);
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ error: 'Invalid JSON request body.' }, 400);
  }

  const dataUrl = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
  const mime = typeof body.mimeType === 'string' ? body.mimeType : '';
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match || dataUrl.length > MAX_IMAGE_DATA_URL || match[1] !== mime) {
    return json({ error: 'Use a valid JPEG, PNG, or WebP image under 3.2 MB.' }, 400);
  }
  if (!env.AI) return json({ error: 'AI food scanner is not configured yet.' }, 503);

  const savedAllergens = await loadUserAllergens(user, request, env);
  if (isResponse(savedAllergens)) return savedAllergens;
  const allergens = mergeAllergens(savedAllergens, body.allergens);

  const model = env.AI_MODEL_VISION || '@cf/meta/llama-3.2-11b-vision-instruct';
  const quotaError = await consumeAiQuota(request, env, 'food-identify', model);
  if (quotaError) return quotaError;

  let tempKey: string | undefined;
  try {
    const binary = atob(match[2]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);

    // Verify actual file signature instead of trusting the browser MIME declaration.
    const signatureOk =
      (mime === 'image/jpeg' && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) ||
      (mime === 'image/png' && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) ||
      (mime === 'image/webp' && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP');
    if (!signatureOk) return json({ error: 'The uploaded file does not match its declared image type.' }, 415);

    if (env.R2_AI_TEMP) {
      tempKey = `scanner/${user.id}/${crypto.randomUUID()}`;
      await env.R2_AI_TEMP.put(tempKey, bytes, { httpMetadata: { contentType: mime } });
    }

    const prompt = [
      'Identify visible food items in this meal photo as candidates only. Do not infer hidden ingredients, oils, salt, or exact weight.',
      'Return only JSON with an items array. Each item must contain name, portion_g, calories_kcal, protein_g, carbs_g, fat_g, fiber_g, confidence, allergen_warnings.',
      'Use conservative portion and nutrition estimates. If uncertain, return low confidence and explain uncertainty in allergen_warnings.',
      `User allergens: ${allergens.join(', ') || 'none saved'}.`,
      'Never claim the image proves an item is allergen-free. Mention cross-contact and hidden ingredient limitations.',
    ].join(' ');

    const result = await env.AI.run(model, {
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: dataUrl } },
        ],
      }],
      max_tokens: 900,
      temperature: 0.1,
    });
    const responseText = aiText(result);
    const parsed = JSON.parse(responseText) as { items?: unknown };
    if (!Array.isArray(parsed.items)) return json({ error: 'The scanner could not produce a validated food list. Please retry or log manually.' }, 502);

    const items = parsed.items.slice(0, 12).flatMap((raw) => {
      if (!raw || typeof raw !== 'object') return [];
      const item = raw as Record<string, unknown>;
      if (typeof item.name !== 'string' || !item.name.trim()) return [];
      const number = (key: string, max: number) => {
        const value = Number(item[key]);
        return Number.isFinite(value) ? Math.max(0, Math.min(max, value)) : 0;
      };
      return [{
        name: item.name.slice(0, 100),
        portion_g: Math.max(10, number('portion_g', 2000)),
        calories_kcal: number('calories_kcal', 2500),
        protein_g: number('protein_g', 250),
        carbs_g: number('carbs_g', 400),
        fat_g: number('fat_g', 250),
        fiber_g: number('fiber_g', 100),
        confidence: ['low', 'medium', 'high'].includes(String(item.confidence).toLowerCase()) ? String(item.confidence).toLowerCase() : 'low',
        allergen_warnings: Array.isArray(item.allergen_warnings) ? item.allergen_warnings.filter((v): v is string => typeof v === 'string').slice(0, 8) : [],
      }];
    });
    return json({ result: { items }, modelUsed: model });
  } catch {
    return json({ error: 'The food scanner is temporarily unavailable. Please try again shortly.' }, 502);
  } finally {
    if (tempKey && env.R2_AI_TEMP) {
      try { await env.R2_AI_TEMP.delete(tempKey); } catch { /* best-effort temporary object cleanup */ }
    }
  }
}
