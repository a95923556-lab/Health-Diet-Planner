import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw, Trash2 } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Badge, Button, Card, ConfirmDialog } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { isSupabaseConfigured } from '../lib/supabase/client';

export function SettingsPage() {
  const { state, allUserAllergens, updatePreferences, resetDemoData, deleteAccountDemo, signOutDemo } = useAppState();
  const { language, setLanguage } = useI18n();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <AppShell title="Profile & Settings" subtitle="Language, units, privacy toggles, and reminders">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#192820]">Language & Units</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-lang" className="block text-xs font-medium text-[#58665E] mb-1">Language & Direction</label>
              <select
                id="set-lang"
                value={language}
                onChange={(e) => {
                  const lang = e.target.value as 'en' | 'ur';
                  setLanguage(lang);
                  updatePreferences({ language: lang });
                  showToast(lang === 'ur' ? 'اردو (RTL) فعال کر دی گئی' : 'English (LTR) activated');
                }}
                className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
              >
                <option value="en">English (LTR)</option>
                <option value="ur">اردو — Urdu (RTL)</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-units" className="block text-xs font-medium text-[#58665E] mb-1">Measurement Units</label>
              <select
                id="set-units"
                value={state.preferences.unit_system}
                onChange={(e) => updatePreferences({ unit_system: e.target.value as 'metric' | 'imperial' })}
                className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
              >
                <option value="metric">Metric (cm, kg, g, ml)</option>
                <option value="imperial">Imperial (ft/in, lb, oz, fl oz)</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-energy" className="block text-xs font-medium text-[#58665E] mb-1">Energy Unit</label>
              <select
                id="set-energy"
                value={state.preferences.energy_unit}
                onChange={(e) => updatePreferences({ energy_unit: e.target.value as 'kcal' | 'kj' })}
                className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
              >
                <option value="kcal">Calories (kcal)</option>
                <option value="kj">Kilojoules (kJ)</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-hyd" className="block text-xs font-medium text-[#58665E] mb-1">Daily Hydration Goal (ml)</label>
              <input
                id="set-hyd"
                type="number"
                step={50}
                min={1000}
                max={5000}
                value={state.preferences.hydration_target_ml}
                onChange={(e) => updatePreferences({ hydration_target_ml: Number(e.target.value) })}
                className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#192820]">Wellbeing & Reminders</h2>
          <div className="space-y-3">
            {[
              { key: 'hide_calorie_numbers', label: 'Hide calorie numbers (focus on habits & variety)' },
              { key: 'hide_weight_tracking', label: 'Hide optional weight tracking chart' },
              { key: 'meal_reminders_enabled', label: 'Enable gentle meal-prep reminders' },
              { key: 'hydration_reminders_enabled', label: 'Enable hydration check-in reminders' },
            ].map((item) => {
              const k = item.key as 'hide_calorie_numbers' | 'hide_weight_tracking' | 'meal_reminders_enabled' | 'hydration_reminders_enabled';
              return (
                <label key={item.key} className="flex items-center justify-between gap-3 rounded-xl border border-[#E1E9E3] p-3 text-sm cursor-pointer">
                  <span className="text-[#192820]">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={state.preferences[k]}
                    onChange={(e) => updatePreferences({ [k]: e.target.checked })}
                    className="h-4 w-4 accent-[#176B4D]"
                  />
                </label>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#192820]">Health Profile & Allergens</h2>
          <p className="text-xs text-[#58665E]">
            Active allergen exclusions:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {allUserAllergens.length > 0 ? allUserAllergens.map((a) => (
              <Badge key={a} tone="error">{a}</Badge>
            )) : <Badge tone="neutral">None</Badge>}
          </div>
          <div className="pt-2 flex flex-wrap gap-2">
            <Link to="/onboarding/profile">
              <Button variant="outline" size="sm">Update Onboarding Profile</Button>
            </Link>
            <Link to="/app/pwa">
              <Button variant="outline" size="sm">App Install & Offline</Button>
            </Link>
          </div>
        </Card>

        <Card className="p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#192820]">Data & Account</h2>
          {isSupabaseConfigured ? (
            <>
              <p className="text-xs text-[#58665E]">
                Your sign-in is managed by Supabase. Account deletion is not enabled until the server-side deletion workflow is implemented.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  signOutDemo();
                  navigate('/');
                }}
              >
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <p className="text-xs text-[#58665E]">
                Local demo session controls. These actions only affect this browser and do not delete a real account.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    resetDemoData();
                    showToast('Demo data reset to defaults.');
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Reset Demo Data
                </Button>
                <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete Account (Demo)
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>

      {!isSupabaseConfigured && <ConfirmDialog
        open={deleteOpen}
        danger
        title="Delete local demo account?"
        description="This clears your local session preferences, diary logs, and meal plan edits from this browser."
        confirmLabel="Clear & Sign Out"
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteAccountDemo();
          setDeleteOpen(false);
          navigate('/');
        }}
      />}
    </AppShell>
  );
}
