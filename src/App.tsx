/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { I18nProvider } from './i18n/I18nContext';
import { AppStateProvider } from './context/AppStateContext';
import { ToastProvider } from './components/ToastContext';
import { ErrorBoundary } from './components/UI';

import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { DietPlanBuilderPage } from './pages/DietPlanBuilderPage';
import { DietPlanDetailPage } from './pages/DietPlanDetailPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { MealDetailSwapPage } from './pages/MealDetailSwapPage';
import { RecipesPage } from './pages/RecipesPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { AiRecipeCreatorPage } from './pages/AiRecipeCreatorPage';
import { FoodDatabasePage } from './pages/FoodDatabasePage';
import { FoodScannerPage } from './pages/FoodScannerPage';
import { FoodDiaryPage } from './pages/FoodDiaryPage';
import { ProgressPage } from './pages/ProgressPage';
import { HydrationHabitsPage } from './pages/HydrationHabitsPage';
import { GroceryListPage } from './pages/GroceryListPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { NutritionistsPage } from './pages/NutritionistsPage';
import { NutritionistDetailPage } from './pages/NutritionistDetailPage';
import { SettingsPage } from './pages/SettingsPage';
import { MembershipPage } from './pages/MembershipPage';
import { HelpNotificationsPage } from './pages/HelpNotificationsPage';
import { NutritionistWorkspacePage } from './pages/NutritionistWorkspacePage';
import { AdminOverviewPage } from './pages/AdminOverviewPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminCatalogPage } from './pages/AdminCatalogPage';
import { AdminAiAnalyticsPage } from './pages/AdminAiAnalyticsPage';
import { PwaPage } from './pages/PwaPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

function AutoStartGate() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  if (params.get('autostart') === '1') {
    return <Navigate to="/app" replace />;
  }
  return <LandingPage />;
}

function ServiceWorkerRegistrar() {
  useEffect(() => {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
  }, []);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <I18nProvider>
        <AppStateProvider>
          <ToastProvider>
            <ServiceWorkerRegistrar />
            <BrowserRouter>
              <Routes>
                {/* 1–3 Public / Auth / Onboarding */}
                <Route path="/" element={<AutoStartGate />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/onboarding/profile" element={<OnboardingPage />} />

                {/* 4–8 Dashboard, Plans, Meal Planner */}
                <Route path="/app" element={<DashboardPage />} />
                <Route path="/app/diet-plans/create" element={<DietPlanBuilderPage />} />
                <Route path="/app/diet-plans/:planId" element={<DietPlanDetailPage />} />
                <Route path="/app/meal-planner" element={<MealPlannerPage />} />
                <Route path="/app/meal-planner/meal/:mealId" element={<MealDetailSwapPage />} />

                {/* 9–11 Recipes */}
                <Route path="/recipes" element={<RecipesPage />} />
                <Route path="/recipes/:recipeId" element={<RecipeDetailPage />} />
                <Route path="/app/ai-recipes" element={<AiRecipeCreatorPage />} />

                {/* 12–18 Food, Tracking, Grocery, Assistant */}
                <Route path="/app/foods" element={<FoodDatabasePage />} />
                <Route path="/app/food-scanner" element={<FoodScannerPage />} />
                <Route path="/app/diary" element={<FoodDiaryPage />} />
                <Route path="/app/progress" element={<ProgressPage />} />
                <Route path="/app/hydration" element={<HydrationHabitsPage />} />
                <Route path="/app/grocery-list" element={<GroceryListPage />} />
                <Route path="/app/assistant" element={<AiAssistantPage />} />

                {/* 19–23 Nutritionists, Settings, Membership, Help */}
                <Route path="/nutritionists" element={<NutritionistsPage />} />
                <Route path="/nutritionists/:nutritionistId" element={<NutritionistDetailPage />} />
                <Route path="/app/settings" element={<SettingsPage />} />
                <Route path="/app/membership" element={<MembershipPage />} />
                <Route path="/app/help" element={<HelpNotificationsPage />} />

                {/* 24 Nutritionist Workspace */}
                <Route path="/nutritionist" element={<NutritionistWorkspacePage />} />

                {/* 25–28 & 30 Admin Console */}
                <Route path="/admin" element={<AdminOverviewPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/catalog" element={<AdminCatalogPage />} />
                <Route path="/admin/ai-analytics" element={<AdminAiAnalyticsPage />} />
                <Route path="/admin/settings" element={<AdminSettingsPage />} />

                {/* 29 PWA Install, Offline & Update */}
                <Route path="/app/pwa" element={<PwaPage />} />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AppStateProvider>
      </I18nProvider>
    </ErrorBoundary>
  );
}
