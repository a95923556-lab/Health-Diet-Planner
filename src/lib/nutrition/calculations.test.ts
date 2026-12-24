import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateNutritionTargets,
  NUTRITION_FORMULA_VERSION,
  scaleRecipeNutrition,
  sumDiaryMacros,
} from './calculations';

test('calculateNutritionTargets computes stable Mifflin-St Jeor estimates', () => {
  const out = calculateNutritionTargets({
    birthYear: 1994,
    currentYear: 2026,
    sexForCalc: 'female',
    heightCm: 165,
    weightKg: 64,
    activityLevel: 'moderate',
    goalType: 'maintain',
  });
  assert.equal(out.formulaVersion, NUTRITION_FORMULA_VERSION);
  assert.equal(out.ageYears, 32);
  assert.ok(out.bmrKcal > 1300 && out.bmrKcal < 1450);
  assert.ok(out.targetCaloriesKcal >= 1900 && out.targetCaloriesKcal <= 2250);
  assert.equal(out.safetyClampApplied, false);
});

test('calculateNutritionTargets applies safe floor clamp for extreme gradual loss inputs', () => {
  const out = calculateNutritionTargets({
    birthYear: 1996,
    currentYear: 2026,
    sexForCalc: 'female',
    heightCm: 152,
    weightKg: 48,
    activityLevel: 'sedentary',
    goalType: 'gradual_loss',
    paceKgPerWeek: 0.75,
  });
  assert.equal(out.safetyClampApplied, true);
  assert.equal(out.targetCaloriesKcal, 1200);
});

test('scaleRecipeNutrition and sumDiaryMacros compute totals deterministically', () => {
  const scaled = scaleRecipeNutrition(
    { calories: 400, protein: 20, carbs: 40, fat: 12, fiber: 8 },
    2,
    4
  );
  assert.equal(scaled.calories, 800);
  assert.equal(scaled.protein, 40);

  const totals = sumDiaryMacros([
    { calories_kcal: 350, protein_g: 22.5, carbs_g: 40, fat_g: 9, fiber_g: 7 },
    { calories_kcal: 510, protein_g: 31, carbs_g: 52, fat_g: 16, fiber_g: 10 },
  ]);
  assert.equal(totals.calories, 860);
  assert.equal(totals.protein, 53.5);
  assert.equal(totals.fiber, 17);
});
