import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { AdminShell } from '../components/LayoutShells';
import { Badge, Button, Card } from '../components/UI';
import { useToast } from '../components/ToastContext';
import { useAppState } from '../context/AppStateContext';
import { getSupabaseClient } from '../lib/supabase/client';
import { useCatalogRecipes } from '../lib/recipeCatalog';
import type { Recipe } from '../types/schema';

type RecipeStatus = 'draft' | 'published' | 'archived';
type Draft = {
  id: string;
  title: string;
  title_ur: string;
  slug: string;
  cuisine: string;
  region: string;
  summary: string;
  prep: string;
  cook: string;
  servings: string;
  difficulty: 'easy' | 'medium' | 'advanced';
  theme: Recipe['visual_theme'];
  imageUrl: string;
  ingredients: string;
  steps: string;
  tags: string;
  allergens: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  sodium: string;
};

const blankDraft = (): Draft => ({
  id: '', title: '', title_ur: '', slug: '', cuisine: 'Global', region: 'Global',
  summary: '', prep: '10', cook: '15', servings: '2', difficulty: 'easy',
  theme: 'bowl', imageUrl: '', ingredients: '', steps: '', tags: '', allergens: '',
  calories: '0', protein: '0', carbs: '0', fat: '0', fiber: '0', sodium: '0',
});

const inputClass = 'w-full rounded-xl border border-[#DDE6DF] bg-white px-3 py-2.5 text-sm text-[#192820] outline-none focus:border-[#176B4D] focus:ring-2 focus:ring-[#176B4D]/10';
const labelClass = 'mb-1.5 block text-xs font-semibold text-[#405047]';

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function draftFromRecipe(recipe: Recipe): Draft {
  return {
    id: recipe.id, title: recipe.title, title_ur: recipe.title_ur ?? '', slug: recipe.slug,
    cuisine: recipe.cuisine, region: recipe.region, summary: recipe.summary,
    prep: String(recipe.prep_time_min), cook: String(recipe.cook_time_min), servings: String(recipe.servings),
    difficulty: recipe.difficulty, theme: recipe.visual_theme, imageUrl: recipe.image_url ?? '',
    ingredients: recipe.ingredients.map((i) => [i.name, i.quantity, i.unit, i.grams].join(' | ')).join('\n'),
    steps: recipe.steps.map((s) => s.instruction_en).join('\n'),
    tags: recipe.tags.join(', '), allergens: recipe.allergen_codes.join(', '),
    calories: String(recipe.nutrition.calories_per_serving), protein: String(recipe.nutrition.protein_g),
    carbs: String(recipe.nutrition.carbs_g), fat: String(recipe.nutrition.fat_g),
    fiber: String(recipe.nutrition.fiber_g), sodium: String(recipe.nutrition.sodium_mg),
  };
}

