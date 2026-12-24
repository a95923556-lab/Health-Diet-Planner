import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { getTodayIso } from '../data/seedData';
import { sumDiaryMacros } from '../lib/nutrition/calculations';
import { formatEnergy } from '../lib/units/conversions';
import type { MealSlot } from '../types/schema';

export function FoodDiaryPage() {
  const { state, addDiaryEntry, removeDiaryEntry } = useAppState();
  const today = getTodayIso();
  const [name, setName] = useState('');
  const [slot, setSlot] = useState<MealSlot>('dinner');
  const [calories, setCalories] = useState('350');
  const [protein, setProtein] = useState('22');
  const [fiber, setFiber] = useState('6');

  const todayEntries = state.diaryEntries.filter((e) => e.date_iso === today);
  const totals = sumDiaryMacros(todayEntries);
  const hideCal = state.preferences.hide_calorie_numbers;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addDiaryEntry({
      date_iso: today,
      slot,
      name: name.trim(),
      servings: 1,
      grams: 200,
      calories_kcal: Math.max(0, Number(calories) || 0),
      protein_g: Math.max(0, Number(protein) || 0),
      carbs_g: 30,
      fat_g: 10,
      fiber_g: Math.max(0, Number(fiber) || 0),
      source_badge: 'Internal',
    });
    setName('');
  };

  return (
    <AppShell
      title="Food Diary & Daily Nutrition"
      subtitle={`Entries for ${today} · All values are estimates`}
      actions={
        <Link to="/app/foods">
          <Button variant="outline" size="sm">Search Verified Foods</Button>
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
          {!hideCal && (
            <Card className="p-4">
              <p className="text-[11px] text-[#58665E]">Energy Logged</p>
              <p className="font-display text-lg font-bold text-[#192820] tabular-nums">
                {formatEnergy(totals.calories, state.preferences.energy_unit)}
              </p>
            </Card>
          )}
          <Card className="p-4">
            <p className="text-[11px] text-[#58665E]">Protein</p>
            <p className="font-display text-lg font-bold text-[#192820] tabular-nums">{totals.protein} g</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-[#58665E]">Carbs</p>
            <p className="font-display text-lg font-bold text-[#192820] tabular-nums">{totals.carbs} g</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-[#58665E]">Fat</p>
            <p className="font-display text-lg font-bold text-[#192820] tabular-nums">{totals.fat} g</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-[#58665E]">Fiber</p>
            <p className="font-display text-lg font-bold text-[#176B4D] tabular-nums">{totals.fiber} g</p>
          </Card>
        </div>

        {/* Quick add form */}
        <Card className="p-5">
          <h2 className="font-display text-base font-bold text-[#192820] mb-3">Quick Log Entry</h2>
          <form onSubmit={handleQuickAdd} className="grid gap-3 sm:grid-cols-12 items-end">
            <div className="sm:col-span-4">
              <label htmlFor="fd-name" className="block text-xs font-medium text-[#58665E] mb-1">Food or Meal</label>
              <input
                id="fd-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Lentil soup with whole grain toast"
                className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="fd-slot" className="block text-xs font-medium text-[#58665E] mb-1">Slot</label>
              <select
                id="fd-slot"
                value={slot}
                onChange={(e) => setSlot(e.target.value as MealSlot)}
                className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>
            {!hideCal && (
              <div className="sm:col-span-2">
                <label htmlFor="fd-cal" className="block text-xs font-medium text-[#58665E] mb-1">kcal est.</label>
                <input
                  id="fd-cal"
                  type="number"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            )}
            <div className="sm:col-span-1">
              <label htmlFor="fd-p" className="block text-xs font-medium text-[#58665E] mb-1">P (g)</label>
              <input
                id="fd-p"
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E3] px-2.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-1">
              <label htmlFor="fd-f" className="block text-xs font-medium text-[#58665E] mb-1">Fib (g)</label>
              <input
                id="fd-f"
                type="number"
                value={fiber}
                onChange={(e) => setFiber(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E3] px-2.5 py-2 text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </form>
        </Card>

        {/* Entries by meal slot */}
        <div className="grid gap-4 md:grid-cols-2">
          {(['breakfast', 'lunch', 'dinner', 'snack'] as MealSlot[]).map((s) => {
            const slotItems = todayEntries.filter((e) => e.slot === s);
            return (
              <Card key={s} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#192820] capitalize">{s}</h3>
                  <Badge tone="neutral" className="tabular-nums">{slotItems.length} logged</Badge>
                </div>
                {slotItems.length === 0 ? (
                  <p className="text-xs text-[#58665E]">No entries yet for {s}.</p>
                ) : (
                  <ul className="space-y-2">
                    {slotItems.map((entry) => (
                      <li key={entry.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E1E9E3] p-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#192820] truncate">{entry.name}</p>
                          <p className="text-xs text-[#58665E] tabular-nums">
                            {entry.logged_at} · {entry.source_badge}
                            {!hideCal ? ` · ${entry.calories_kcal} kcal` : ''} · {entry.protein_g}g P · {entry.fiber_g}g Fib
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDiaryEntry(entry.id)}
                          aria-label={`Remove ${entry.name}`}
                          className="rounded-lg p-1.5 text-[#58665E] hover:bg-[#FDECEC] hover:text-[#B83E3E] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
