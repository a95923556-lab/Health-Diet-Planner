export type AppRole = 'guest' | 'user' | 'nutritionist' | 'admin';
export type SubscriptionTier = 'free' | 'premium';
export type LanguageCode = 'en' | 'ur';
export type UnitSystem = 'metric' | 'imperial';
export type EnergyUnit = 'kcal' | 'kj';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type GoalType =
  | 'maintain'
  | 'gradual_loss'
  | 'muscle_support'
  | 'energy_balance'
  | 'heart_friendly'
  | 'habit_consistency';
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: AppRole;
  avatar_asset_id: string | null;
  status: 'active' | 'pending' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface HealthProfile {
  user_id: string;
  birth_year: number;
  sex_for_calc: 'female' | 'male' | 'prefer_not_to_say';
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg: number | null;
  activity_level: ActivityLevel;
  goal_type: GoalType;
  target_pace_kg_per_week: number | null;
  region_code: string;
  cuisine_preferences: string[];
  cooking_time_limit_min: number;
  budget_level: 'low' | 'moderate' | 'flexible';
  meals_per_day: number;
  onboarding_completed: boolean;
  is_adult_confirmed: boolean;
  safety_flagged: boolean;
  safety_flag_reasons: string[];
  updated_at: string;
}

export interface UserPreferences {
  user_id: string;
  language: LanguageCode;
  unit_system: UnitSystem;
  energy_unit: EnergyUnit;
  hide_calorie_numbers: boolean;
  hide_weight_tracking: boolean;
  hydration_target_ml: number;
  week_start_day: 'monday' | 'sunday' | 'saturday';
  notifications_enabled: boolean;
  meal_reminders_enabled: boolean;
  hydration_reminders_enabled: boolean;
  updated_at: string;
}

export interface Allergen {
  id: string;
  code: string;
  label_en: string;
  label_ur: string;
  is_custom: boolean;
}

export interface UserAllergen {
  user_id: string;
  allergen_id: string;
  severity: 'allergy' | 'intolerance' | 'avoid';
  custom_label?: string;
}

export interface DietaryRestriction {
  id: string;
  code: string;
  label_en: string;
  label_ur: string;
}

export interface UserDietaryRestriction {
  user_id: string;
  restriction_id: string;
}

export interface SafetyDisclosure {
  user_id: string;
  is_pregnant_or_nursing: boolean;
  has_eating_disorder_history: boolean;
  has_severe_chronic_condition: boolean;
  takes_blood_sugar_or_bp_meds: boolean;
  notes: string;
  acknowledged_at: string;
}

export interface NutritionSource {
  id: string;
  name: string;
  source_type: 'verified_db' | 'packaged_label' | 'internal_recipe' | 'ai_estimate';
  license_note: string;
  url?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  name_ur?: string;
  brand?: string;
  barcode?: string;
  category: string;
  source_id: string;
  source_badge: 'Verified' | 'Packaged' | 'Internal' | 'AI Estimate';
  calories_per_100g: number;
  protein_g_per_100g: number;
  carbs_g_per_100g: number;
  fat_g_per_100g: number;
  fiber_g_per_100g: number;
  sodium_mg_per_100g: number;
  sugar_g_per_100g: number;
  potassium_mg_per_100g?: number | null;
  status: 'published' | 'draft' | 'archived';
  allergen_codes: string[]; // materialized view of food_allergen_links
  default_serving_g: number;
  default_serving_label: string;
}

export interface FoodAllergenLink {
  food_item_id: string;
  allergen_id: string;
  presence_type: 'contains' | 'may_contain';
}

export interface FoodPortion {
  id: string;
  food_item_id: string;
  label: string;
  grams: number;
}

export interface FoodAlias {
  id: string;
  food_item_id: string;
  alias: string;
  language: LanguageCode;
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  food_item_id?: string | null;
  name: string;
  name_ur?: string;
  quantity: number;
  unit: string;
  grams: number;
  allergen_codes?: string[];
}

export interface RecipeStep {
  id: string;
  recipe_id: string;
  step_number: number;
  instruction_en: string;
  instruction_ur?: string;
}

export interface RecipeNutritionSnapshot {
  recipe_id: string;
  calories_per_serving: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  sodium_mg: number;
  is_estimate: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  title_ur?: string;
  slug: string;
  cuisine: string;
  region: string;
  summary: string;
  summary_ur?: string;
  prep_time_min: number;
  cook_time_min: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'advanced';
  visual_theme: 'bowl' | 'salmon' | 'dal' | 'oatmeal' | 'salad' | 'wrap' | 'soup' | 'stirfry' | 'yogurt' | 'rice';
  image_asset_id?: string | null;
  image_url?: string | null;
  status: 'published' | 'draft' | 'archived';
  is_ai_generated?: boolean;
  verified_by?: string;
  tags: string[]; // materialized view of recipe_tag_links
  allergen_codes: string[]; // materialized view of recipe_allergen_links
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  nutrition: RecipeNutritionSnapshot;
  updated_at: string;
}