export function AdminRecipesPage() {
  const { state } = useAppState();
  const { showToast } = useToast();
  const { recipes: cloudRecipes, loading, error, reload } = useCatalogRecipes();
  const [selectedId, setSelectedId] = useState('');
  const [draft, setDraft] = useState<Draft>(blankDraft());
  const [saving, setSaving] = useState(false);
  const client = getSupabaseClient();

  const recipes = useMemo(() => {
    const byId = new Map<string, Recipe>();
    [...state.recipes, ...cloudRecipes].forEach((recipe) => byId.set(recipe.id, recipe));
    return [...byId.values()].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }, [state.recipes, cloudRecipes]);

  useEffect(() => {
    if (!selectedId) return;
    const selected = recipes.find((recipe) => recipe.id === selectedId);
    if (selected) setDraft(draftFromRecipe(selected));
  }, [selectedId]);

  const update = (key: keyof Draft, value: string) => setDraft((current) => ({ ...current, [key]: value }));

  const startNew = () => {
    setSelectedId('');
    setDraft(blankDraft());
  };

  const save = async (status: RecipeStatus) => {
    if (!client || !state.isAuthenticated || state.role !== 'admin') {
      showToast('Admin sign-in is required to save recipes.', 'error');
      return;
    }
    if (!draft.title.trim() || !draft.summary.trim() || !draft.cuisine.trim()) {
      showToast('Recipe title, summary and cuisine are required.', 'error');
      return;
    }

    const ingredients = draft.ingredients.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
      const [name = '', quantity = '1', unit = 'serving', grams = '0'] = line.split('|').map((part) => part.trim());
      return { name, quantity: Number(quantity), unit, grams: Number(grams) };
    });
    const steps = draft.steps.split('\n').map((line) => line.trim()).filter(Boolean)
      .map((instruction_en, index) => ({ step_number: index + 1, instruction_en }));
    if (!ingredients.length || ingredients.some((item) => !item.name || !Number.isFinite(item.quantity) || !Number.isFinite(item.grams)) || !steps.length) {
      showToast('Add at least one valid ingredient and one preparation step.', 'error');
      return;
    }
    if (draft.imageUrl.trim()) {
      try {
        const parsed = new URL(draft.imageUrl.trim());
        if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('Invalid image URL');
      } catch {
        showToast('Image URL must be a valid http or https link.', 'error');
        return;
      }
    }

    const number = (value: string) => Math.max(0, Number(value) || 0);
    const payload = {
      ...(draft.id ? { id: draft.id } : {}),
      title: draft.title.trim(),
      title_ur: draft.title_ur.trim() || null,
      slug: slugify(draft.slug || draft.title),
      cuisine: draft.cuisine.trim(),
      region: draft.region.trim() || 'Global',
      summary: draft.summary.trim(),
      prep_time_min: Math.round(number(draft.prep)),
      cook_time_min: Math.round(number(draft.cook)),
      servings: Math.max(1, Math.round(number(draft.servings))),
      difficulty: draft.difficulty,
      image_url: draft.imageUrl.trim() || null,
      visual_theme: draft.theme,
      status,
      ingredients,
      steps,
      tags: draft.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      allergens: draft.allergens.split(',').map((code) => code.trim().toLowerCase()).filter(Boolean),
      nutrition: {
        calories_per_serving: number(draft.calories), protein_g: number(draft.protein),
        carbs_g: number(draft.carbs), fat_g: number(draft.fat),
        fiber_g: number(draft.fiber), sodium_mg: number(draft.sodium),
      },
    };

    setSaving(true);
    const { data, error: saveError } = await client.rpc('admin_save_recipe', { p_recipe: payload });
    setSaving(false);
    if (saveError) {
      showToast(saveError.message.includes('Unknown allergen') ? saveError.message : 'Recipe save failed. Check the fields and try again.', 'error');
      return;
    }
    await reload();
    setSelectedId(String(data));
    showToast(status === 'published' ? 'Recipe published on the public Recipes page.' : 'Recipe saved as a draft.');
  };

  const remove = async () => {
    if (!client || !draft.id || !/^[0-9a-f-]{36}$/i.test(draft.id)) return;
    if (!window.confirm('Delete this recipe permanently? This also removes its ingredients, steps and nutrition record.')) return;
    const { error: deleteError } = await client.from('recipes').delete().eq('id', draft.id);
    if (deleteError) {
      showToast('Recipe could not be deleted. Please try again.', 'error');
      return;
    }
    setSelectedId('');
    setDraft(blankDraft());
    await reload();
    showToast('Recipe deleted.');
  };

  return (
    <AdminShell title="Recipe Management" badgeText="Admin Only">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/admin/catalog" className="inline-flex items-center gap-1 text-xs font-medium text-[#58665E] hover:text-[#176B4D]"><ArrowLeft className="h-3.5 w-3.5" /> Back to Catalog</Link>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#192820]">Manage Recipes</h1>
            <p className="mt-1 text-sm text-[#58665E]">Create, edit, save drafts and publish recipes to the public website.</p>
          </div>
          <Button onClick={startNew}><Plus className="h-4 w-4" /> New Recipe</Button>
        </div>

        {error && <div className="rounded-xl border border-[#EED9B4] bg-[#FDF6E8] p-3 text-sm text-[#7D4F09]">{error}</div>}

        <div className="grid gap-5 xl:grid-cols-12">
          <Card className="overflow-hidden xl:col-span-4">
            <div className="flex items-center justify-between border-b border-[#E1E9E3] px-4 py-3">
              <h2 className="font-semibold text-sm text-[#192820]">Recipe Library</h2>
              <Badge tone="neutral">{recipes.length}</Badge>
            </div>
            <div className="max-h-[720px] divide-y divide-[#EEF3EF] overflow-y-auto">
              {loading && <p className="p-4 text-sm text-[#58665E]">Loading recipes…</p>}
              {!loading && recipes.length === 0 && <p className="p-4 text-sm text-[#58665E]">No recipes found yet. Create your first recipe.</p>}
              {recipes.map((recipe) => (
                <button key={recipe.id} type="button" onClick={() => setSelectedId(recipe.id)} className={`w-full px-4 py-3 text-left transition hover:bg-[#F6F8F6] ${selectedId === recipe.id ? 'bg-[#E7F4ED]' : ''}`}>
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-[#192820]">{recipe.title}</span>
                    <Badge tone={recipe.status === 'published' ? 'primary' : recipe.status === 'draft' ? 'warning' : 'neutral'}>{recipe.status}</Badge>
                  </span>
                  <span className="mt-1 block text-[11px] text-[#58665E]">{recipe.cuisine} · {recipe.prep_time_min + recipe.cook_time_min} min</span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="space-y-5 p-5 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#192820]">{draft.id ? 'Edit Recipe' : 'Create Recipe'}</h2>
              {draft.id && <Button size="sm" variant="danger" onClick={() => void remove()}><Trash2 className="h-4 w-4" /> Delete</Button>}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label><span className={labelClass}>Recipe title *</span><input className={inputClass} value={draft.title} onChange={(e) => update('title', e.target.value)} placeholder="e.g. Grilled Chicken Grain Bowl" /></label>
              <label><span className={labelClass}>Urdu title</span><input className={inputClass} value={draft.title_ur} onChange={(e) => update('title_ur', e.target.value)} placeholder="اختیاری" /></label>
              <label><span className={labelClass}>URL slug</span><input className={inputClass} value={draft.slug} onChange={(e) => update('slug', e.target.value)} placeholder={slugify(draft.title) || 'recipe-url-slug'} /></label>
              <label><span className={labelClass}>Cuisine *</span><input className={inputClass} value={draft.cuisine} onChange={(e) => update('cuisine', e.target.value)} placeholder="South Asian" /></label>
              <label><span className={labelClass}>Region</span><input className={inputClass} value={draft.region} onChange={(e) => update('region', e.target.value)} /></label>
              <label><span className={labelClass}>Image URL (optional)</span><input className={inputClass} value={draft.imageUrl} onChange={(e) => update('imageUrl', e.target.value)} placeholder="https://…" /></label>
            </div>
            <label className="block"><span className={labelClass}>Short description *</span><textarea className={inputClass} rows={3} value={draft.summary} onChange={(e) => update('summary', e.target.value)} placeholder="Describe the recipe and what makes it useful." /></label>

            <div className="grid gap-3 sm:grid-cols-4">
              <label><span className={labelClass}>Prep (min)</span><input type="number" min="0" className={inputClass} value={draft.prep} onChange={(e) => update('prep', e.target.value)} /></label>
              <label><span className={labelClass}>Cook (min)</span><input type="number" min="0" className={inputClass} value={draft.cook} onChange={(e) => update('cook', e.target.value)} /></label>
              <label><span className={labelClass}>Servings</span><input type="number" min="1" className={inputClass} value={draft.servings} onChange={(e) => update('servings', e.target.value)} /></label>
              <label><span className={labelClass}>Difficulty</span><select className={inputClass} value={draft.difficulty} onChange={(e) => update('difficulty', e.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="advanced">Advanced</option></select></label>
            </div>

            <div>
              <label className={labelClass}>Ingredients * — one per line: name | quantity | unit | grams</label>
              <textarea className={inputClass} rows={5} value={draft.ingredients} onChange={(e) => update('ingredients', e.target.value)} placeholder={'Chicken breast | 150 | g | 150\nBrown rice | 0.5 | cup | 95\nOlive oil | 1 | tsp | 5'} />
            </div>
            <div>
              <label className={labelClass}>Preparation steps * — one step per line</label>
              <textarea className={inputClass} rows={5} value={draft.steps} onChange={(e) => update('steps', e.target.value)} placeholder={'Prepare and season the ingredients.\nCook until done, then serve.'} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label><span className={labelClass}>Tags (comma separated)</span><input className={inputClass} value={draft.tags} onChange={(e) => update('tags', e.target.value)} placeholder="High Protein, High Fiber" /></label>
              <label><span className={labelClass}>Allergen codes (comma separated)</span><input className={inputClass} value={draft.allergens} onChange={(e) => update('allergens', e.target.value)} placeholder="milk, peanuts, wheat" /></label>
            </div>

            <div>
              <p className={labelClass}>Nutrition per serving (estimates)</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {([
                  ['calories', 'Calories (kcal)'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'],
                  ['fat', 'Fat (g)'], ['fiber', 'Fiber (g)'], ['sodium', 'Sodium (mg)'],
                ] as const).map(([key, title]) => (
                  <label key={key}><span className={labelClass}>{title}</span><input type="number" min="0" step="0.1" className={inputClass} value={draft[key]} onChange={(e) => update(key, e.target.value)} /></label>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-[#58665E]">Nutrition values are saved as estimates. Verify them against reliable food data before publishing.</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E1E9E3] pt-4">
              <label className="flex items-center gap-2 text-xs text-[#58665E]"><span>Food visual style</span><select className="rounded-lg border border-[#DDE6DF] bg-white px-2 py-1.5" value={draft.theme} onChange={(e) => update('theme', e.target.value)}>{(['bowl','salmon','dal','oatmeal','salad','wrap','soup','stirfry','yogurt','rice'] as const).map((theme) => <option key={theme} value={theme}>{theme}</option>)}</select></label>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" disabled={saving} onClick={() => void save('draft')}><Save className="h-4 w-4" /> Save Draft</Button>
                <Button disabled={saving} loading={saving} onClick={() => void save('published')}>{saving ? 'Saving…' : 'Publish Recipe'}</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
