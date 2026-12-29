import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, ShoppingBasket } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import { formatEnergy } from '../lib/units/conversions';

export function MealPlannerPage() {
  const { state, toggleMealCompleted, syncGroceryFromPlan } = useAppState();
  const { showToast } = useToast();
  const [slotFilter, setSlotFilter] = useState<'all' | 'breakfast' | 'lunch' | 'dinner' | 'snack'>('all');
  const hideCal = state.preferences.hide_calorie_numbers;

  return (
    <AppShell
      title="Meal Planner Calendar"
      subtitle="7-day flexible schedule with swap support and grocery sync"
      actions={
        <Button
          size="sm"
          onClick={() => {
            syncGroceryFromPlan();
            showToast('Ingredients synced to Grocery List.');
          }}
        >
          <ShoppingBasket className="h-3.5 w-3.5" /> Sync Grocery List
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSlotFilter(slot)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize border cursor-pointer ${
                  slotFilter === slot
                    ? 'bg-[#E7F4ED] border-[#176B4D] text-[#104B38]'
                    : 'bg-white border-[#E1E9E3] text-[#58665E] hover:bg-[#EEF3EF]'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
          <Link to="/recipes">
            <Button variant="outline" size="sm">
              <Plus className="h-3.5 w-3.5" /> Browse Recipes
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {state.activePlan.days.map((day, idx) => {
            const meals = slotFilter === 'all' ? day.meals : day.meals.filter((m) => m.slot === slotFilter);
            const totalCal = day.meals.reduce((a, b) => a + b.calories_est, 0);
            return (
              <Card key={day.id} className="p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-[#E1E9E3] pb-2.5">
                  <div>
                    <p className="font-display text-sm font-bold text-[#192820]">{day.label}</p>
                    <p className="text-[11px] text-[#58665E]">{idx === 0 ? 'Today' : `Day ${idx + 1}`}</p>
                  </div>
                  {!hideCal && (
                    <Badge tone="neutral" className="tabular-nums">
                      ~{formatEnergy(totalCal, state.preferences.energy_unit)}
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  {meals.map((meal) => (
                    <div
                      key={meal.id}
                      className="flex items-start gap-2.5 rounded-xl border border-[#E1E9E3] p-2.5 hover:bg-[#F6F8F6] transition-colors"
                    >
                      <button
                        type="button"
                        aria-label={`Toggle ${meal.title} completed`}
                        onClick={() => toggleMealCompleted(meal.id)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border cursor-pointer ${
                          meal.is_completed ? 'bg-[#176B4D] border-[#176B4D] text-white' : 'border-[#C5D2C9] bg-white'
                        }`}
                      >
                        {meal.is_completed && <Check className="h-3 w-3" />}
                      </button>
                      <FoodVisual theme={meal.visual_theme} className="h-14 w-14 shrink-0 rounded-lg" alt={meal.title} />
                      <Link to={`/app/meal-planner/meal/${meal.id}`} className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#176B4D]">
                          {meal.slot}
                        </p>
                        <p className={`text-xs font-semibold truncate ${meal.is_completed ? 'line-through text-[#58665E]' : 'text-[#192820]'}`}>
                          {meal.title}
                        </p>
                        <p className="text-[11px] text-[#58665E] tabular-nums">
                          {meal.prep_time_min} min {!hideCal ? `· ${meal.calories_est} kcal` : ''}
                        </p>
                      </Link>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
