import {
  aiText,
  authenticate,
  consumeAiQuota,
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

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > 2000) return json({ error: 'Message must be between 1 and 2,000 characters.' }, 400);
  if (!env.AI) return json({ error: 'AI service is not configured yet.' }, 503);

  const savedAllergens = await loadUserAllergens(user, request, env);
  if (isResponse(savedAllergens)) return savedAllergens;
  const allergens = mergeAllergens(savedAllergens, body.allergens);

  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const safeHistory = history.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return [];
    return [{ role, content: content.slice(0, 1200) }];
  });

  const language = body.language === 'ur' ? 'Urdu' : 'English';
  const allergenText = allergens.length ? allergens.join(', ') : 'No saved allergens';
  const system = [
    'You are a cautious general nutrition education assistant for adults.',
    'Do not diagnose, prescribe, recommend medication or supplement treatment, or promise health or weight outcomes.',
    'For urgent symptoms, pregnancy/breastfeeding, eating-disorder concerns, minors, or complex chronic conditions, set a clear safety boundary and recommend an appropriately qualified clinician or registered dietitian.',
    'Never suggest foods containing the user allergens listed below. If safety cannot be established, say so and suggest checking labels or consulting a professional.',
    'Nutrition numbers are estimates unless based on a verified label or database. Do not invent clinical certainty.',
    'Keep advice practical, respectful, non-judgmental, and in the requested language.',
    `Saved user allergens: ${allergenText}.`,
    `Respond in ${language}.`,
  ].join(' ');

  const model = env.AI_MODEL_CHAT || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  const quotaError = await consumeAiQuota(request, env, 'chat', model);
  if (quotaError) return quotaError;

  try {
    const result = await env.AI.run(model, {
      messages: [
        { role: 'system', content: system },
        ...safeHistory,
        { role: 'user', content: message },
      ],
      max_tokens: 700,
      temperature: 0.25,
    });
    const reply = aiText(result).trim();
    if (!reply) return json({ error: 'The AI service returned an empty response. Please try again.' }, 502);

    const safety = /pregnan|breastfeed|eating disorder|self[- ]harm|suicid|chest pain|faint|severe pain|diabetes|kidney disease|medication|medicine/i.test(message)
      ? 'This is general information only. For personal medical concerns, pregnancy, medication questions, or complex conditions, contact a qualified healthcare professional.'
      : undefined;

    return json({
      reply,
      modelUsed: model,
      thinkingUsed: false,
      safetyBanner: safety,
    });
  } catch {
    return json({ error: 'The AI assistant is temporarily unavailable. Please try again shortly.' }, 502);
  }
}
