import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { calculateNutritionTargets } from '../lib/nutrition/calculations';
import { formatEnergy } from '../lib/units/conversions';
import type { DietPlan, GoalType, MealSlot } from '../types/schema';

export function DietPlanBuilderPage() {
  const { state, allUserAllergens, setActivePlan } = useAppState();
  const { language } = useI18n();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [goalType, setGoalType] = useState<GoalType>(state.healthProfile.goal_type);
  const [cuisines, setCuisines] = useState(state.healthProfile.cuisine_preferences.join(', ') || 'Mediterranean, South Asian');
  const [cookTime, setCookTime] = useState(state.healthProfile.cooking_time_limit_min);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draftPlan, setDraftPlan] = useState<DietPlan | null>(null);
  const [modelMeta, setModelMeta] = useState<{ model: string; conflicts: string[] } | null>(null);

  const previewTargets = calculateNutritionTargets({
    birthYear: state.healthProfile.birth_year,
    sexForCalc: state.healthProfile.sex_for_calc,
    heightCm: state.healthProfile.height_cm,
    weightKg: state.healthProfile.current_weight_kg,
    activityLevel: state.healthProfile.activity_level,
    goalType,
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state.healthProfile.safety_flagged) {
      setError('Automated diet plan generation is paused due to your onboarding health safety disclosure. Please consult a qualified nutritionist.');
      return;
    }
    setLoading(true);
    setError('');
    setDraftPlan(null);
    setModelMeta(null);

    try {
      const resp = await fetch('/api/ai/diet-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthYear: state.healthProfile.birth_year,
          sexForCalc: state.healthProfile.sex_for_calc,
          heightCm: state.healthProfile.height_cm,
          weightKg: state.healthProfile.current_weight_kg,
          activityLevel: state.healthProfile.activity_level,
          goalType,
          allergens: allUserAllergens,
          dietaryRestrictions: state.dietaryRestrictions,
          cuisines: cuisines.split(',').map((s) => s.trim()).filter(Boolean),
          cookingTimeLimitMin: cookTime,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data?.error || 'Unable to generate AI diet plan right now.');
        return;
      }

      const today = new Date();
      const planId = `plan-ai-${Date.now()}`;
      const generated: DietPlan = {
        id: planId,
        user_id: 'demo-user',
        title: data.plan.title || 'Personalized AI Plan Draft',
        goal_type: goalType,
        target_calories_kcal: data.targets.targetCaloriesKcal,
        target_protein_g: data.targets.targetProteinG,
        target_carbs_g: data.targets.targetCarbsG,
        target_fat_g: data.targets.targetFatG,
        target_fiber_g: data.targets.targetFiberG,
        formula_version: data.targets.formulaVersion,
        is_ai_draft: true,
        status: 'draft',
        summary_note: data.plan.summary_note || 'Review all meals and allergen labels before saving.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        days: (data.plan.days || []).slice(0, 7).map((d: { day_index: number; label: string; meals: Array<{ slot: string; title: string; calories_est: number; protein_g: number; carbs_g: number; fat_g: number; fiber_g?: number; prep_time_min?: number; allergen_codes?: string[]; notes?: string }> }, idx: number) => {
          const dt = new Date(today);
          dt.setDate(today.getDate() + idx);
          const dayId = `${planId}-d${idx}`;
          return {
            id: dayId,
            diet_plan_id: planId,
            day_index: idx,
            date_iso: dt.toISOString().slice(0, 10),
            label: d.label || `Day ${idx + 1}`,
            meals: (d.meals || []).map((m, mi) => ({
              id: `${dayId}-m${mi}`,
              diet_plan_day_id: dayId,
              slot: (['breakfast', 'lunch', 'dinner', 'snack'].includes(m.slot?.toLowerCase())
                ? m.slot.toLowerCase()
                : 'lunch') as MealSlot,
              title: m.title,
              calories_est: Math.round(m.calories_est || 400),
              protein_g: Math.round(m.protein_g || 20),
              carbs_g: Math.round(m.carbs_g || 40),
              fat_g: Math.round(m.fat_g || 12),
              fiber_g: Math.round(m.fiber_g || 6),
              visual_theme: mi === 0 ? 'oatmeal' : mi === 1 ? 'bowl' : mi === 2 ? 'dal' : 'yogurt',
              prep_time_min: m.prep_time_min || 20,
              allergen_codes: m.allergen_codes || [],
              notes: m.notes,
              is_completed: false,
            })),
          };
        }),
      };

      setDraftPlan(generated);
      setModelMeta({ model: data.modelUsed, conflicts: data.allergenConflictsDetected || [] });
      showToast('AI draft ready for review — confirm to save as your active plan.');
    } catch {
      setError('Network error reaching AI service. Please check your connection and retry.');
    } finally {
      setLoading(false);
    }
  };

  const acceptDraft = () => {
    if (!draftPlan) return;
    setActivePlan({ ...draftPlan, status: 'active' });
    showToast('Draft saved as your active weekly plan.');
    navigate(`/app/diet-plans/${draftPlan.id}`);
  };

  return (
    <AppShell
      title="AI Diet Plan Builder"
      subtitle="Deterministic adult targets first, then deep-thinking meal drafting"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-6 space-y-5 h-fit">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#176B4D]" />
            <h2 className="font-display text-lg font-bold text-[#192820]">Configure Plan Draft</h2>
          </div>

          {state.healthProfile.safety_flagged && (
            <Alert tone="warning" title="Automated Planning Paused">
              Because of your health safety disclosure, automated plans are blocked. Please{' '}
              <Link to="/nutritionists" className="underline font-semibold">request review from a nutritionist</Link>.
            </Alert>
          )}

          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label htmlFor="dpb-goal" className="block text-xs font-medium text-[#192820] mb-1">Goal Focus</label>
              <select
                id="dpb-goal"
                value={goalType}
                onChange={(e) => setGoalType(e.target.value as GoalType)}
                className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="energy_balance">Steady Daily Energy</option>
                <option value="maintain">Maintain Current Balance</option>
                <option value="gradual_loss">Gentle Weight Reduction</option>
                <option value="muscle_support">Strength & Protein Support</option>
                <option value="heart_friendly">Heart-Friendly Eating</option>
                <option value="habit_consistency">Habit Consistency</option>
              </select>
            </div>

            <div>
              <label htmlFor="dpb-cuisines" className="block text-xs font-medium text-[#192820] mb-1">Preferred Cuisines</label>
              <input
                id="dpb-cuisines"
                type="text"
                value={cuisines}
                onChange={(e) => setCuisines(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="dpb-time" className="block text-xs font-medium text-[#192820] mb-1">
                Max Cooking Time: <span className="tabular-nums font-bold">{cookTime} min</span>
              </label>
              <input
                id="dpb-time"
                type="range"
                min={15}
                max={60}
                step={5}
                value={cookTime}
                onChange={(e) => setCookTime(Number(e.target.value))}
                className="w-full accent-[#176B4D]"
              />
            </div>

            <div className="rounded-xl bg-[#EEF3EF] p-3.5 space-y-2 text-xs">
              <p className="font-semibold text-[#192820]">Deterministic Baseline ({previewTargets.formulaVersion})</p>
              <div className="grid grid-cols-2 gap-2 tabular-nums text-[#58665E]">
                <span>Energy: <strong className="text-[#192820]">{formatEnergy(previewTargets.targetCaloriesKcal, state.preferences.energy_unit)}</strong></span>
                <span>Protein: <strong className="text-[#192820]">{previewTargets.targetProteinG} g</strong></span>
                <span>Carbs: <strong className="text-[#192820]">{previewTargets.targetCarbsG} g</strong></span>
                <span>Fiber: <strong className="text-[#192820]">{previewTargets.targetFiberG} g</strong></span>
              </div>
              <div className="flex flex-wrap gap-1 pt-1">
                {allUserAllergens.length > 0 ? allUserAllergens.map((a) => (
                  <Badge key={a} tone="error">Exclude: {a}</Badge>
                )) : <Badge tone="neutral">No allergens excluded</Badge>}
              </div>
            </div>

            <Button type="submit" disabled={loading || state.healthProfile.safety_flagged} className="w-full" size="lg">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating AI Draft...</> : <><Sparkles className="h-4 w-4" /> Generate 7-Day AI Draft</>}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          {error && (
            <Alert tone="error" title="AI Draft Could Not Complete">
              {error}
              <div className="mt-2">
                <Link to={`/app/diet-plans/${state.activePlan.id}`} className="font-semibold underline">
                  View your current active plan instead
                </Link>
              </div>
            </Alert>
          )}

          {!draftPlan && !loading && !error && (
            <Card className="p-8 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F4ED] text-[#176B4D]">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#192820]">Ready to draft your week</h3>
              <p className="text-sm text-[#58665E] max-w-md mx-auto">
                Our server-side AI uses high-depth reasoning (`gemini-helium`) to suggest 7 days of balanced meals matched to your deterministic targets and allergen exclusions. Nothing changes until you review and save the draft.
              </p>
              <div className="pt-2">
                <Link to={`/app/diet-plans/${state.activePlan.id}`}>
                  <Button variant="outline" size="sm">Open Existing Active Plan</Button>
                </Link>
              </div>
            </Card>
          )}

          {draftPlan && (
            <Card className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge tone="accent">Draft — Review Before Saving</Badge>
                    {modelMeta && <Badge tone="neutral">{modelMeta.model}</Badge>}
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#192820]">{draftPlan.title}</h2>
                  <p className="text-xs text-[#58665E] mt-1">{draftPlan.summary_note}</p>
                </div>
                <Button onClick={acceptDraft}>
                  <CheckCircle2 className="h-4 w-4" /> Save as Active Plan
                </Button>
              </div>

              {modelMeta && modelMeta.conflicts.length > 0 && (
                <Alert tone="warning" title="Allergen Review Flagged">
                  <AlertTriangle className="h-4 w-4 inline me-1" />
                  Check these generated meals carefully: {modelMeta.conflicts.join('; ')}.
                </Alert>
              )}

              <div className="space-y-3">
                {draftPlan.days.slice(0, 3).map((day) => (
                  <div key={day.id} className="rounded-xl border border-[#E1E9E3] p-4">
                    <p className="font-display text-sm font-bold text-[#192820] mb-2">{day.label}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {day.meals.map((meal) => (
                        <div key={meal.id} className="rounded-lg bg-[#F6F8F6] p-2.5 text-xs">
                          <span className="font-semibold uppercase text-[#176B4D]">{meal.slot}</span>
                          <p className="font-semibold text-[#192820] mt-0.5">{meal.title}</p>
                          <p className="text-[#58665E] tabular-nums">~{meal.calories_est} kcal · {meal.protein_g}g P · {meal.prep_time_min} min</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#58665E]">
                Showing first 3 days preview. Saving unlocks all {draftPlan.days.length} days inside Meal Planner & Grocery List.
              </p>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
