import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cmToFeetInches,
  feetInchesToCm,
  formatEnergy,
  formatFluid,
  formatWeight,
  kcalToKj,
  kgToLb,
  lbToKg,
  mlToCups,
  mlToFlOz,
} from './conversions';

test('weight conversion round-trips kg <-> lb accurately', () => {
  const lb = kgToLb(70);
  assert.ok(Math.abs(lb - 154.32) < 0.1);
  assert.ok(Math.abs(lbToKg(lb) - 70) < 0.01);
});

test('height conversion handles cm <-> ft/in', () => {
  const cm = feetInchesToCm(5, 9);
  assert.ok(Math.abs(cm - 175.26) < 0.1);
  const fi = cmToFeetInches(175);
  assert.equal(fi.feet, 5);
  assert.equal(fi.inches, 9);
});

test('energy conversion formats kcal and kJ cleanly', () => {
  assert.equal(kcalToKj(2000), 8368);
  assert.equal(formatEnergy(2000, 'kcal'), '2,000 kcal');
  assert.equal(formatEnergy(2000, 'kj'), '8,368 kJ');
});

test('fluid conversion handles ml, L, fl oz, and cups', () => {
  assert.equal(mlToCups(480), 2);
  assert.ok(Math.abs(mlToFlOz(240) - 8.1) < 0.2);
  assert.equal(formatFluid(250, 'metric'), '250 ml');
  assert.equal(formatFluid(1500, 'metric'), '1.50 L');
  assert.equal(formatWeight(68.4, 'metric'), '68.4 kg');
});
