import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, ShieldAlert } from 'lucide-react';
import { BrandWordmark } from '../components/BrandMark';
import { FoodVisual } from '../components/FoodVisual';
import { LanguageToggleButton } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { ALLERGENS, DIETARY_RESTRICTIONS } from '../data/seedData';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../i18n/I18nContext';
import { calculateNutritionTargets } from '../lib/nutrition/calculations';
import { checkAdultEligibility, evaluateSafetyDisclosures } from '../lib/validation/safety';
import { formatEnergy, formatFluid } from '../lib/units/conversions';
import type { ActivityLevel, GoalType } from '../types/schema';
import { getSupabaseClient } from '../lib/supabase/client';

const STEPS = [
  'Goal',
  'Age & Safety',
  'Body & Units',
  'Activity',
  'Diet & Allergens',
  'Cuisine & Time',
  'Health Check',
  'Review Targets',
];

const CUISINES = ['Mediterranean', 'South Asian', 'Middle Eastern', 'East Asian', 'Nordic', 'Modern Global'];

export function OnboardingPage() {
  const { state, updateHealthProfile, updatePreferences, setAllergensAndRestrictions, updateSafetyDisclosure } = useAppState();
  const { language, setLanguage } = useI18n();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [goalType, setGoalType] = useState<GoalType>(state.healthProfile.goal_type);
  const [birthYear, setBirthYear] = useState(state.healthProfile.birth_year);
  const [sexForCalc, setSexForCalc] = useState(state.healthProfile.sex_for_calc);
  const [heightCm, setHeightCm] = useState(state.healthProfile.height_cm);
  const [weightKg, setWeightKg] = useState(state.healthProfile.current_weight_kg);
  const [unitSystem, setUnitSystem] = useState(state.preferences.unit_system);
  const [energyUnit, setEnergyUnit] = useState(state.preferences.energy_unit);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(state.healthProfile.activity_level);
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>(state.allergens);
  const [customAllergens, setCustomAllergens] = useState<string[]>(state.customAllergens);
  const [customAllergenInput, setCustomAllergenInput] = useState('');
  const [restrictions, setRestrictions] = useState<string[]>(state.dietaryRestrictions);
  const [cuisines, setCuisines] = useState<string[]>(state.healthProfile.cuisine_preferences);
  const [cookTime, setCookTime] = useState(state.healthProfile.cooking_time_limit_min);
  const [disclosures, setDisclosures] = useState({
    is_pregnant_or_nursing: state.safetyDisclosure.is_pregnant_or_nursing,
    has_eating_disorder_history: state.safetyDisclosure.has_eating_disorder_history,
    has_severe_chronic_condition: state.safetyDisclosure.has_severe_chronic_condition,
    takes_blood_sugar_or_bp_meds: state.safetyDisclosure.takes_blood_sugar_or_bp_meds,
  });

  const adultCheck = checkAdultEligibility(birthYear);
  const safetyCheck = evaluateSafetyDisclosures(disclosures);
  const targets = calculateNutritionTargets({
    birthYear,
    sexForCalc,
    heightCm,
    weightKg,
    activityLevel,
    goalType,
  });

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const addCustomAllergen = () => {
    const val = customAllergenInput.trim().toLowerCase();
    if (val && !customAllergens.includes(val)) {
      setCustomAllergens([...customAllergens, val]);
    }
    setCustomAllergenInput('');
  };

  const handleFinish = async () => {
    setSaveError('');
    if (!adultCheck.isAdult) {
      setSaveError('Automated meal planning is limited to adults aged 18 and older.');
      return;
    }
    if (!Number.isFinite(heightCm) || heightCm < 90 || heightCm > 250 || !Number.isFinite(weightKg) || weightKg < 25 || weightKg > 350) {
      setSaveError('Please enter a valid height (90–250 cm) and weight (25–350 kg).');
      setStep(2);
      return;
    }

    const supabase = getSupabaseClient();
    setSaving(true);
    try {
      if (supabase) {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          navigate('/auth');
          return;
        }

        const now = new Date().toISOString();
        const healthPayload = {
          user_id: user.id,
          birth_year: birthYear,
          sex_for_calc: sexForCalc,
          height_cm: heightCm,
          current_weight_kg: weightKg,
          target_weight_kg: state.healthProfile.target_weight_kg,
          activity_level: activityLevel,
          goal_type: goalType,
          target_pace_kg_per_week: state.healthProfile.target_pace_kg_per_week,
          region_code: state.healthProfile.region_code || 'PK',
          cuisine_preferences: cuisines,
          cooking_time_limit_min: cookTime,
          budget_level: state.healthProfile.budget_level || 'moderate',
          meals_per_day: state.healthProfile.meals_per_day || 3,
          onboarding_completed: true,
          is_adult_confirmed: true,
          safety_flagged: safetyCheck.flagged,
          safety_flag_reasons: safetyCheck.reasons,
          updated_at: now,
        };
        const preferencesPayload = {
          user_id: user.id,
          language,
          unit_system: unitSystem,
          energy_unit: energyUnit,
          hide_calorie_numbers: safetyCheck.flagged || state.preferences.hide_calorie_numbers,
          hide_weight_tracking: state.preferences.hide_weight_tracking,
          hydration_target_ml: targets.hydrationTargetMl,
          week_start_day: state.preferences.week_start_day || 'monday',
          notifications_enabled: state.preferences.notifications_enabled,
          meal_reminders_enabled: state.preferences.meal_reminders_enabled,
          hydration_reminders_enabled: state.preferences.hydration_reminders_enabled,
          updated_at: now,
        };
        const safetyPayload = {
          user_id: user.id,
          ...disclosures,
          notes: state.safetyDisclosure.notes || '',
          acknowledged_at: now,
        };

        const [healthResult, preferencesResult, safetyResult] = await Promise.all([
          supabase.from('health_profiles').upsert(healthPayload),
          supabase.from('user_preferences').upsert(preferencesPayload),
          supabase.from('safety_disclosures').upsert(safetyPayload),
        ]);
        if (healthResult.error) throw healthResult.error;
        if (preferencesResult.error) throw preferencesResult.error;
        if (safetyResult.error) throw safetyResult.error;

        const { data: allergenRows, error: allergenLookupError } = await supabase
          .from('allergens').select('id, code').in('code', [...new Set([...selectedAllergens, ...(customAllergens.length ? ['other_custom'] : [])])]);
        if (allergenLookupError) throw allergenLookupError;
        const allergenMap = new Map((allergenRows || []).map((row) => [row.code, row.id]));
        const missingAllergens = selectedAllergens.filter((code) => !allergenMap.has(code));
        if (missingAllergens.length) throw new Error('Some selected allergens are not available. Please refresh and try again.');

        const allergenInserts = selectedAllergens.map((code) => ({
          user_id: user.id,
          allergen_id: allergenMap.get(code),
          severity: 'allergy',
        }));
        if (customAllergens.length && allergenMap.has('other_custom')) {
          allergenInserts.push({
            user_id: user.id,
            allergen_id: allergenMap.get('other_custom'),
            severity: 'avoid',
            custom_label: customAllergens.join(', ').slice(0, 500),
          } as typeof allergenInserts[number]);
        }
        const { error: deleteAllergensError } = await supabase.from('user_allergens').delete().eq('user_id', user.id);
        if (deleteAllergensError) throw deleteAllergensError;
        if (allergenInserts.length) {
          const { error } = await supabase.from('user_allergens').insert(allergenInserts);
          if (error) throw error;
        }

        const { data: restrictionRows, error: restrictionLookupError } = await supabase
          .from('dietary_restrictions').select('id, code').in('code', restrictions);
        if (restrictionLookupError) throw restrictionLookupError;
        const restrictionMap = new Map((restrictionRows || []).map((row) => [row.code, row.id]));
        const missingRestrictions = restrictions.filter((code) => !restrictionMap.has(code));
        if (missingRestrictions.length) throw new Error('Some selected dietary preferences are not available. Please refresh and try again.');
        const restrictionInserts = restrictions.map((code) => ({
          user_id: user.id,
          restriction_id: restrictionMap.get(code),
        }));
        const { error: deleteRestrictionsError } = await supabase.from('user_dietary_restrictions').delete().eq('user_id', user.id);
        if (deleteRestrictionsError) throw deleteRestrictionsError;
        if (restrictionInserts.length) {
          const { error } = await supabase.from('user_dietary_restrictions').insert(restrictionInserts);
          if (error) throw error;
        }

        updateHealthProfile({ ...healthPayload, user_id: user.id });
        updatePreferences(preferencesPayload);
        updateSafetyDisclosure(safetyPayload);
      } else {
        updateHealthProfile({
          goal_type: goalType,
          birth_year: birthYear,
          sex_for_calc: sexForCalc,
          height_cm: heightCm,
          current_weight_kg: weightKg,
          activity_level: activityLevel,
          cuisine_preferences: cuisines,
          cooking_time_limit_min: cookTime,
          onboarding_completed: true,
          is_adult_confirmed: adultCheck.isAdult,
          safety_flagged: safetyCheck.flagged,
          safety_flag_reasons: safetyCheck.reasons,
        });
        updatePreferences({
          unit_system: unitSystem,
          energy_unit: energyUnit,
          hydration_target_ml: targets.hydrationTargetMl,
          language,
          hide_calorie_numbers: safetyCheck.flagged || state.preferences.hide_calorie_numbers,
        });
        updateSafetyDisclosure({ ...disclosures, acknowledged_at: new Date().toISOString() });
      }

      setAllergensAndRestrictions(selectedAllergens, customAllergens, restrictions);
      navigate('/app');
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      <header className="flex items-center justify-between border-b border-[#E1E9E3] bg-white px-4 py-3.5 sm:px-8">
        <Link to="/"><BrandWordmark /></Link>
        <div className="flex items-center gap-2">
          <LanguageToggleButton compact />
          <Link to="/app">
            <Button variant="ghost" size="sm">Skip to App</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 p-4 sm:p-8">
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-medium text-[#58665E] mb-2">
            <span>Step {step + 1} of {STEPS.length}: {STEPS[step]}</span>
            <span className="tabular-nums">{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#E1E9E3] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#176B4D] transition-all"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-6">
          {step === 0 && (
            <div className="space-y-4">
              <FoodVisual theme="bowl" className="h-40 w-full rounded-xl" alt="Balanced healthy meal bowl" />
              <h1 className="font-display text-2xl font-bold text-[#192820]">What is your primary focus?</h1>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {[
                  { id: 'energy_balance', title: 'Steady Daily Energy', desc: 'Balanced meals and fiber' },
                  { id: 'maintain', title: 'Maintain Current Balance', desc: 'Flexible weekly structure' },
                  { id: 'gradual_loss', title: 'Gentle Weight Reduction', desc: 'Conservative adult floor applied' },
                  { id: 'muscle_support', title: 'Strength & Protein Support', desc: 'Higher protein distribution' },
                  { id: 'heart_friendly', title: 'Heart-Friendly Eating', desc: 'Whole grains, greens & healthy fats' },
                  { id: 'habit_consistency', title: 'Habits Without Calorie Focus', desc: 'Calm consistency & hydration' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoalType(g.id as GoalType)}
                    className={`rounded-xl border p-4 text-start transition-colors cursor-pointer ${
                      goalType === g.id
                        ? 'border-[#176B4D] bg-[#E7F4ED]'
                        : 'border-[#E1E9E3] bg-white hover:bg-[#F6F8F6]'
                    }`}
                  >
                    <p className="font-semibold text-sm text-[#192820]">{g.title}</p>
                    <p className="text-xs text-[#58665E] mt-0.5">{g.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-[#192820]">Age & Adult Eligibility (18+)</h1>
              <p className="text-sm text-[#58665E]">
                Automated meal plan generation is built exclusively for adults aged 18 and older.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="onb-birthyear" className="block text-xs font-medium text-[#192820] mb-1">Birth Year</label>
                  <input
                    id="onb-birthyear"
                    type="number"
                    value={birthYear}
                    onChange={(e) => setBirthYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="onb-sex" className="block text-xs font-medium text-[#192820] mb-1">Reference Equation Option</label>
                  <select
                    id="onb-sex"
                    value={sexForCalc}
                    onChange={(e) => setSexForCalc(e.target.value as 'female' | 'male' | 'prefer_not_to_say')}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="female">Female reference</option>
                    <option value="male">Male reference</option>
                    <option value="prefer_not_to_say">Prefer not to say (midpoint)</option>
                  </select>
                </div>
              </div>
              {!adultCheck.isAdult ? (
                <Alert tone="error" title="Under-18 Restriction">
                  {adultCheck.reason}
                  <div className="mt-2">
                    <Link to="/nutritionists" className="font-semibold underline">
                      Browse qualified professionals instead
                    </Link>
                  </div>
                </Alert>
              ) : (
                <Alert tone="success">Adult eligibility confirmed (age ~{adultCheck.ageYears}).</Alert>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-[#192820]">Units & Measurements</h1>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="onb-height" className="block text-xs font-medium text-[#192820] mb-1">Height (cm — stored canonically)</label>
                  <input
                    id="onb-height"
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="onb-weight" className="block text-xs font-medium text-[#192820] mb-1">Weight (kg — stored canonically)</label>
                  <input
                    id="onb-weight"
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="onb-units" className="block text-xs font-medium text-[#192820] mb-1">Display Units</label>
                  <select
                    id="onb-units"
                    value={unitSystem}
                    onChange={(e) => setUnitSystem(e.target.value as 'metric' | 'imperial')}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="metric">Metric (cm, kg, g, ml)</option>
                    <option value="imperial">Imperial (ft/in, lb, oz, fl oz)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="onb-energy" className="block text-xs font-medium text-[#192820] mb-1">Energy Display</label>
                  <select
                    id="onb-energy"
                    value={energyUnit}
                    onChange={(e) => setEnergyUnit(e.target.value as 'kcal' | 'kj')}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="kcal">Calories (kcal)</option>
                    <option value="kj">Kilojoules (kJ)</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#EEF3EF] px-4 py-3 text-xs">
                <span>Interface language (supports full Urdu RTL):</span>
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
                  className="font-semibold text-[#176B4D] hover:underline cursor-pointer"
                >
                  {language === 'en' ? 'Switch to اردو (RTL)' : 'Switch to English (LTR)'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-[#192820]">Typical weekly activity</h1>
              <div className="space-y-2">
                {[
                  { id: 'sedentary', title: 'Mostly seated', desc: 'Desk work with light daily movement' },
                  { id: 'light', title: 'Lightly active', desc: 'Walking or light exercise 1–3 days/week' },
                  { id: 'moderate', title: 'Moderately active', desc: 'Exercise 3–5 days/week' },
                  { id: 'active', title: 'Very active', desc: 'Hard exercise or physical job 6–7 days/week' },
                ].map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setActivityLevel(lvl.id as ActivityLevel)}
                    className={`w-full rounded-xl border p-4 text-start cursor-pointer ${
                      activityLevel === lvl.id ? 'border-[#176B4D] bg-[#E7F4ED]' : 'border-[#E1E9E3] hover:bg-[#F6F8F6]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#192820]">{lvl.title}</p>
                    <p className="text-xs text-[#58665E]">{lvl.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#192820]">Allergens & Dietary Preferences</h1>
                <p className="text-sm text-[#58665E] mt-1">
                  Allergens are treated as strict exclusions across recipes, swaps, and plans.
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#192820] mb-2">Allergens to Exclude</p>
                <div className="flex flex-wrap gap-2">
                  {ALLERGENS.map((alg) => {
                    const active = selectedAllergens.includes(alg.code);
                    return (
                      <button
                        key={alg.code}
                        type="button"
                        onClick={() => toggleItem(selectedAllergens, alg.code, setSelectedAllergens)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium border cursor-pointer ${
                          active
                            ? 'bg-[#B83E3E] border-[#B83E3E] text-white'
                            : 'bg-white border-[#E1E9E3] text-[#192820] hover:bg-[#EEF3EF]'
                        }`}
                      >
                        {language === 'ur' ? alg.label_ur : alg.label_en}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={customAllergenInput}
                    onChange={(e) => setCustomAllergenInput(e.target.value)}
                    placeholder="Add custom allergen (e.g., mustard, kiwi)"
                    aria-label="Custom allergen"
                    className="flex-1 rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomAllergen();
                      }
                    }}
                  />
                  <Button variant="outline" size="sm" onClick={addCustomAllergen}>
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>
                {customAllergens.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {customAllergens.map((c) => (
                      <Badge key={c} tone="error">
                        {c}
                        <button
                          type="button"
                          onClick={() => setCustomAllergens(customAllergens.filter((x) => x !== c))}
                          aria-label={`Remove ${c}`}
                          className="ms-1 cursor-pointer"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-[#192820] mb-2">Dietary Style</p>
                <div className="flex flex-wrap gap-2">
                  {DIETARY_RESTRICTIONS.map((dr) => {
                    const active = restrictions.includes(dr.code);
                    return (
                      <button
                        key={dr.code}
                        type="button"
                        onClick={() => toggleItem(restrictions, dr.code, setRestrictions)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium border cursor-pointer ${
                          active
                            ? 'bg-[#176B4D] border-[#176B4D] text-white'
                            : 'bg-white border-[#E1E9E3] text-[#192820] hover:bg-[#EEF3EF]'
                        }`}
                      >
                        {language === 'ur' ? dr.label_ur : dr.label_en}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <h1 className="font-display text-2xl font-bold text-[#192820]">Cuisines & Cooking Time</h1>
              <div className="flex flex-wrap gap-2">
                {CUISINES.map((c) => {
                  const active = cuisines.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleItem(cuisines, c, setCuisines)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium border cursor-pointer ${
                        active ? 'bg-[#E7F4ED] border-[#176B4D] text-[#104B38]' : 'border-[#E1E9E3] bg-white'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              <div>
                <label htmlFor="onb-time" className="block text-xs font-medium text-[#192820] mb-1">
                  Max weeknight cooking time: <span className="tabular-nums font-bold">{cookTime} min</span>
                </label>
                <input
                  id="onb-time"
                  type="range"
                  min={15}
                  max={60}
                  step={5}
                  value={cookTime}
                  onChange={(e) => setCookTime(Number(e.target.value))}
                  className="w-full accent-[#176B4D]"
                />
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-[#192820]">Health Safety Check</h1>
              <p className="text-sm text-[#58665E]">
                Tell us if any of these apply so we can pause automated deficit plans and prioritize safe guidance.
              </p>
              <div className="space-y-2.5">
                {[
                  { key: 'is_pregnant_or_nursing', label: 'Currently pregnant or nursing' },
                  { key: 'has_eating_disorder_history', label: 'History of an eating disorder' },
                  { key: 'has_severe_chronic_condition', label: 'Managing a severe chronic kidney, liver, or heart condition' },
                  { key: 'takes_blood_sugar_or_bp_meds', label: 'Taking blood sugar or blood pressure medications' },
                ].map((item) => {
                  const k = item.key as keyof typeof disclosures;
                  return (
                    <label
                      key={item.key}
                      className="flex items-start gap-3 rounded-xl border border-[#E1E9E3] p-3.5 cursor-pointer hover:bg-[#F6F8F6]"
                    >
                      <input
                        type="checkbox"
                        checked={disclosures[k]}
                        onChange={(e) => setDisclosures({ ...disclosures, [k]: e.target.checked })}
                        className="mt-0.5 h-4 w-4 accent-[#176B4D]"
                      />
                      <span className="text-sm text-[#192820]">{item.label}</span>
                    </label>
                  );
                })}
              </div>
              {safetyCheck.flagged && (
                <Alert tone="warning" title="Professional Referral Recommended">
                  <div className="space-y-1">
                    {safetyCheck.reasons.map((r) => (
                      <p key={r}>• {r}</p>
                    ))}
                    <p className="pt-1 font-medium">{safetyCheck.guidance}</p>
                  </div>
                </Alert>
              )}
            </div>
          )}

          {step === 7 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-[#176B4D]">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-wide">Ready to review</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-[#192820]">Your Starting Estimates</h1>
              {safetyCheck.flagged ? (
                <Alert tone="warning" title="Habit-First Mode Enabled">
                  <ShieldAlert className="h-4 w-4 inline me-1" />
                  Automated calorie targets are paused based on your safety check. Your dashboard will focus on gentle balanced meals, hydration, and optional nutritionist review.
                </Alert>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-[#EEF3EF] p-3.5">
                    <p className="text-[11px] text-[#58665E]">Daily Energy</p>
                    <p className="font-display text-base font-bold text-[#192820] tabular-nums">
                      {formatEnergy(targets.targetCaloriesKcal, energyUnit)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#EEF3EF] p-3.5">
                    <p className="text-[11px] text-[#58665E]">Protein</p>
                    <p className="font-display text-base font-bold text-[#192820] tabular-nums">
                      {targets.targetProteinG} g
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#EEF3EF] p-3.5">
                    <p className="text-[11px] text-[#58665E]">Fiber</p>
                    <p className="font-display text-base font-bold text-[#192820] tabular-nums">
                      {targets.targetFiberG} g
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#EEF3EF] p-3.5">
                    <p className="text-[11px] text-[#58665E]">Hydration</p>
                    <p className="font-display text-base font-bold text-[#176B4D] tabular-nums">
                      {formatFluid(targets.hydrationTargetMl, unitSystem)}
                    </p>
                  </div>
                </div>
              )}
              <p className="text-xs text-[#58665E]">
                Formula: <span className="font-mono">{targets.formulaVersion}</span>. {targets.caveat}
              </p>
            </div>
          )}

          {saveError && <Alert tone="error" title="Profile not saved">{saveError}</Alert>}
          <div className="flex items-center justify-between pt-4 border-t border-[#E1E9E3]">
            <Button
              variant="outline"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button
                disabled={step === 1 && !adultCheck.isAdult}
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              >
                Continue
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
            ) : (
              <Button onClick={handleFinish} disabled={saving}>{saving ? 'Saving securely…' : 'Save & Open Dashboard'}</Button>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
