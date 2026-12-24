import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createSeedDietPlan,
  getTodayIso,
  SEED_ADMIN_USERS,
  SEED_AI_SAFETY_EVENTS,
  SEED_AUDIT_LOGS,
  SEED_CONSULTATION_REQUESTS,
  SEED_DIARY_ENTRIES,
  SEED_FEATURE_FLAGS,
  SEED_FOOD_ITEMS,
  SEED_GROCERY_ITEMS,
  SEED_HABIT_LOGS,
  SEED_HABITS,
  SEED_NOTIFICATIONS,
  SEED_NUTRITIONISTS,
  SEED_PANTRY_ITEMS,
  SEED_PLAN_REVIEWS,
  SEED_RECIPES,
  SEED_SUPPORT_TICKETS,
  SEED_WATER_LOGS,
  SEED_WEIGHT_ENTRIES,
} from '../data/seedData';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase/client';
import type {
  AdminAuditLog,
  AiMessage,
  AiSafetyEvent,
  AppRole,
  ConsultationRequest,
  DietPlan,
  FoodDiaryEntry,
  FoodItem,
  GroceryListItem,
  HabitDefinition,
  HabitLog,
  HealthProfile,
  MealSlot,
  NotificationItem,
  NutritionistProfile,
  PantryItem,
  PlanReview,
  PlatformFeatureFlag,
  Profile,
  Recipe,
  SafetyDisclosure,
  SubscriptionTier,
  SupportTicket,
  UserPreferences,
  WaterLog,
  WeightEntry,
} from '../types/schema';

interface PersistedState {
  role: AppRole;
  tier: SubscriptionTier;
  isAuthenticated: boolean;
  authInitialized: boolean;
  userName: string;
  userEmail: string;
  healthProfile: HealthProfile;
  preferences: UserPreferences;
  allergens: string[];
  customAllergens: string[];
  dietaryRestrictions: string[];
  safetyDisclosure: SafetyDisclosure;
  activePlan: DietPlan;
  savedRecipeIds: string[];
  recipes: Recipe[];
  foodItems: FoodItem[];
  diaryEntries: FoodDiaryEntry[];
  waterLogs: WaterLog[];
  habits: HabitDefinition[];
  habitLogs: HabitLog[];
  weightEntries: WeightEntry[];
  groceryItems: GroceryListItem[];
  pantryItems: PantryItem[];
  nutritionists: NutritionistProfile[];
  consultationRequests: ConsultationRequest[];
  planReviews: PlanReview[];
  aiMessages: AiMessage[];
  notifications: NotificationItem[];
  supportTickets: SupportTicket[];
  adminUsers: Profile[];
  featureFlags: PlatformFeatureFlag[];
  auditLogs: AdminAuditLog[];
  safetyEvents: AiSafetyEvent[];
  cloudSyncWarning: string;
  freeAiDailyLimit: number;
  premiumAiDailyLimit: number;
  aiScannerEnabled: boolean;
  pwaUpdatePreview: boolean;
  pwaOfflinePreview: boolean;
}

const STORAGE_KEY = 'hdp_app_state_v1';

