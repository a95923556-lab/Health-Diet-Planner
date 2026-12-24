import type { ActivityLevel, GoalType } from '../../types/schema';

export const NUTRITION_FORMULA_VERSION = 'mifflin-st-jeor-v1.1';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export interface TargetCalculationInput {
  birthYear: number;
  currentYear?: number;
  sexForCalc: 'female' | 'male' | 'prefer_not_to_say';
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  paceKgPerWeek?: number | null;
}

export interface TargetCalculationOutput {
  formulaVersion: string;
  ageYears: number;
  bmrKcal: number;
  tdeeKcal: number;
  targetCaloriesKcal: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatG: number;
  targetFiberG: number;
  hydrationTargetMl: number;
  safetyClampApplied: boolean;
  caveat: string;
}

export function calculateAgeYears(birthYear: number, currentYear = new Date().getFullYear()): number {
  return Math.max(0, currentYear - birthYear);
}

export function calculateNutritionTargets(input: TargetCalculationInput): TargetCalculationOutput {
  const ageYears = calculateAgeYears(input.birthYear, input.currentYear);
  const baseBmr = 10 * input.weightKg + 6.25 * input.heightCm - 5 * ageYears;
  const sexOffset =
    input.sexForCalc === 'male' ? 5 : input.sexForCalc === 'female' ? -161 : -78;
  const bmrKcal = Math.round(baseBmr + sexOffset);
  const tdeeKcal = Math.round(bmrKcal * (ACTIVITY_MULTIPLIERS[input.activityLevel] ?? 1.375));

  let rawTarget = tdeeKcal;
  if (input.goalType === 'gradual_loss') {
    const safePace = Math.min(Math.max(input.paceKgPerWeek ?? 0.35, 0.2), 0.75);
    const dailyDelta = Math.round((safePace * 7700) / 7);
    rawTarget = tdeeKcal - dailyDelta;
  } else if (input.goalType === 'muscle_support') {
    rawTarget = tdeeKcal + 200;
  }

  // Conservative adult floor to prevent unsafe low-calorie suggestions
  const minSafeFloor = input.sexForCalc === 'male' ? 1500 : 1200;
  const safetyClampApplied = rawTarget < minSafeFloor;
  const targetCaloriesKcal = Math.max(minSafeFloor, Math.round(rawTarget / 10) * 10);

  // Macro ratio split tailored by goal
  const splits: Record<GoalType, { p: number; c: number; f: number }> = {
    maintain: { p: 0.25, c: 0.45, f: 0.3 },
    gradual_loss: { p: 0.3, c: 0.4, f: 0.3 },
    muscle_support: { p: 0.3, c: 0.45, f: 0.25 },
    energy_balance: { p: 0.24, c: 0.48, f: 0.28 },
    heart_friendly: { p: 0.25, c: 0.48, f: 0.27 },
    habit_consistency: { p: 0.25, c: 0.45, f: 0.3 },
  };
  const split = splits[input.goalType] ?? splits.maintain;

  const targetProteinG = Math.round((targetCaloriesKcal * split.p) / 4);
  const targetCarbsG = Math.round((targetCaloriesKcal * split.c) / 4);
  const targetFatG = Math.round((targetCaloriesKcal * split.f) / 9);
  const targetFiberG = Math.max(25, Math.min(40, Math.round((targetCaloriesKcal / 1000) * 14)));
  const hydrationTargetMl = Math.round((input.weightKg * 33) / 50) * 50;

  return {
    formulaVersion: NUTRITION_FORMULA_VERSION,
    ageYears,
    bmrKcal,
    tdeeKcal,
    targetCaloriesKcal,
    targetProteinG,
    targetCarbsG,
    targetFatG,
    targetFiberG,
    hydrationTargetMl,
    safetyClampApplied,
    caveat:
      'These numbers are educational estimates derived from standard adult reference equations and are not medical advice.',
  };
}

export function scaleRecipeNutrition(
  base: { calories: number; protein: number; carbs: number; fat: number; fiber: number },
  baseServings: number,
  targetServings: number
) {
  const safeBase = Math.max(1, baseServings);
  const ratio = Math.max(0.25, targetServings) / safeBase;
  return {
    calories: Math.round(base.calories * ratio),
    protein: Math.round(base.protein * ratio * 10) / 10,
    carbs: Math.round(base.carbs * ratio * 10) / 10,
    fat: Math.round(base.fat * ratio * 10) / 10,
    fiber: Math.round(base.fiber * ratio * 10) / 10,
  };
}

export function sumDiaryMacros(
  entries: Array<{ calories_kcal: number; protein_g: number; carbs_g: number; fat_g: number; fiber_g: number }>
) {
  return entries.reduce(
    (acc, item) => ({
      calories: Math.round(acc.calories + item.calories_kcal),
      protein: Math.round((acc.protein + item.protein_g) * 10) / 10,
      carbs: Math.round((acc.carbs + item.carbs_g) * 10) / 10,
      fat: Math.round((acc.fat + item.fat_g) * 10) / 10,
      fiber: Math.round((acc.fiber + item.fiber_g) * 10) / 10,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );
}
