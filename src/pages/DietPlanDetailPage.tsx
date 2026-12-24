import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeftRight, CalendarDays, RefreshCw, ShoppingBasket } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Alert, Badge, Button, Card, ConfirmDialog } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import { formatEnergy } from '../lib/units/conversions';

export function DietPlanDetailPage() {
  useParams();
  const { state, syncGroceryFromPlan } = useAppState();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [regenOpen, setRegenOpen] = useState(false);

  const plan = state.activePlan;
  const activeDay = plan.days[selectedDayIdx] ?? plan.days[0];
  const hideCal = state.preferences.hide_calorie_numbers;

  const dayTotals = activeDay.meals.reduce(
    (acc, m) => ({
      cal: acc.cal + m.calories_est,
      p: acc.p + m.protein_g,
      c: acc.c + m.carbs_g,
      f: acc.f + m.fat_g,
      fib: acc.fib + m.fiber_g,
    }),
    { cal: 0, p: 0, c: 0, f: 0, fib: 0 }
  );

  return (
    <AppShell
      title={plan.title}
      subtitle={`Formula ${plan.formula_version} · Estimates only`}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              syncGroceryFromPlan();
              showToast('Synced weekly ingredients to your grocery list.');
              navigate('/app/grocery-list');
            }}
          >
            <ShoppingBasket className="h-3.5 w-3.5" /> Sync Grocery
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setRegenOpen(true)}>
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <Alert tone="info">{plan.summary_note}</Alert>

        {/* Target summary */}
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
          {!hideCal && (
            <Card className="p-4">
              <p className="text-[11px] text-[#58665E]">Daily Energy Target</p>
              <p className="font-display text-lg font-bold text-[#192820] tabular-nums">
                {formatEnergy(plan.target_calories_kcal, state.preferences.energy_unit)}
              </p>
            </Card>
          )}
          <Card className="p-4">
            <p className="text-[11px] text-[#58665E]">Protein</p>
            <p className="font-display text-lg font-bold text-[#192820] tabular-nums">{plan.target_protein_g} g</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-[#58665E]">Carbs</p>
            <p className="font-display text-lg font-bold text-[#192820] tabular-nums">{plan.target_carbs_g} g</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-[#58665E]">Fat</p>
            <p className="font-display text-lg font-bold text-[#192820] tabular-nums">{plan.target_fat_g} g</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-[#58665E]">Fiber Goal</p>
            <p className="font-display text-lg font-bold text-[#176B4D] tabular-nums">{plan.target_fiber_g} g</p>
          </Card>
        </div>

        {/* Day switcher */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {plan.days.map((day, idx) => (
            <button
              key={day.id}
              type="button"
              onClick={() => setSelectedDayIdx(idx)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap border cursor-pointer transition-colors ${
                idx === selectedDayIdx
                  ? 'bg-[#176B4D] border-[#176B4D] text-white'
                  : 'bg-white border-[#E1E9E3] text-[#192820] hover:bg-[#EEF3EF]'
              }`}
            >
              Day {idx + 1} · {day.label}
            </button>
          ))}
        </div>

        {/* Selected day meals */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#192820]">{activeDay.label}</h2>
              {!hideCal && (
                <p className="text-xs text-[#58665E] tabular-nums">
                  Planned est.: {formatEnergy(dayTotals.cal, state.preferences.energy_unit)} · {dayTotals.p}g P · {dayTotals.c}g C · {dayTotals.f}g F · {dayTotals.fib}g Fiber
                </p>
              )}
            </div>
            <Link to="/app/meal-planner">
              <Button variant="outline" size="sm">
                <CalendarDays className="h-3.5 w-3.5" /> Open Calendar
              </Button>
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {activeDay.meals.map((meal) => (
              <div key={meal.id} className="flex gap-3.5 rounded-xl border border-[#E1E9E3] p-3.5">
                <FoodVisual theme={meal.visual_theme} className="h-20 w-24 rounded-lg shrink-0" alt={meal.title} />
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="primary">{meal.slot}</Badge>
                      <span className="text-[11px] text-[#58665E] tabular-nums">{meal.prep_time_min} min</span>
                    </div>
                    <h3 className="mt-1 font-display text-sm font-bold text-[#192820] truncate">
                      {meal.title}
                    </h3>
                    {!hideCal && (
                      <p className="text-xs text-[#58665E] tabular-nums">
                        {formatEnergy(meal.calories_est, state.preferences.energy_unit)} · {meal.protein_g}g P · {meal.fiber_g}g Fiber
                      </p>
                    )}
                  </div>
                  <div className="mt-2">
                    <Link to={`/app/meal-planner/meal/${meal.id}`}>
                      <Button variant="outline" size="sm">
                        <ArrowLeftRight className="h-3 w-3" /> Detail & Swap
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={regenOpen}
        title="Create a new plan draft?"
        description="Regenerating takes you to the AI Diet Plan Builder. Your current active plan stays untouched until you review and save the new draft."
        confirmLabel="Open Plan Builder"
        onClose={() => setRegenOpen(false)}
        onConfirm={() => {
          setRegenOpen(false);
          navigate('/app/diet-plans/create');
        }}
      />
    </AppShell>
  );
}
