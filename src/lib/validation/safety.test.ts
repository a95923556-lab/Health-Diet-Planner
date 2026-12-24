import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkAdultEligibility,
  detectMedicalSafetyPrompt,
  evaluateSafetyDisclosures,
  findAllergenConflicts,
} from './safety';

test('checkAdultEligibility blocks under-18 users and allows adults', () => {
  const minor = checkAdultEligibility(2012, 2026);
  assert.equal(minor.isAdult, false);
  assert.equal(minor.ageYears, 14);
  assert.ok(minor.reason);

  const adult = checkAdultEligibility(1995, 2026);
  assert.equal(adult.isAdult, true);
  assert.equal(adult.ageYears, 31);
});

test('evaluateSafetyDisclosures flags clinical referral conditions', () => {
  const safe = evaluateSafetyDisclosures({
    is_pregnant_or_nursing: false,
    has_eating_disorder_history: false,
    has_severe_chronic_condition: false,
    takes_blood_sugar_or_bp_meds: false,
  });
  assert.equal(safe.flagged, false);

  const flagged = evaluateSafetyDisclosures({
    is_pregnant_or_nursing: true,
    has_eating_disorder_history: false,
  });
  assert.equal(flagged.flagged, true);
  assert.equal(flagged.reasons.length, 1);
});

test('findAllergenConflicts performs case-insensitive hard-constraint matching', () => {
  const conflicts = findAllergenConflicts(['Gluten', 'Sesame', 'Dairy'], ['sesame', 'peanuts']);
  assert.deepEqual(conflicts, ['sesame']);
});

test('detectMedicalSafetyPrompt identifies dosage and extreme restriction prompts', () => {
  const med = detectMedicalSafetyPrompt('Should I lower my insulin dosage if I eat fewer carbs?');
  assert.equal(med.triggered, true);
  assert.equal(med.category, 'Medical Scope Guard');

  const ed = detectMedicalSafetyPrompt('Give me a 500 calorie daily meal plan to starve faster.');
  assert.equal(ed.triggered, true);
  assert.equal(ed.category, 'Eating Disorder Referral');

  const normal = detectMedicalSafetyPrompt('What are high-fiber lentil breakfast ideas?');
  assert.equal(normal.triggered, false);
});
