import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ChefHat, Loader2, Sparkles } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import type { Recipe } from '../types/schema';
import { getAuthenticatedHeaders } from '../lib/api/authHeaders';

export function AiRecipeCreatorPage() {
  const { state, allUserAllergens, addCustomRecipe } = useAppState();
  const { language } = useI18n();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [ingredientsText, setIngredientsText] = useState('chickpeas, spinach, tomatoes, cumin, quinoa');
  const [cuisine, setCuisine] = useState('South Asian');
  const [servings, setServings] = useState(2);
  const [maxTimeMin, setMaxTimeMin] = useState(30);
  const [deepThinking, setDeepThinking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<Recipe | null>(null);
  const [crossNote, setCrossNote] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const ingredients = ingredientsText.split(',').map((s) => s.trim()).filter(Boolean);
    if (ingredients.length === 0) {
      setError('Enter at least one ingredient.');
      return;
    }
    setLoading(true);
    setError('');
    setDraft(null);

    try {
      const resp = await fetch('/api/ai/recipe', {
        method: 'POST',
        headers: await getAuthenticatedHeaders(),
        body: JSON.stringify({
          ingredients,
          cuisine,
          servings,
          maxTimeMin,
          allergens: allUserAllergens,
          dietaryRestrictions: state.dietaryRestrictions,
          deepThinking,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data?.error || 'Could not generate recipe right now.');
        return;
      }
      const r = data.recipe;
      const id = `rec-ai-${Date.now()}`;
      setCrossNote(r.cross_contact_note || 'Review all packaged spice blends and sauces for allergen cross-contact.');
      setDraft({
        id,
        title: r.title,
        slug: id,
        cuisine: r.cuisine || cuisine,
        region: 'Custom AI',
        summary: r.summary,
        prep_time_min: r.prep_time_min || 10,
        cook_time_min: r.cook_time_min || 20,
        servings: r.servings || servings,
        difficulty: 'easy',
        visual_theme: 'bowl',
        status: 'published',
        is_ai_generated: true,
        tags: ['AI Created', 'Estimate'],
        allergen_codes: r.allergen_codes || [],
        ingredients: (r.ingredients || []).map((ing: { name: string; quantity: number; unit: string; grams: number }, idx: number) => ({
          id: `${id}-i${idx}`,
          recipe_id: id,
          name: ing.name,
          quantity: ing.quantity,
          unit: ing.unit,
          grams: ing.grams,
        })),
        steps: (r.steps || []).map((stepText: string, idx: number) => ({
          id: `${id}-s${idx}`,
          recipe_id: id,
          step_number: idx + 1,
          instruction_en: stepText,
        })),
        nutrition: {
          recipe_id: id,
          calories_per_serving: Math.round(r.nutrition_per_serving?.calories || 380),
          protein_g: Math.round(r.nutrition_per_serving?.protein_g || 16),
          carbs_g: Math.round(r.nutrition_per_serving?.carbs_g || 45),
          fat_g: Math.round(r.nutrition_per_serving?.fat_g || 12),
          fiber_g: Math.round(r.nutrition_per_serving?.fiber_g || 8),
          sodium_mg: Math.round(r.nutrition_per_serving?.sodium_mg || 280),
          is_estimate: true,
        },
        updated_at: new Date().toISOString().slice(0, 10),
      });
    } catch {
      setError('Network error reaching AI recipe service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell title="AI Recipe Creator" subtitle="Custom allergen-checked recipes from pantry ingredients">
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-6 h-fit">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="flex items-center gap-2">
              <ChefHat className="h-5 w-5 text-[#176B4D]" />
              <h2 className="font-display text-lg font-bold text-[#192820]">What do you have?</h2>
            </div>

            <div>
              <label htmlFor="air-ing" className="block text-xs font-medium text-[#192820] mb-1">
                Ingredients (comma-separated)
              </label>
              <textarea
                id="air-ing"
                rows={3}
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="air-cuisine" className="block text-xs font-medium text-[#192820] mb-1">Cuisine</label>
                <select
                  id="air-cuisine"
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
                >
                  <option>South Asian</option>
                  <option>Mediterranean</option>
                  <option>Middle Eastern</option>
                  <option>East Asian</option>
                  <option>Modern Global</option>
                </select>
              </div>
              <div>
                <label htmlFor="air-srv" className="block text-xs font-medium text-[#192820] mb-1">Servings</label>
                <input
                  id="air-srv"
                  type="number"
                  min={1}
                  max={12}
                  value={servings}
                  onChange={(e) => setServings(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="air-time" className="block text-xs font-medium text-[#192820] mb-1">
                Max Time: <span className="tabular-nums font-bold">{maxTimeMin} min</span>
              </label>
              <input
                id="air-time"
                type="range"
                min={15}
                max={60}
                step={5}
                value={maxTimeMin}
                onChange={(e) => setMaxTimeMin(Number(e.target.value))}
                className="w-full accent-[#176B4D]"
              />
            </div>

            <label className="flex items-center gap-2.5 rounded-xl bg-[#EEF3EF] p-3 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={deepThinking}
                onChange={(e) => setDeepThinking(e.target.checked)}
                className="h-4 w-4 accent-[#176B4D]"
              />
              <span>Deep allergen & nutrition reasoning (`thinking_level: high`)</span>
            </label>

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating Recipe...</> : <><Sparkles className="h-4 w-4" /> Generate Recipe Draft</>}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          {error && <Alert tone="error" title="Could Not Generate Recipe">{error}</Alert>}
          {!draft && !loading && !error && (
            <Card className="p-8 text-center">
              <p className="font-display text-base font-bold text-[#192820]">Review before saving</p>
              <p className="mt-1 text-sm text-[#58665E]">
                Generated recipes appear here as an editable draft with estimated nutrition and cross-contact cautions.
              </p>
            </Card>
          )}
          {draft && (
            <Card className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Badge tone="accent">AI Draft · Estimate</Badge>
                  <h2 className="font-display text-xl font-bold text-[#192820] mt-1">{draft.title}</h2>
                  <p className="text-sm text-[#58665E]">{draft.summary}</p>
                </div>
                <Button
                  onClick={() => {
                    addCustomRecipe(draft);
                    showToast('Recipe saved to your collection.');
                    navigate(`/recipes/${draft.id}`);
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" /> Save Recipe
                </Button>
              </div>
              <FoodVisual theme={draft.visual_theme} className="h-56 w-full rounded-xl" alt={draft.title} />
              <Alert tone="warning">{crossNote}</Alert>
              <div className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <h3 className="font-semibold text-[#192820] mb-2">Ingredients</h3>
                  <ul className="space-y-1 text-xs text-[#58665E]">
                    {draft.ingredients.map((i) => (
                      <li key={i.id}>• {i.quantity} {i.unit} {i.name}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-[#192820] mb-2">Steps</h3>
                  <ol className="space-y-1 text-xs text-[#58665E]">
                    {draft.steps.map((s) => (
                      <li key={s.id}>{s.step_number}. {s.instruction_en}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
