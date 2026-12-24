import type { EnergyUnit, UnitSystem } from '../../types/schema';

export function kgToLb(kg: number): number {
  return kg * 2.2046226218;
}

export function lbToKg(lb: number): number {
  return lb / 2.2046226218;
}

export function cmToInches(cm: number): number {
  return cm / 2.54;
}

export function feetInchesToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * 2.54;
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cmToInches(cm));
  return {
    feet: Math.floor(totalInches / 12),
    inches: totalInches % 12,
  };
}

export function kcalToKj(kcal: number): number {
  return Math.round(kcal * 4.184);
}

export function kjToKcal(kj: number): number {
  return Math.round(kj / 4.184);
}

export function mlToFlOz(ml: number): number {
  return Number((ml / 29.5735296).toFixed(1));
}

export function flOzToMl(flOz: number): number {
  return Math.round(flOz * 29.5735296);
}

export function mlToCups(ml: number): number {
  return Number((ml / 240).toFixed(1));
}

export function gramsToOz(g: number): number {
  return Number((g / 28.3495231).toFixed(1));
}

export function formatWeight(kg: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    return `${kgToLb(kg).toFixed(1)} lb`;
  }
  return `${kg.toFixed(1)} kg`;
}

export function formatHeight(cm: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    const { feet, inches } = cmToFeetInches(cm);
    return `${feet}′ ${inches}″`;
  }
  return `${Math.round(cm)} cm`;
}

export function formatEnergy(kcal: number, energyUnit: EnergyUnit): string {
  if (energyUnit === 'kj') {
    return `${kcalToKj(kcal).toLocaleString()} kJ`;
  }
  return `${Math.round(kcal).toLocaleString()} kcal`;
}

export function formatFluid(ml: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    return `${mlToFlOz(ml)} fl oz`;
  }
  if (ml >= 1000) {
    return `${(ml / 1000).toFixed(2).replace(/\.00$/, '')} L`;
  }
  return `${Math.round(ml)} ml`;
}

export function formatMass(grams: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    return `${gramsToOz(grams)} oz`;
  }
  return `${Math.round(grams)} g`;
}
