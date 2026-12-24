import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Droplets,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../i18n/I18nContext';
import { getTodayIso } from '../data/seedData';
import { sumDiaryMacros } from '../lib/nutrition/calculations';
import { formatEnergy, formatFluid } from '../lib/units/conversions';

export function DashboardPage() {
  const {
    state,
    allUserAllergens,
    updatePreferences,
    toggleMealCompleted,
    addWaterLog,
    toggleHabitToday,
  } = useAppState();
  const { t } = useI18n();
  const today = getTodayIso();

  const todayMeals = state.activePlan.days[0]?.meals ?? [];
  const todayDiary = state.diaryEntries.filter((d) => d.date_iso === today);
  const totals = sumDiaryMacros(todayDiary);
  const waterMl = state.waterLogs
    .filter((w) => w.date_iso === today)
    .reduce((acc, w) => acc + w.amount_ml, 0);
  const waterPct = Math.min(100, Math.round((waterMl / state.preferences.hydration_target_ml) * 100));
  const hideCal = state.preferences.hide_calorie_numbers;

  return (
    <AppShell
      title={`${t('dashboard.greeting')}, ${state.userName.split(' ')[0]}`}
      subtitle={
        hideCal
          ? 'Habit & meal variety focus'
          : `${state.activePlan.title} · ${t('common.estimateBadge')}`
      }
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => updatePreferences({ hide_calorie_numbers: !hideCal })}
        >
          {hideCal ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {hideCal ? t('common.showCalories') : t('common.hideCalories')}
        </Button>
      }
    >
      <div className="space-y-6">
        {state.healthProfile.safety_flagged && (
          <Alert tone="warning" title="Safety-First Mode Active">
            Automated deficit targets are paused based on your onboarding health check. Explore balanced meals or{' '}
            <Link to="/nutritionists" className="underline font-semibold">request a registered dietitian review</Link>.
          </Alert>
        )}

        {hideCal && (
          <Alert tone="info">{t('dashboard.habitFocusNotice')}</Alert>
        )}

        {/* Top KPI summary row */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {!hideCal ? (
            <Card className="p-5">
              <p className="text-xs font-medium text-[#58665E]">Energy Logged (Est.)</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">
                {formatEnergy(totals.calories, state.preferences.energy_unit)}
              </p>
              <p className="mt-1 text-xs text-[#58665E] tabular-nums">
                of {formatEnergy(state.activePlan.target_calories_kcal, state.preferences.energy_unit)} target
              </p>
              <div className="mt-3 h-2 rounded-full bg-[#EEF3EF] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#176B4D]"
                  style={{ width: `${Math.min(100, Math.round((totals.calories / state.activePlan.target_calories_kcal) * 100))}%` }}
                />
              </div>
            </Card>
          ) : (
            <Card className="p-5">
              <p className="text-xs font-medium text-[#58665E]">Meals Logged Today</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">
                {todayDiary.length} meals
              </p>
              <p className="mt-1 text-xs text-[#176B4D]">Variety-first tracking active</p>
            </Card>
          )}

          <Card className="p-5">
            <p className="text-xs font-medium text-[#58665E]">Protein & Fiber (Est.)</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">
              {totals.protein} g <span className="text-sm font-normal text-[#58665E]">protein</span>
            </p>
            <p className="mt-1 text-xs text-[#58665E] tabular-nums">
              Fiber: {totals.fiber} g / {state.activePlan.target_fiber_g} g
            </p>
            <div className="mt-3 h-2 rounded-full bg-[#EEF3EF] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1A7A56]"
                style={{ width: `${Math.min(100, Math.round((totals.fiber / state.activePlan.target_fiber_g) * 100))}%` }}
              />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#58665E]">{t('dashboard.hydrationTitle')}</p>
              <span className="text-xs font-semibold text-[#176B4D] tabular-nums">{waterPct}%</span>
            </div>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">
              {formatFluid(waterMl, state.preferences.unit_system)}
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => addWaterLog(250)}>
                <Plus className="h-3.5 w-3.5" /> 250 ml
              </Button>
              <Link to="/app/hydration" className="text-xs font-medium text-[#176B4D] hover:underline">
                Open
              </Link>
            </div>
          </Card>

          <Card className="p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#58665E]">Active Allergen Filters</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {allUserAllergens.length > 0 ? (
                  allUserAllergens.map((alg) => (
                    <Badge key={alg} tone="error">{alg}</Badge>
                  ))
                ) : (
                  <Badge tone="neutral">None listed</Badge>
                )}
              </div>
            </div>
            <Link to="/app/diet-plans/create" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#176B4D] hover:underline">
              <Sparkles className="h-3.5 w-3.5" /> Build AI Diet Plan
            </Link>
          </Card>
        </div>

        {/* Main 2-column grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Today's meals */}
          <Card className="lg:col-span-8 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#192820]">{t('dashboard.todayMeals')}</h2>
                <p className="text-xs text-[#58665E]">Mark meals complete or open detail to swap safely.</p>
              </div>
              <Link to="/app/meal-planner">
                <Button variant="outline" size="sm">Full week</Button>
              </Link>
            </div>
            <div className="space-y-3">
              {todayMeals.map((meal) => (
                <div
                  key={meal.id}
                  className="flex items-center gap-3 rounded-xl border border-[#E1E9E3] p-3 hover:border-[#cdd8d0] transition-colors"
                >
                  <button
                    type="button"
                    aria-label={`Mark ${meal.title} as ${meal.is_completed ? 'not completed' : 'completed'}`}
                    onClick={() => toggleMealCompleted(meal.id)}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border cursor-pointer ${
                      meal.is_completed
                        ? 'bg-[#176B4D] border-[#176B4D] text-white'
                        : 'border-[#C5D2C9] bg-white hover:border-[#176B4D]'
                    }`}
                  >
                    {meal.is_completed && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <FoodVisual theme={meal.visual_theme} className="h-14 w-16 rounded-lg shrink-0" alt={meal.title} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#176B4D]">
                        {meal.slot}
                      </span>
                      <span className="text-[11px] text-[#58665E] tabular-nums">{meal.prep_time_min} min</span>
                    </div>
                    <Link
                      to={`/app/meal-planner/meal/${meal.id}`}
                      className={`block text-sm font-semibold truncate hover:text-[#176B4D] ${
                        meal.is_completed ? 'line-through text-[#58665E]' : 'text-[#192820]'
                      }`}
                    >
                      {meal.title}
                    </Link>
                    {!hideCal && (
                      <p className="text-xs text-[#58665E] tabular-nums">
                        {formatEnergy(meal.calories_est, state.preferences.energy_unit)} est. · {meal.protein_g}g P · {meal.fiber_g}g Fiber
                      </p>
                    )}
                  </div>
                  <Link to={`/app/meal-planner/meal/${meal.id}`}>
                    <Button variant="ghost" size="sm">Swap</Button>
                  </Link>
                </div>
              ))}
            </div>
          </Card>

          {/* Habits & quick actions */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-base font-bold text-[#192820]">{t('dashboard.habitsTitle')}</h2>
                <Link to="/app/hydration" className="text-xs font-medium text-[#176B4D] hover:underline">
                  Manage
                </Link>
              </div>
              <div className="space-y-2.5">
                {state.habits.map((h) => {
                  const done = state.habitLogs.some((l) => l.habit_id === h.id && l.date_iso === today && l.completed);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => toggleHabitToday(h.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-start text-xs cursor-pointer transition-colors ${
                        done
                          ? 'border-[#CBE5D6] bg-[#E7F4ED] text-[#104B38]'
                          : 'border-[#E1E9E3] bg-white text-[#192820] hover:bg-[#F6F8F6]'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          done ? 'bg-[#176B4D] border-[#176B4D] text-white' : 'border-[#C5D2C9]'
                        }`}
                      >
                        {done && <Check className="h-3 w-3" />}
                      </span>
                      <span className="font-medium">{h.title}</span>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h2 className="font-display text-base font-bold text-[#192820]">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-2">
                <Link to="/app/diary" className="rounded-xl border border-[#E1E9E3] p-3 text-xs font-medium text-[#192820] hover:bg-[#EEF3EF]">
                  Log Food
                </Link>
                <Link to="/app/grocery-list" className="rounded-xl border border-[#E1E9E3] p-3 text-xs font-medium text-[#192820] hover:bg-[#EEF3EF]">
                  Grocery List
                </Link>
                <Link to="/app/food-scanner" className="rounded-xl border border-[#E1E9E3] p-3 text-xs font-medium text-[#192820] hover:bg-[#EEF3EF]">
                  Scan Photo
                </Link>
                <Link to="/app/assistant" className="rounded-xl border border-[#E1E9E3] p-3 text-xs font-medium text-[#192820] hover:bg-[#EEF3EF]">
                  Ask Assistant
                </Link>
              </div>
              <Link to="/nutritionists" className="flex items-center justify-between rounded-xl bg-[#EEF3EF] px-3.5 py-2.5 text-xs font-medium text-[#192820] hover:bg-[#E7F4ED]">
                <span className="inline-flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-[#176B4D]" />
                  Request RD Plan Review
                </span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
              <Link to="/app/hydration" className="flex items-center justify-between rounded-xl bg-[#EEF3EF] px-3.5 py-2.5 text-xs font-medium text-[#192820] hover:bg-[#E7F4ED]">
                <span className="inline-flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-[#176B4D]" />
                  Hydration Tracker
                </span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
