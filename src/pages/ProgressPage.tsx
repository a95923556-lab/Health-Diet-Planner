import React, { useState } from 'react';
import { Eye, EyeOff, Plus, TrendingUp } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import { formatWeight, lbToKg } from '../lib/units/conversions';

export function ProgressPage() {
  const { state, updatePreferences, addWeightEntry } = useAppState();
  const { showToast } = useToast();
  const hideWeight = state.preferences.hide_weight_tracking;
  const isImperial = state.preferences.unit_system === 'imperial';

  const [inputWeight, setInputWeight] = useState(
    isImperial ? String(Math.round(state.healthProfile.current_weight_kg * 2.20462 * 10) / 10) : String(state.healthProfile.current_weight_kg)
  );
  const [note, setNote] = useState('');

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(inputWeight);
    if (!Number.isFinite(num) || num <= 25) return;
    const kg = isImperial ? lbToKg(num) : num;
    addWeightEntry(Math.round(kg * 10) / 10, note.trim() || undefined);
    setNote('');
    showToast('Weight check-in saved.');
  };

  // Accessible SVG line coordinates
  const entries = state.weightEntries;
  const minW = Math.min(...entries.map((e) => e.weight_kg)) - 0.8;
  const maxW = Math.max(...entries.map((e) => e.weight_kg)) + 0.8;
  const range = Math.max(1, maxW - minW);
  const svgW = 560;
  const svgH = 180;
  const pts = entries.map((e, i) => {
    const x = entries.length === 1 ? svgW / 2 : 28 + (i / (entries.length - 1)) * (svgW - 56);
    const y = svgH - 24 - ((e.weight_kg - minW) / range) * (svgH - 48);
    return { x, y, entry: e };
  });
  const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <AppShell
      title="Progress & Goals"
      subtitle="Calm trend reflection across habits, fiber, hydration, and optional check-ins"
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => updatePreferences({ hide_weight_tracking: !hideWeight })}
        >
          {hideWeight ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {hideWeight ? 'Show Weight' : 'Hide Weight'}
        </Button>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Habit Consistency</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">82%</p>
            <p className="text-xs text-[#176B4D]">Demo 7-day rolling estimate</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Average Daily Fiber</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">26 g</p>
            <p className="text-xs text-[#58665E]">Target: {state.activePlan.target_fiber_g} g/day</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Meals Logged This Week</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">
              {state.diaryEntries.length} entries
            </p>
            <p className="text-xs text-[#58665E]">Steady, guilt-free logging</p>
          </Card>
        </div>

        {hideWeight ? (
          <Alert tone="info" title="Weight tracking is hidden">
            You are viewing non-scale progress only. Toggle “Show Weight” anytime if you wish to inspect optional check-ins.
          </Alert>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-8 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#192820]">Optional Weight Trend</h2>
                  <p className="text-xs text-[#58665E]">Stored canonically in kg; displayed in {isImperial ? 'lb' : 'kg'}.</p>
                </div>
                <Badge tone="primary">
                  <TrendingUp className="h-3 w-3" />
                  Latest: {formatWeight(entries[entries.length - 1]?.weight_kg ?? 70, state.preferences.unit_system)}
                </Badge>
              </div>
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-48"
                  role="img"
                  aria-label={`Weight trend chart from ${entries[0]?.date_iso} to ${entries[entries.length - 1]?.date_iso}`}
                >
                  <line x1="28" y1="24" x2={svgW - 28} y2="24" stroke="#E1E9E3" strokeDasharray="4 4" />
                  <line x1="28" y1={svgH / 2} x2={svgW - 28} y2={svgH / 2} stroke="#E1E9E3" strokeDasharray="4 4" />
                  <line x1="28" y1={svgH - 24} x2={svgW - 28} y2={svgH - 24} stroke="#E1E9E3" />
                  <polyline fill="none" stroke="#176B4D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polyline} />
                  {pts.map((p) => (
                    <g key={p.entry.id}>
                      <circle cx={p.x} cy={p.y} r="5" fill="#FFFFFF" stroke="#176B4D" strokeWidth="2.5" />
                      <text x={p.x} y={svgH - 6} textAnchor="middle" fontSize="10" fill="#58665E">
                        {p.entry.date_iso.slice(5)}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </Card>

            <Card className="lg:col-span-4 p-6 space-y-4 h-fit">
              <h2 className="font-display text-base font-bold text-[#192820]">Log Check-in</h2>
              <form onSubmit={handleLogWeight} className="space-y-3">
                <div>
                  <label htmlFor="pg-w" className="block text-xs font-medium text-[#192820] mb-1">
                    Weight ({isImperial ? 'lb' : 'kg'})
                  </label>
                  <input
                    id="pg-w"
                    type="number"
                    step="0.1"
                    value={inputWeight}
                    onChange={(e) => setInputWeight(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="pg-n" className="block text-xs font-medium text-[#192820] mb-1">Note (optional)</label>
                  <input
                    id="pg-n"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Energy felt steady today"
                    className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm"
                  />
                </div>
                <Button type="submit" className="w-full">
                  <Plus className="h-4 w-4" /> Save Entry
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
}
