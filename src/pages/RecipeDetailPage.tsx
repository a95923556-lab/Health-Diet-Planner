import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Bookmark, Clock, Plus, ShoppingBasket } from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import { useI18n } from '../i18n/I18nContext';
import { scaleRecipeNutrition } from '../lib/nutrition/calculations';
import { findAllergenConflicts } from '../lib/validation/safety';
import { getTodayIso } from '../data/seedData';
import { useCatalogRecipes } from '../lib/recipeCatalog';

export function RecipeDetailPage() {
  const { recipeId } = useParams();
  const { state, allUserAllergens, toggleSavedRecipe, addDiaryEntry, addGroceryItem } = useAppState();
  const { showToast } = useToast();
  const { language } = useI18n();
  const { recipes: catalogRecipes, loading: catalogLoading } = useCatalogRecipes();

  const recipe = [...state.recipes, ...catalogRecipes].find((r) => r.id === recipeId);
  const [servings, setServings] = useState(recipe?.servings ?? 2);
  useEffect(() => { if (recipe) setServings(recipe.servings); }, [recipe?.id]);

  if (!recipe && catalogLoading) {
    return <div className="min-h-screen grid place-items-center text-sm text-[#58665E]">Loading recipe…</div>;
  }

  if (!recipe) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F6F8F6]">
        <PublicHeader />
        <main className="flex-1 flex items-center justify-center p-6">
          <Card className="p-8 text-center">
            <h1 className="font-display text-xl font-bold text-[#192820]">Recipe not found</h1>
            <Link to="/recipes" className="mt-4 inline-block"><Button>Browse Recipes</Button></Link>
          </Card>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const saved = state.savedRecipeIds.includes(recipe.id);
  const conflicts = findAllergenConflicts(recipe.allergen_codes, allUserAllergens);
  const scaleFactor = servings / Math.max(1, recipe.servings);
  const scaledTotal = scaleRecipeNutrition(
    {
      calories: recipe.nutrition.calories_per_serving,
      protein: recipe.nutrition.protein_g,
      carbs: recipe.nutrition.carbs_g,
      fat: recipe.nutrition.fat_g,
      fiber: recipe.nutrition.fiber_g,
    },
    1,
    1
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F6]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <Link to="/recipes" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#58665E] hover:text-[#192820]">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back to Recipes
        </Link>

        <Card className="overflow-hidden">
          <div className="grid md:grid-cols-12">
            <div className="md:col-span-5">
              <FoodVisual theme={recipe.visual_theme} imageSrc={recipe.image_url || (recipe.id === 'rec-644' ? 'https://res.cloudinary.com/solin-fitness/image/upload/c_scale%2Cw_800%2Cq_auto%2Cf_auto/single-meal-images/qaqukcjy6fvzpzxqowdu' : recipe.id === 'rec-645' ? 'https://res.cloudinary.com/solin-fitness/image/upload/c_scale%2Cw_800%2Cq_auto%2Cf_auto/single-meal-images/qx0rxutyswhl384qc8th' : undefined)} className="h-64 md:h-full w-full" alt={recipe.title} />
            </div>
            <div className="md:col-span-7 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="primary">{recipe.cuisine}</Badge>
                  {recipe.verified_by && <Badge tone="info">{recipe.verified_by}</Badge>}
                  {recipe.is_ai_generated && <Badge tone="accent">AI Draft Saved</Badge>}
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-[#58665E] tabular-nums">
                  <Clock className="h-3.5 w-3.5" /> {recipe.prep_time_min + recipe.cook_time_min} min total
                </span>
              </div>

              <h1 className="font-display text-2xl font-bold text-[#192820]">
                {language === 'ur' && recipe.title_ur ? recipe.title_ur : recipe.title}
              </h1>
              <p className="text-sm text-[#58665E] leading-relaxed">
                {language === 'ur' && recipe.summary_ur ? recipe.summary_ur : recipe.summary}
              </p>

              {conflicts.length > 0 && (
                <Alert tone="error" title="Allergen Caution">
                  <AlertTriangle className="h-4 w-4 inline me-1" />
                  This recipe contains <strong>{conflicts.join(', ')}</strong>, which conflicts with your profile exclusions.
                </Alert>
              )}

              {!state.preferences.hide_calorie_numbers && (
                <div className="grid grid-cols-5 gap-2 text-center pt-1">
                  {[
                    { label: 'kcal est.', val: scaledTotal.calories },
                    { label: 'Protein', val: `${scaledTotal.protein}g` },
                    { label: 'Carbs', val: `${scaledTotal.carbs}g` },
                    { label: 'Fat', val: `${scaledTotal.fat}g` },
                    { label: 'Fiber', val: `${scaledTotal.fiber}g` },
                  ].map((m) => (
                    <div key={m.label} className="rounded-xl bg-[#EEF3EF] p-2.5">
                      <p className="text-[10px] text-[#58665E]">{m.label}</p>
                      <p className="text-xs font-bold text-[#192820] tabular-nums">{m.val}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  onClick={() => {
                    addDiaryEntry({
                      date_iso: getTodayIso(),
                      slot: 'lunch',
                      recipe_id: recipe.id,
                      name: recipe.title,
                      servings: 1,
                      grams: 320,
                      calories_kcal: recipe.nutrition.calories_per_serving,
                      protein_g: recipe.nutrition.protein_g,
                      carbs_g: recipe.nutrition.carbs_g,
                      fat_g: recipe.nutrition.fat_g,
                      fiber_g: recipe.nutrition.fiber_g,
                      source_badge: recipe.is_ai_generated ? 'AI Estimate' : 'Internal',
                    });
                    showToast('Logged 1 serving to your food diary.');
                  }}
                >
                  <Plus className="h-4 w-4" /> Log 1 Serving
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    recipe.ingredients.forEach((ing) => {
                      addGroceryItem(ing.name, 'Produce', `${(ing.quantity * scaleFactor).toFixed(1).replace(/\.0$/, '')} ${ing.unit}`);
                    });
                    showToast(`Added ${recipe.ingredients.length} ingredients to Grocery List.`);
                  }}
                >
                  <ShoppingBasket className="h-4 w-4" /> Add to Grocery
                </Button>
                <Button variant={saved ? 'secondary' : 'outline'} onClick={() => toggleSavedRecipe(recipe.id)}>
                  <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
                  {saved ? 'Saved' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-12">
          <Card className="md:col-span-5 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#192820]">Ingredients</h2>
              <div className="flex items-center gap-2 rounded-lg border border-[#E1E9E3] px-2 py-1 text-xs">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  aria-label="Decrease servings"
                  className="px-1.5 font-bold cursor-pointer"
                >
                  −
                </button>
                <span className="tabular-nums font-semibold">{servings} srv</span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(12, s + 1))}
                  aria-label="Increase servings"
                  className="px-1.5 font-bold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm">
              {recipe.ingredients.map((ing) => (
                <li key={ing.id} className="flex items-center justify-between border-b border-[#EEF3EF] pb-2">
                  <span className="text-[#192820]">{language === 'ur' && ing.name_ur ? ing.name_ur : ing.name}</span>
                  <span className="text-xs font-medium text-[#58665E] tabular-nums">
                    {(ing.quantity * scaleFactor).toFixed(1).replace(/\.0$/, '')} {ing.unit}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-[#58665E]">
              Always verify physical packaging for allergen and cross-contact disclosures.
            </p>
          </Card>

          <Card className="md:col-span-7 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#192820]">Preparation Steps</h2>
            <ol className="space-y-4">
              {recipe.steps.map((st) => (
                <li key={st.id} className="flex gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E7F4ED] text-xs font-bold text-[#104B38] tabular-nums">
                    {st.step_number}
                  </span>
                  <p className="leading-relaxed text-[#192820]">
                    {language === 'ur' && st.instruction_ur ? st.instruction_ur : st.instruction_en}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
