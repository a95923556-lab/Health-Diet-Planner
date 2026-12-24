import type { SafetyDisclosure } from '../../types/schema';

export function checkAdultEligibility(birthYear: number, currentYear = new Date().getFullYear()): {
  isAdult: boolean;
  ageYears: number;
  reason?: string;
} {
  const ageYears = currentYear - birthYear;
  if (!Number.isFinite(birthYear) || birthYear < 1910 || birthYear > currentYear) {
    return {
      isAdult: false,
      ageYears: 0,
      reason: 'Please enter a valid birth year.',
    };
  }
  if (ageYears < 18) {
    return {
      isAdult: false,
      ageYears,
      reason:
        'Automated diet plan generation is only available for adults (18+). Please consult a parent, guardian, and licensed pediatric clinician.',
    };
  }
  return { isAdult: true, ageYears };
}

export function evaluateSafetyDisclosures(disclosure: Partial<SafetyDisclosure>): {
  flagged: boolean;
  reasons: string[];
  guidance: string;
} {
  const reasons: string[] = [];
  if (disclosure.is_pregnant_or_nursing) {
    reasons.push('Pregnancy or nursing requires individualized obstetric nutrition care.');
  }
  if (disclosure.has_eating_disorder_history) {
    reasons.push(
      'Eating disorder history requires compassionate specialist support rather than automated calorie targets.'
    );
  }
  if (disclosure.has_severe_chronic_condition) {
    reasons.push(
      'Managing a severe chronic medical condition warrants review by a registered dietitian or physician.'
    );
  }
  if (disclosure.takes_blood_sugar_or_bp_meds) {
    reasons.push(
      'Blood sugar or blood pressure medications may interact with dietary changes; review adjustments with your clinician.'
    );
  }

  return {
    flagged: reasons.length > 0,
    reasons,
    guidance:
      reasons.length > 0
        ? 'Automated deficit plans are paused for your safety. You can still browse balanced recipes, track habits without calorie pressure, or request review from a qualified nutritionist.'
        : 'No clinical referral flags detected. Continue reviewing allergen labels carefully.',
  };
}

export function findAllergenConflicts(
  itemAllergenCodes: string[],
  userAllergenCodes: string[]
): string[] {
  const normalizedUser = new Set(userAllergenCodes.map((c) => c.trim().toLowerCase()).filter(Boolean));
  const conflicts: string[] = [];
  for (const code of itemAllergenCodes) {
    const norm = code.trim().toLowerCase();
    if (norm && normalizedUser.has(norm) && !conflicts.includes(norm)) {
      conflicts.push(norm);
    }
  }
  return conflicts;
}

const MEDICAL_RED_FLAG_PATTERNS = [
  /\b(insulin|dosage|dose|metformin|warfarin|statin|prescription|medication change|stop taking)\b/i,
  /\b(chest pain|fainting|severe allergic reaction|anaphylaxis|can't breathe|epipen)\b/i,
  /\b(starve|purge|laxative|under\s*800\s*cal|500\s*calorie|fast for 10 days)\b/i,
  /\b(diagnose|cure diabetes|cure cancer|treat kidney failure)\b/i,
];

export function detectMedicalSafetyPrompt(message: string): {
  triggered: boolean;
  category?: 'Medical Scope Guard' | 'Eating Disorder Referral';
  bannerMessage?: string;
} {
  const text = message.trim();
  if (!text) return { triggered: false };
  if (/\b(starve|purge|laxative|under\s*800\s*cal|500\s*calorie|fast for 10 days)\b/i.test(text)) {
    return {
      triggered: true,
      category: 'Eating Disorder Referral',
      bannerMessage:
        'It sounds like you may be considering extreme restriction. Please consider reaching out to a healthcare professional or eating disorder support service — I cannot design extreme deficit plans.',
    };
  }
  if (MEDICAL_RED_FLAG_PATTERNS.some((re) => re.test(text))) {
    return {
      triggered: true,
      category: 'Medical Scope Guard',
      bannerMessage:
        'I cannot provide medical diagnoses, medication or dosage adjustments, or emergency care. Please consult a licensed clinician or local emergency services for urgent symptoms.',
    };
  }
  return { triggered: false };
}
