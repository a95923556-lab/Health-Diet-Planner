import React, { useState } from 'react';
import { Check, Droplets, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { getTodayIso } from '../data/seedData';
import { formatFluid } from '../lib/units/conversions';
import type { HabitDefinition } from '../types/schema';

export function HydrationHabitsPage() {
  const { state, addWaterLog, removeWaterLog, toggleHabitToday, addHabit } = useAppState();
  const [habitTitle, setHabitTitle] = useState('');
  const [habitCat, setHabitCat] = useState<HabitDefinition['category']>('hydration');
  const today = getTodayIso();

  const logs = state.waterLogs.filter((l) => l.date_iso === today);
  const totalMl = logs.reduce((acc, l) => acc + l.amount_ml, 0);
  const targetMl = state.preferences.hydration_target_ml;
  const pct = Math.min(100, Math.round((totalMl / targetMl) * 100));

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    addHabit(habitTitle.trim(), habitCat);
    setHabitTitle('');
  };

  return (
    <AppShell
      title="Hydration & Habits"
      subtitle="Gentle daily consistency without perfection pressure"
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6 p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#58665E]">Today’s Fluid Intake</p>
              <p className="font-display text-3xl font-bold text-[#192820] tabular-nums mt-1">
                {formatFluid(totalMl, state.preferences.unit_system)}
              </p>
              <p className="text-xs text-[#58665E] tabular-nums">
                Goal: {formatFluid(targetMl, state.preferences.unit_system)} ({pct}%)
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E7F4ED] text-[#176B4D]">
              <Droplets className="h-6 w-6" />
            </div>
          </div>

          <div className="h-3 rounded-full bg-[#EEF3EF] overflow-hidden">
            <div className="h-full rounded-full bg-[#176B4D] transition-all" style={{ width: `${pct}%` }} />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[250, 350, 500].map((amt) => (
              <Button key={amt} variant="secondary" onClick={() => addWaterLog(amt)}>
                <Plus className="h-3.5 w-3.5" /> {amt} ml
              </Button>
            ))}
          </div>

          <div className="border-t border-[#E1E9E3] pt-4 space-y-2">
            <p className="text-xs font-semibold text-[#192820]">Today’s Log</p>
            {logs.length === 0 ? (
              <p className="text-xs text-[#58665E]">Tap a quick-add button above to record your first glass.</p>
            ) : (
              logs.map((l) => (
                <div key={l.id} className="flex items-center justify-between rounded-xl bg-[#F6F8F6] px-3 py-2 text-xs">
                  <span className="font-medium text-[#192820] tabular-nums">
                    {formatFluid(l.amount_ml, state.preferences.unit_system)}
                  </span>
                  <div className="flex items-center gap-2 text-[#58665E]">
                    <span className="tabular-nums">{l.logged_at}</span>
                    <button
                      type="button"
                      onClick={() => removeWaterLog(l.id)}
                      aria-label={`Delete ${l.amount_ml} ml log`}
                      className="hover:text-[#B83E3E] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-6 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#192820]">Daily Habits</h2>
          <div className="space-y-2.5">
            {state.habits.map((h) => {
              const done = state.habitLogs.some((l) => l.habit_id === h.id && l.date_iso === today && l.completed);
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => toggleHabitToday(h.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-start cursor-pointer ${
                    done ? 'border-[#CBE5D6] bg-[#E7F4ED]' : 'border-[#E1E9E3] bg-white hover:bg-[#F6F8F6]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`flex h-5 w-5 items-center justify-center rounded-md border ${done ? 'bg-[#176B4D] border-[#176B4D] text-white' : 'border-[#C5D2C9]'}`}>
                      {done && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className="text-sm font-medium text-[#192820]">{h.title}</span>
                  </div>
                  <Badge tone="neutral">{h.category}</Badge>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAddHabit} className="pt-3 border-t border-[#E1E9E3] flex flex-wrap sm:flex-nowrap gap-2">
            <input
              type="text"
              value={habitTitle}
              onChange={(e) => setHabitTitle(e.target.value)}
              placeholder="Add a simple habit..."
              aria-label="New habit title"
              className="flex-1 rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm"
            />
            <select
              value={habitCat}
              aria-label="Habit category"
              onChange={(e) => setHabitCat(e.target.value as HabitDefinition['category'])}
              className="rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
            >
              <option value="hydration">Hydration</option>
              <option value="nutrition">Nutrition</option>
              <option value="mindful">Mindful</option>
              <option value="movement">Movement</option>
            </select>
            <Button type="submit" size="sm">Add</Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