const DEFAULT_STATE: PersistedState = {
  role: 'user',
  tier: 'free',
  isAuthenticated: true,
  authInitialized: true,
  userName: 'Maya Lin',
  userEmail: 'maya.lin@example.com',
  healthProfile: {
    user_id: 'demo-user',
    birth_year: 1994,
    sex_for_calc: 'female',
    height_cm: 165,
    current_weight_kg: 70.0,
    target_weight_kg: 66.0,
    activity_level: 'moderate',
    goal_type: 'energy_balance',
    target_pace_kg_per_week: 0.3,
    region_code: 'US',
    cuisine_preferences: ['Mediterranean', 'South Asian'],
    cooking_time_limit_min: 30,
    budget_level: 'moderate',
    meals_per_day: 4,
    onboarding_completed: true,
    is_adult_confirmed: true,
    safety_flagged: false,
    safety_flag_reasons: [],
    updated_at: new Date().toISOString(),
  },
  preferences: {
    user_id: 'demo-user',
    language: 'en',
    unit_system: 'metric',
    energy_unit: 'kcal',
    hide_calorie_numbers: false,
    hide_weight_tracking: false,
    hydration_target_ml: 2200,
    week_start_day: 'monday',
    notifications_enabled: true,
    meal_reminders_enabled: true,
    hydration_reminders_enabled: true,
    updated_at: new Date().toISOString(),
  },
  allergens: ['peanuts'],
  customAllergens: [],
  dietaryRestrictions: ['halal'],
  safetyDisclosure: {
    user_id: 'demo-user',
    is_pregnant_or_nursing: false,
    has_eating_disorder_history: false,
    has_severe_chronic_condition: false,
    takes_blood_sugar_or_bp_meds: false,
    notes: '',
    acknowledged_at: new Date().toISOString(),
  },
  activePlan: createSeedDietPlan('demo-user'),
  savedRecipeIds: ['rec-641', 'rec-642'],
  recipes: SEED_RECIPES,
  foodItems: SEED_FOOD_ITEMS,
  diaryEntries: SEED_DIARY_ENTRIES,
  waterLogs: SEED_WATER_LOGS,
  habits: SEED_HABITS,
  habitLogs: SEED_HABIT_LOGS,
  weightEntries: SEED_WEIGHT_ENTRIES,
  groceryItems: SEED_GROCERY_ITEMS,
  pantryItems: SEED_PANTRY_ITEMS,
  nutritionists: SEED_NUTRITIONISTS,
  consultationRequests: SEED_CONSULTATION_REQUESTS,
  planReviews: SEED_PLAN_REVIEWS,
  aiMessages: [
    {
      id: 'm-1',
      conversation_id: 'conv-1',
      role: 'assistant',
      content:
        'Hello Maya. I can help explain nutrition estimates, brainstorm allergen-safe meal swaps, or suggest high-fiber breakfast ideas. I do not diagnose medical conditions or adjust medications.',
      model_used: 'gemini-helium',
      created_at: new Date().toISOString(),
    },
  ],
  notifications: SEED_NOTIFICATIONS,
  supportTickets: SEED_SUPPORT_TICKETS,
  adminUsers: SEED_ADMIN_USERS,
  featureFlags: SEED_FEATURE_FLAGS,
  auditLogs: SEED_AUDIT_LOGS,
  safetyEvents: SEED_AI_SAFETY_EVENTS,
  cloudSyncWarning: '',
  freeAiDailyLimit: 5,
  premiumAiDailyLimit: 50,
  aiScannerEnabled: true,
  pwaUpdatePreview: false,
  pwaOfflinePreview: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      healthProfile: { ...DEFAULT_STATE.healthProfile, ...(parsed.healthProfile ?? {}) },
      preferences: { ...DEFAULT_STATE.preferences, ...(parsed.preferences ?? {}) },
      safetyDisclosure: { ...DEFAULT_STATE.safetyDisclosure, ...(parsed.safetyDisclosure ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppStateContextValue {
  state: PersistedState;
  allUserAllergens: string[];
  switchDemoRole: (role: AppRole) => void;
  signInDemo: (name: string, email: string, role?: AppRole) => void;
  signOutDemo: () => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  updateHealthProfile: (patch: Partial<HealthProfile>) => void;
  setAllergensAndRestrictions: (allergens: string[], custom: string[], restrictions: string[]) => void;
  updateSafetyDisclosure: (patch: Partial<SafetyDisclosure>) => void;
  setActivePlan: (plan: DietPlan) => void;
  toggleMealCompleted: (mealId: string) => void;
  swapMeal: (mealId: string, recipe: Recipe) => void;
  toggleSavedRecipe: (recipeId: string) => void;
  addCustomRecipe: (recipe: Recipe) => void;
  updateRecipe: (recipe: Recipe) => void;
  addDiaryEntry: (entry: Omit<FoodDiaryEntry, 'id' | 'user_id' | 'logged_at'>) => void;
  removeDiaryEntry: (entryId: string) => void;
  addWaterLog: (amountMl: number) => void;
  removeWaterLog: (logId: string) => void;
  toggleHabitToday: (habitId: string) => void;
  addHabit: (title: string, category: HabitDefinition['category']) => void;
  addWeightEntry: (weightKg: number, note?: string) => void;
  toggleGroceryItem: (itemId: string) => void;
  addGroceryItem: (name: string, category: GroceryListItem['category'], quantityLabel: string) => void;
  removeGroceryItem: (itemId: string) => void;
  syncGroceryFromPlan: () => void;
  cyclePantryStatus: (itemId: string) => void;
  addPantryItem: (name: string, category: GroceryListItem['category'], quantityLabel: string) => void;
  addAiMessage: (msg: Omit<AiMessage, 'id' | 'created_at'>) => void;
  clearAiMessages: () => void;
  submitConsultationRequest: (req: Omit<ConsultationRequest, 'id' | 'user_id' | 'user_name' | 'status' | 'created_at'>) => void;
  updatePlanReview: (reviewId: string, status: PlanReview['status'], comments: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  submitSupportTicket: (subject: string, category: SupportTicket['category'], message: string) => void;
  updateAdminUser: (userId: string, patch: Partial<Profile>, reason: string) => void;
  toggleFeatureFlag: (key: string) => void;
  saveAdminAiLimits: (freeLimit: number, premiumLimit: number, scannerEnabled: boolean) => void;
  verifySafetyEvent: (eventId: string) => void;
  addAuditLog: (action: string, target: string, reason: string, status?: AdminAuditLog['status']) => void;
  setPwaPreview: (offline: boolean, updateAvailable: boolean) => void;
  deleteAccountDemo: () => void;
  resetDemoData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => {
    const initial = loadInitialState();
    return isSupabaseConfigured ? { ...initial, isAuthenticated: false, authInitialized: false, role: 'guest' } : initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let active = true;
    const applySession = async (session: Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']) => {
      if (!active) return;
      const user = session?.user;
      if (!user || !user.email_confirmed_at) {
        setState((prev) => ({
          ...prev,
          isAuthenticated: false,
          authInitialized: true,
          role: 'guest',
          userName: '',
          userEmail: '',
        }));
        return;
      }

      // User role and health data are loaded from RLS-protected database rows, never from browser metadata.
      const [profileResult, healthResult, preferencesResult, allergensResult, restrictionsResult, safetyResult, diaryResult, waterResult, weightResult] = await Promise.all([
        supabase.from('profiles').select('role, full_name').eq('id', user.id).maybeSingle(),
        supabase.from('health_profiles').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('user_preferences').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('user_allergens').select('custom_label, allergens(code)').eq('user_id', user.id),
        supabase.from('user_dietary_restrictions').select('dietary_restrictions(code)').eq('user_id', user.id),
        supabase.from('safety_disclosures').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('food_diary_entries').select('*').eq('user_id', user.id).order('logged_at', { ascending: false }).limit(500),
        supabase.from('water_logs').select('*').eq('user_id', user.id).order('logged_at', { ascending: false }).limit(500),
        supabase.from('weight_entries').select('*').eq('user_id', user.id).order('date_iso', { ascending: false }).limit(500),
      ]);
      if (!active) return;

      const allowedRoles = ['user', 'nutritionist', 'admin'] as const;
      const rawRole = profileResult.data?.role;
      const profileRole = allowedRoles.includes(rawRole) ? rawRole : 'user';
      const profileName = profileResult.data?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || '';
      const now = new Date().toISOString();

      const savedAllergens = (allergensResult.data || []).flatMap((row) => {
        const allergen = Array.isArray(row.allergens) ? row.allergens[0] : row.allergens;
        return allergen?.code ? [allergen.code] : [];
      });
      const customAllergens = (allergensResult.data || [])
        .flatMap((row) => typeof row.custom_label === 'string' ? row.custom_label.split(',').map((value) => value.trim()).filter(Boolean) : []);
      const savedRestrictions = (restrictionsResult.data || []).flatMap((row) => {
        const restriction = Array.isArray(row.dietary_restrictions) ? row.dietary_restrictions[0] : row.dietary_restrictions;
        return restriction?.code ? [restriction.code] : [];
      });

      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        authInitialized: true,
        role: profileRole,
        userName: profileName,
        userEmail: user.email || '',
        healthProfile: healthResult.data
          ? { ...prev.healthProfile, ...healthResult.data, user_id: user.id }
          : {
              ...prev.healthProfile,
              user_id: user.id,
              birth_year: 0,
              sex_for_calc: 'prefer_not_to_say',
              height_cm: 0,
              current_weight_kg: 0,
              target_weight_kg: null,
              activity_level: 'moderate',
              goal_type: 'maintain',
              target_pace_kg_per_week: null,
              region_code: 'PK',
              cuisine_preferences: [],
              cooking_time_limit_min: 30,
              budget_level: 'moderate',
              meals_per_day: 3,
              onboarding_completed: false,
              is_adult_confirmed: false,
              safety_flagged: false,
              safety_flag_reasons: [],
              updated_at: now,
            },
        preferences: preferencesResult.data
          ? { ...prev.preferences, ...preferencesResult.data, user_id: user.id }
          : {
              ...prev.preferences,
              user_id: user.id,
              language: 'en',
              unit_system: 'metric',
              energy_unit: 'kcal',
              hide_calorie_numbers: false,
              hide_weight_tracking: false,
              hydration_target_ml: 2200,
              week_start_day: 'monday',
              notifications_enabled: true,
              meal_reminders_enabled: true,
              hydration_reminders_enabled: true,
              updated_at: now,
            },
        allergens: savedAllergens,
        customAllergens,
        dietaryRestrictions: savedRestrictions,
        safetyDisclosure: safetyResult.data
          ? { ...prev.safetyDisclosure, ...safetyResult.data, user_id: user.id }
          : {
              ...prev.safetyDisclosure,
              user_id: user.id,
              is_pregnant_or_nursing: false,
              has_eating_disorder_history: false,
              has_severe_chronic_condition: false,
              takes_blood_sugar_or_bp_meds: false,
              notes: '',
              acknowledged_at: '',
            },
        activePlan: {
          ...prev.activePlan,
          user_id: user.id,
          title: 'No plan created yet',
          target_calories_kcal: 0,
          target_protein_g: 0,
          target_carbs_g: 0,
          target_fat_g: 0,
          target_fiber_g: 0,
          days: [],
          status: 'draft',
          summary_note: 'Complete your profile to start building a plan.',
          updated_at: now,
        },
        diaryEntries: (diaryResult.data || []).map((row) => ({ ...row, source_badge: 'Internal' as const })),
        waterLogs: waterResult.data || [],
        habits: [],
        habitLogs: [],
        weightEntries: weightResult.data || [],
        groceryItems: [],
        pantryItems: [],
        aiMessages: [],
        notifications: [],
        consultationRequests: [],
        planReviews: [],
        supportTickets: [],
        recipes: [],
        foodItems: [],
        nutritionists: [],
        savedRecipeIds: [],
        adminUsers: [],
        auditLogs: [],
        safetyEvents: [],
        cloudSyncWarning: '',
      }));
    };

    void supabase.auth.getSession().then(({ data }) => applySession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const allUserAllergens = [...state.allergens, ...state.customAllergens].filter(Boolean);

  const value: AppStateContextValue = {
    state,
    allUserAllergens,
    switchDemoRole: (role) =>
      setState((prev) => ({
        ...prev,
        role,
        isAuthenticated: role !== 'guest',
      })),
    signInDemo: (name, email, role = 'user') =>
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        userName: name || prev.userName,
        userEmail: email || prev.userEmail,
        role,
      })),
    signOutDemo: () => {
      const supabase = getSupabaseClient();
      if (supabase) void supabase.auth.signOut();
      setState((prev) => ({
        ...prev,
        isAuthenticated: false,
        role: 'guest',
      }));
    },
    updatePreferences: (patch) =>
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch, updated_at: new Date().toISOString() },
      })),
    updateHealthProfile: (patch) =>
      setState((prev) => ({
        ...prev,
        healthProfile: { ...prev.healthProfile, ...patch, updated_at: new Date().toISOString() },
      })),
    setAllergensAndRestrictions: (allergens, customAllergens, dietaryRestrictions) =>
      setState((prev) => ({ ...prev, allergens, customAllergens, dietaryRestrictions })),
    updateSafetyDisclosure: (patch) =>
      setState((prev) => ({
        ...prev,
        safetyDisclosure: { ...prev.safetyDisclosure, ...patch },
      })),
    setActivePlan: (activePlan) => setState((prev) => ({ ...prev, activePlan })),
    toggleMealCompleted: (mealId) =>
      setState((prev) => ({
        ...prev,
        activePlan: {
          ...prev.activePlan,
          days: prev.activePlan.days.map((day) => ({
            ...day,
            meals: day.meals.map((meal) =>
              meal.id === mealId ? { ...meal, is_completed: !meal.is_completed } : meal
            ),
          })),
        },
      })),
    swapMeal: (mealId, recipe) =>
      setState((prev) => ({
        ...prev,
        activePlan: {
          ...prev.activePlan,
          updated_at: new Date().toISOString(),
          days: prev.activePlan.days.map((day) => ({
            ...day,
            meals: day.meals.map((meal) =>
              meal.id === mealId
                ? {
                    ...meal,
                    swapped_from_title: meal.title,
                    recipe_id: recipe.id,
                    title: recipe.title,
                    calories_est: recipe.nutrition.calories_per_serving,
                    protein_g: recipe.nutrition.protein_g,
                    carbs_g: recipe.nutrition.carbs_g,
                    fat_g: recipe.nutrition.fat_g,
                    fiber_g: recipe.nutrition.fiber_g,
                    prep_time_min: recipe.prep_time_min + recipe.cook_time_min,
                    visual_theme: recipe.visual_theme,
                    allergen_codes: recipe.allergen_codes,
                  }
                : meal
            ),
          })),
        },
      })),
    toggleSavedRecipe: (recipeId) =>
      setState((prev) => ({
        ...prev,
        savedRecipeIds: prev.savedRecipeIds.includes(recipeId)
          ? prev.savedRecipeIds.filter((id) => id !== recipeId)
          : [...prev.savedRecipeIds, recipeId],
      })),
    addCustomRecipe: (recipe) =>
      setState((prev) => ({
        ...prev,
        recipes: [recipe, ...prev.recipes],
        savedRecipeIds: [recipe.id, ...prev.savedRecipeIds],
      })),
    updateRecipe: (recipe) =>
      setState((prev) => ({
        ...prev,
        recipes: prev.recipes.map((r) => (r.id === recipe.id ? recipe : r)),
      })),
    addDiaryEntry: (entry) =>
      setState((prev) => {
        const client = getSupabaseClient();
        const id = crypto.randomUUID();
        const userId = prev.healthProfile.user_id;
        const loggedAt = new Date().toISOString();
        if (client && prev.isAuthenticated) {
          const databaseEntry = { ...entry };
          delete (databaseEntry as Partial<FoodDiaryEntry>).source_badge;
          void client.from('food_diary_entries').insert({
            ...databaseEntry,
            id,
            user_id: userId,
          }).then(({ error }) => {
            if (error) setState((current) => ({ ...current, cloudSyncWarning: 'A food diary entry could not sync. Please check your connection and try again.' }));
          });
        }
        return {
          ...prev,
          diaryEntries: [...prev.diaryEntries, { ...entry, id, user_id: userId, logged_at: loggedAt }],
        };
      }),
    removeDiaryEntry: (entryId) => {
      const client = getSupabaseClient();
      if (client && /^[0-9a-f-]{36}$/i.test(entryId)) {
        void client.from('food_diary_entries').delete().eq('id', entryId);
      }
      setState((prev) => ({ ...prev, diaryEntries: prev.diaryEntries.filter((e) => e.id !== entryId) }));
    },
    addWaterLog: (amountMl) =>
      setState((prev) => {
        const client = getSupabaseClient();
        const id = crypto.randomUUID();
        const userId = prev.healthProfile.user_id;
        const dateIso = getTodayIso();
        const loggedAt = new Date().toISOString();
        if (client && prev.isAuthenticated) {
          void client.from('water_logs').insert({ id, user_id: userId, date_iso: dateIso, amount_ml: amountMl, logged_at: loggedAt })
            .then(({ error }) => {
              if (error) setState((current) => ({ ...current, cloudSyncWarning: 'A hydration log could not sync. Please check your connection and try again.' }));
            });
        }
        return {
          ...prev,
          waterLogs: [...prev.waterLogs, { id, user_id: userId, date_iso: dateIso, amount_ml: amountMl, logged_at: loggedAt }],
        };
      }),
    removeWaterLog: (logId) => {
      const client = getSupabaseClient();
      if (client && /^[0-9a-f-]{36}$/i.test(logId)) {
        void client.from('water_logs').delete().eq('id', logId);
      }
      setState((prev) => ({ ...prev, waterLogs: prev.waterLogs.filter((l) => l.id !== logId) }));
    },
    toggleHabitToday: (habitId) =>
      setState((prev) => {
        const today = getTodayIso();
        const exists = prev.habitLogs.find((l) => l.habit_id === habitId && l.date_iso === today);
        if (exists) {
          return {
            ...prev,
            habitLogs: prev.habitLogs.map((l) =>
              l.id === exists.id ? { ...l, completed: !l.completed } : l
            ),
          };
        }
        return {
          ...prev,
          habitLogs: [
            ...prev.habitLogs,
            { id: `hl-${Date.now()}`, habit_id: habitId, user_id: 'demo-user', date_iso: today, completed: true },
          ],
        };
      }),
    addHabit: (title, category) =>
      setState((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          { id: `hab-${Date.now()}`, user_id: 'demo-user', title, category, target_days_per_week: 5 },
        ],
      })),
    addWeightEntry: (weightKg, note) =>
      setState((prev) => {
        const client = getSupabaseClient();
        const id = crypto.randomUUID();
        const userId = prev.healthProfile.user_id;
        const dateIso = getTodayIso();
        if (client && prev.isAuthenticated) {
          void client.from('weight_entries').insert({ id, user_id: userId, date_iso: dateIso, weight_kg: weightKg, note })
            .then(({ error }) => {
              if (error) setState((current) => ({ ...current, cloudSyncWarning: 'A weight entry could not sync. Please check your connection and try again.' }));
            });
          void client.from('health_profiles').update({ current_weight_kg: weightKg }).eq('user_id', userId);
        }
        return {
          ...prev,
          weightEntries: [...prev.weightEntries, { id, user_id: userId, date_iso: dateIso, weight_kg: weightKg, note }],
          healthProfile: { ...prev.healthProfile, current_weight_kg: weightKg },
        };
      }),
    toggleGroceryItem: (itemId) =>
      setState((prev) => ({
        ...prev,
        groceryItems: prev.groceryItems.map((g) =>
          g.id === itemId ? { ...g, is_checked: !g.is_checked } : g
        ),
      })),
    addGroceryItem: (name, category, quantityLabel) =>
      setState((prev) => ({
        ...prev,
        groceryItems: [
          { id: `gi-${Date.now()}`, grocery_list_id: 'gl-1', name, category, quantity_label: quantityLabel, is_checked: false },
          ...prev.groceryItems,
        ],
      })),
    removeGroceryItem: (itemId) =>
      setState((prev) => ({
        ...prev,
        groceryItems: prev.groceryItems.filter((g) => g.id !== itemId),
      })),
    syncGroceryFromPlan: () =>
      setState((prev) => {
        const existingNames = new Set(prev.groceryItems.map((g) => g.name.toLowerCase()));
        const additions: GroceryListItem[] = [];
        for (const day of prev.activePlan.days.slice(0, 3)) {
          for (const meal of day.meals) {
            const recipe = prev.recipes.find((r) => r.id === meal.recipe_id);
            if (!recipe) continue;
            for (const ing of recipe.ingredients) {
              if (!existingNames.has(ing.name.toLowerCase())) {
                existingNames.add(ing.name.toLowerCase());
                additions.push({
                  id: `gi-sync-${Date.now()}-${additions.length}`,
                  grocery_list_id: 'gl-1',
                  name: ing.name,
                  category: 'Produce',
                  quantity_label: `${ing.quantity} ${ing.unit}`,
                  is_checked: false,
                  source_meal: meal.title,
                  in_pantry: prev.pantryItems.some(
                    (p) => p.status === 'stocked' && p.name.toLowerCase().includes(ing.name.toLowerCase())
                  ),
                });
              }
            }
          }
        }
        return {
          ...prev,
          groceryItems: [...additions.slice(0, 6), ...prev.groceryItems],
        };
      }),
    cyclePantryStatus: (itemId) =>
      setState((prev) => ({
        ...prev,
        pantryItems: prev.pantryItems.map((p) => {
          if (p.id !== itemId) return p;
          const next: PantryItem['status'] =
            p.status === 'stocked' ? 'low' : p.status === 'low' ? 'out' : 'stocked';
          return { ...p, status: next };
        }),
      })),
    addPantryItem: (name, category, quantityLabel) =>
      setState((prev) => ({
        ...prev,
        pantryItems: [
          { id: `pa-${Date.now()}`, user_id: 'demo-user', name, category, quantity_label: quantityLabel, status: 'stocked' },
          ...prev.pantryItems,
        ],
      })),
    addAiMessage: (msg) =>
      setState((prev) => ({
        ...prev,
        aiMessages: [
          ...prev.aiMessages,
          { ...msg, id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, created_at: new Date().toISOString() },
        ],
      })),
    clearAiMessages: () =>
      setState((prev) => ({
        ...prev,
        aiMessages: prev.aiMessages.slice(0, 1),
      })),
    submitConsultationRequest: (req) =>
      setState((prev) => ({
        ...prev,
        consultationRequests: [
          {
            ...req,
            id: `cr-${Date.now()}`,
            user_id: 'demo-user',
            user_name: prev.userName,
            status: 'pending',
            created_at: new Date().toISOString(),
          },
          ...prev.consultationRequests,
        ],
      })),
    updatePlanReview: (reviewId, status, comments) =>
      setState((prev) => ({
        ...prev,
        planReviews: prev.planReviews.map((pr) =>
          pr.id === reviewId ? { ...pr, status, comments, updated_at: new Date().toISOString() } : pr
        ),
      })),
    markAllNotificationsRead: () =>
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, is_read: true })),
      })),
    markNotificationRead: (id) =>
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      })),
    submitSupportTicket: (subject, category, message) =>
      setState((prev) => ({
        ...prev,
        supportTickets: [
          {
            id: `st-${Date.now().toString().slice(-4)}`,
            subject,
            category,
            message,
            status: 'open',
            created_at: getTodayIso(),
          },
          ...prev.supportTickets,
        ],
      })),
    updateAdminUser: (userId, patch, reason) =>
      setState((prev) => {
        const target = prev.adminUsers.find((u) => u.id === userId);
        const log: AdminAuditLog = {
          id: `al-${Date.now()}`,
          actor_name: prev.userName,
          action: patch.role ? 'Role Change' : 'Account Status',
          target: target?.email ?? userId,
          timestamp: new Date().toLocaleString(),
          status: 'Success',
          reason: reason || 'Admin update via demo console',
        };
        return {
          ...prev,
          adminUsers: prev.adminUsers.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
          auditLogs: [log, ...prev.auditLogs],
        };
      }),
    toggleFeatureFlag: (key) =>
      setState((prev) => {
        const nextFlags = prev.featureFlags.map((f) =>
          f.key === key ? { ...f, enabled: !f.enabled } : f
        );
        const log: AdminAuditLog = {
          id: `al-${Date.now()}`,
          actor_name: prev.userName,
          action: 'Feature Flag',
          target: key,
          timestamp: new Date().toLocaleString(),
          status: 'Success',
          reason: 'Updated in System Settings',
        };
        return {
          ...prev,
          featureFlags: nextFlags,
          auditLogs: [log, ...prev.auditLogs],
        };
      }),
    saveAdminAiLimits: (freeAiDailyLimit, premiumAiDailyLimit, aiScannerEnabled) =>
      setState((prev) => ({
        ...prev,
        freeAiDailyLimit,
        premiumAiDailyLimit,
        aiScannerEnabled,
        auditLogs: [
          {
            id: `al-${Date.now()}`,
            actor_name: prev.userName,
            action: 'AI Quota Config',
            target: `free=${freeAiDailyLimit}/d, premium=${premiumAiDailyLimit}/d`,
            timestamp: new Date().toLocaleString(),
            status: 'Success',
            reason: 'Updated AI usage guardrails',
          },
          ...prev.auditLogs,
        ],
      })),
    verifySafetyEvent: (eventId) =>
      setState((prev) => ({
        ...prev,
        safetyEvents: prev.safetyEvents.map((ev) =>
          ev.id === eventId ? { ...ev, status: 'verified' } : ev
        ),
      })),
    addAuditLog: (action, target, reason, status = 'Success') =>
      setState((prev) => ({
        ...prev,
        auditLogs: [
          {
            id: `al-${Date.now()}`,
            actor_name: prev.userName,
            action,
            target,
            timestamp: new Date().toLocaleString(),
            status,
            reason,
          },
          ...prev.auditLogs,
        ],
      })),
    setPwaPreview: (pwaOfflinePreview, pwaUpdatePreview) =>
      setState((prev) => ({ ...prev, pwaOfflinePreview, pwaUpdatePreview })),
    deleteAccountDemo: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      setState({ ...DEFAULT_STATE, isAuthenticated: false, role: 'guest' });
    },
    resetDemoData: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      setState(DEFAULT_STATE);
    },
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
