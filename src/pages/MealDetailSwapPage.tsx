import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowLeftRight, CheckCircle2, Plus } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import { findAllergenConflicts } from '../lib/validation/safety';
import { formatEnergy } from '../lib/units/conversions';
import { getTodayIso } from '../data/seedData';

export function MealDetailSwapPage() {
  const { mealId } = useParams();
  const { state, allUserAllergens, swapMeal, addDiaryEntry } = useAppState();
  const { showToast } = useToast();
  const navigate = useNavigate();

  let foundMeal = null;
  let foundDayLabel = '';
  for (const day of state.activePlan.days) {
    const m = day.meals.find((x) => x.id === mealId);
    if (m) {
      foundMeal = m;
      foundDayLabel = day.label;
      break;
    }
  }

  if (!foundMeal) {
    return (
      <AppShell title="Meal Not Found">
        <Card className="p-8 text-center">
          <p className="text-sm text-[#58665E]">We couldn’t locate that meal slot.</p>
          <Link to="/app/meal-planner" className="inline-block mt-4">
            <Button>Back to Meal Planner</Button>
          </Link>
        </Card>
      </AppShell>
    );
  }

  const currentConflicts = findAllergenConflicts(foundMeal.allergen_codes, allUserAllergens);
  const candidates = state.recipes.filter(
    (r) => r.status === 'published' && r.id !== foundMeal!.recipe_id
  );
  const hideCal = state.preferences.hide_calorie_numbers;

  return (
    <AppShell
      title={foundMeal.title}
      subtitle={`${foundDayLabel} · ${foundMeal.slot.toUpperCase()}`}
      actions={
        <Link to="/app/meal-planner">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" /> Back to Planner
          </Button>
        </Link>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 overflow-hidden h-fit">
          <FoodVisual theme={foundMeal.visual_theme} className="h-52 w-full" alt={foundMeal.title} />
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">{foundMeal.slot}</Badge>
              <Badge tone="neutral">{foundMeal.prep_time_min} min</Badge>
              {foundMeal.swapped_from_title && <Badge tone="info">Swapped</Badge>}
            </div>

            {currentConflicts.length > 0 && (
              <Alert tone="error" title="Allergen Warning">
                This meal lists: <strong>{currentConflicts.join(', ')}</strong>. Pick an allergen-free swap on the right.
              </Alert>
            )}

            {!hideCal && (
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-[#EEF3EF] p-2.5">
                  <p className="text-[10px] text-[#58665E]">Energy</p>
                  <p className="text-xs font-bold tabular-nums">{foundMeal.calories_est}</p>
                </div>
                <div className="rounded-xl bg-[#EEF3EF] p-2.5">
                  <p className="text-[10px] text-[#58665E]">Protein</p>
                  <p className="text-xs font-bold tabular-nums">{foundMeal.protein_g}g</p>
                </div>
                <div className="rounded-xl bg-[#EEF3EF] p-2.5">
                  <p className="text-[10px] text-[#58665E]">Carbs</p>
                  <p className="text-xs font-bold tabular-nums">{foundMeal.carbs_g}g</p>
                </div>
                <div className="rounded-xl bg-[#EEF3EF] p-2.5">
                  <p className="text-[10px] text-[#58665E]">Fiber</p>
                  <p className="text-xs font-bold tabular-nums">{foundMeal.fiber_g}g</p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  addDiaryEntry({
                    date_iso: getTodayIso(),
                    slot: foundMeal!.slot,
                    recipe_id: foundMeal!.recipe_id,
                    name: foundMeal!.title,
                    servings: 1,
                    grams: 300,
                    calories_kcal: foundMeal!.calories_est,
                    protein_g: foundMeal!.protein_g,
                    carbs_g: foundMeal!.carbs_g,
                    fat_g: foundMeal!.fat_g,
                    fiber_g: foundMeal!.fiber_g,
                    source_badge: 'Internal',
                  });
                  showToast('Logged meal to your food diary.');
                }}
              >
                <Plus className="h-4 w-4" /> Log to Diary
              </Button>
              {foundMeal.recipe_id && (
                <Link to={`/recipes/${foundMeal.recipe_id}`}>
                  <Button variant="outline">View Recipe</Button>
                </Link>
              )}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-7 p-5 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#192820]">Smart Meal Swaps</h2>
            <p className="text-xs text-[#58665E]">
              Every option is checked against your active allergen exclusions ({allUserAllergens.join(', ') || 'none'}).
            </p>
          </div>

          <div className="space-y-3">
            {candidates.map((r) => {
              const conflicts = findAllergenConflicts(r.allergen_codes, allUserAllergens);
              return (
                <div
                  key={r.id}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-3.5 rounded-xl border border-[#E1E9E3] p-3"
                >
                  <FoodVisual theme={r.visual_theme} className="h-16 w-20 rounded-lg shrink-0" alt={r.title} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-sm font-semibold text-[#192820] truncate">{r.title}</h3>
                    <p className="text-xs text-[#58665E] tabular-nums">
                      {r.cuisine} · {r.prep_time_min + r.cook_time_min} min
                      {!hideCal ? ` · ${formatEnergy(r.nutrition.calories_per_serving, state.preferences.energy_unit)}` : ''}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {conflicts.length > 0 ? (
                        <Badge tone="error">
                          <AlertTriangle className="h-3 w-3" /> Contains {conflicts.join(', ')}
                        </Badge>
                      ) : (
                        <Badge tone="primary">
                          <CheckCircle2 className="h-3 w-3" /> Allergen match clear
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    variant={conflicts.length > 0 ? 'outline' : 'primary'}
                    size="sm"
                    onClick={() => {
                      swapMeal(foundMeal!.id, r);
                      showToast(`Swapped to ${r.title}.`);
                      navigate('/app/meal-planner');
                    }}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" /> Swap
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