export interface PlanMeal {
  id: string;
  diet_plan_day_id: string;
  slot: MealSlot;
  recipe_id?: string | null;
  title: string;
  calories_est: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  visual_theme: Recipe['visual_theme'];
  prep_time_min: number;
  allergen_codes: string[];
  notes?: string;
  is_completed: boolean;
  swapped_from_title?: string;
}

export interface DietPlanDay {
  id: string;
  diet_plan_id: string;
  day_index: number; // 0..6
  date_iso: string;
  label: string;
  meals: PlanMeal[];
}

export interface DietPlan {
  id: string;
  user_id: string;
  title: string;
  goal_type: GoalType;
  target_calories_kcal: number;
  target_protein_g: number;
  target_carbs_g: number;
  target_fat_g: number;
  target_fiber_g: number;
  formula_version: string;
  is_ai_draft: boolean;
  status: 'active' | 'draft' | 'archived';
  summary_note: string;
  days: DietPlanDay[];
  created_at: string;
  updated_at: string;
}

export interface FoodDiaryEntry {
  id: string;
  user_id: string;
  date_iso: string;
  slot: MealSlot;
  food_item_id?: string | null;
  recipe_id?: string | null;
  name: string;
  servings: number;
  grams: number;
  calories_kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  source_badge: FoodItem['source_badge'];
  logged_at: string;
}

export interface FoodScanSession {
  id: string;
  user_id: string;
  detected_items: Array<{
    name: string;
    portion_g: number;
    calories_kcal: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    fiber_g: number;
    confidence: 'high' | 'medium' | 'low';
    allergen_warnings: string[];
  }>;
  status: 'draft' | 'confirmed' | 'discarded';
  created_at: string;
}

export interface WeightEntry {
  id: string;
  user_id: string;
  date_iso: string;
  weight_kg: number;
  note?: string;
}

export interface ProgressGoal {
  id: string;
  user_id: string;
  title: string;
  metric_type: 'weight' | 'hydration' | 'fiber' | 'habits' | 'protein';
  target_value: number;
  current_value: number;
  unit: string;
}

export interface WaterLog {
  id: string;
  user_id: string;
  date_iso: string;
  amount_ml: number;
  logged_at: string;
}

export interface HabitDefinition {
  id: string;
  user_id: string;
  title: string;
  title_ur?: string;
  category: 'nutrition' | 'hydration' | 'mindful' | 'movement';
  target_days_per_week: number;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  date_iso: string;
  completed: boolean;
}

export interface GroceryListItem {
  id: string;
  grocery_list_id: string;
  name: string;
  category: 'Produce' | 'Proteins' | 'Grains & Legumes' | 'Dairy & Alternatives' | 'Pantry & Spices';
  quantity_label: string;
  is_checked: boolean;
  source_meal?: string;
  in_pantry?: boolean;
}

export interface PantryItem {
  id: string;
  user_id: string;
  name: string;
  category: GroceryListItem['category'];
  quantity_label: string;
  status: 'stocked' | 'low' | 'out';
}

export interface NutritionistProfile {
  id: string;
  full_name: string;
  credentials: string;
  verification_status: 'verified' | 'pending';
  specialties: string[];
  languages: string[];
  region: string;
  bio: string;
  experience_years: number;
  next_available_slot: string;
  consultation_mode: string;
  initials: string;
  rating_demo: number;
}

export interface ConsultationRequest {
  id: string;
  user_id: string;
  user_name: string;
  nutritionist_id: string;
  nutritionist_name: string;
  goal_summary: string;
  preferred_window: string;
  share_diet_plan: boolean;
  share_allergens: boolean;
  share_diary_summary: boolean;
  status: 'pending' | 'accepted' | 'in_review' | 'completed' | 'declined';
  nutritionist_note?: string;
  created_at: string;
}

export interface PlanReview {
  id: string;
  diet_plan_id: string;
  nutritionist_id: string;
  client_name: string;
  status: 'awaiting_review' | 'approved' | 'changes_suggested';
  comments: string;
  updated_at: string;
}

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  monthly_price_usd: number;
  annual_price_usd: number;
  ai_daily_limit: number;
  features: string[];
}

export interface AiMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  safety_banner?: string;
  thinking_used?: boolean;
  model_used?: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  category: 'meal' | 'hydration' | 'nutritionist' | 'system';
  is_read: boolean;
  created_at: string;
  href?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: 'account' | 'nutrition' | 'billing' | 'bug' | 'privacy';
  message: string;
  status: 'open' | 'resolved';
  created_at: string;
}

export interface AdminAuditLog {
  id: string;
  actor_name: string;
  action: string;
  target: string;
  timestamp: string;
  status: 'Success' | 'Warning' | 'Blocked';
  reason: string;
}

export interface PlatformFeatureFlag {
  key: string;
  label: string;
  scope: string;
  enabled: boolean;
}

export interface AiSafetyEvent {
  id: string;
  case_code: string;
  category: 'Medical Scope Guard' | 'Allergen Conflict' | 'Eating Disorder Referral';
  summary: string;
  status: 'open' | 'verified';
  created_at: string;
}
