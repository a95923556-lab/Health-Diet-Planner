/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { I18nProvider } from './i18n/I18nContext';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { ToastProvider } from './components/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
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
import { AdminRecipesPage } from './pages/AdminRecipesPage';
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

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { state } = useAppState();
  const location = useLocation();
  if (!state.authInitialized) return <div className="min-h-screen grid place-items-center text-sm text-[#58665E]">Checking your session…</div>;
  if (!state.isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

function RequireRole({ role, children }: { role: 'nutritionist' | 'admin'; children: React.ReactNode }) {
  const { state } = useAppState();
  if (!state.authInitialized) return <div className="min-h-screen grid place-items-center text-sm text-[#58665E]">Checking your session…</div>;
  if (!state.isAuthenticated) return <Navigate to="/auth" replace />;
  if (state.role !== role && state.role !== 'admin') return <Navigate to="/app" replace />;
  return <>{children}</>;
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
      <ThemeProvider>
      <I18nProvider>
        <AppStateProvider>
          <ToastProvider>
            <ServiceWorkerRegistrar />
            <BrowserRouter>
              <Routes>
                {/* 1–3 Public / Auth / Onboarding */}
                <Route path="/" element={<AutoStartGate />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/onboarding/profile" element={<RequireAuth><OnboardingPage /></RequireAuth>} />

                {/* 4–8 Dashboard, Plans, Meal Planner */}
                <Route path="/app" element={<RequireAuth><DashboardPage /></RequireAuth>} />
                <Route path="/app/diet-plans/create" element={<RequireAuth><DietPlanBuilderPage /></RequireAuth>} />
                <Route path="/app/diet-plans/:planId" element={<RequireAuth><DietPlanDetailPage /></RequireAuth>} />
                <Route path="/app/meal-planner" element={<RequireAuth><MealPlannerPage /></RequireAuth>} />
                <Route path="/app/meal-planner/meal/:mealId" element={<RequireAuth><MealDetailSwapPage /></RequireAuth>} />

                {/* 9–11 Recipes */}
                <Route path="/recipes" element={<RecipesPage />} />
                <Route path="/recipes/:recipeId" element={<RecipeDetailPage />} />
                <Route path="/app/ai-recipes" element={<RequireAuth><AiRecipeCreatorPage /></RequireAuth>} />

                {/* 12–18 Food, Tracking, Grocery, Assistant */}
                <Route path="/app/foods" element={<RequireAuth><FoodDatabasePage /></RequireAuth>} />
                <Route path="/app/food-scanner" element={<RequireAuth><FoodScannerPage /></RequireAuth>} />
                <Route path="/app/diary" element={<RequireAuth><FoodDiaryPage /></RequireAuth>} />
                <Route path="/app/progress" element={<RequireAuth><ProgressPage /></RequireAuth>} />
                <Route path="/app/hydration" element={<RequireAuth><HydrationHabitsPage /></RequireAuth>} />
                <Route path="/app/grocery-list" element={<RequireAuth><GroceryListPage /></RequireAuth>} />
                <Route path="/app/assistant" element={<RequireAuth><AiAssistantPage /></RequireAuth>} />

                {/* 19–23 Nutritionists, Settings, Membership, Help */}
                <Route path="/nutritionists" element={<NutritionistsPage />} />
                <Route path="/nutritionists/:nutritionistId" element={<RequireAuth><NutritionistDetailPage /></RequireAuth>} />
                <Route path="/app/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
                <Route path="/app/membership" element={<RequireAuth><MembershipPage /></RequireAuth>} />
                <Route path="/app/help" element={<RequireAuth><HelpNotificationsPage /></RequireAuth>} />

                {/* 24 Nutritionist Workspace */}
                <Route path="/nutritionist" element={<RequireRole role="nutritionist"><NutritionistWorkspacePage /></RequireRole>} />

                {/* 25–28 & 30 Admin Console */}
                <Route path="/admin" element={<RequireRole role="admin"><AdminOverviewPage /></RequireRole>} />
                <Route path="/admin/users" element={<RequireRole role="admin"><AdminUsersPage /></RequireRole>} />
                <Route path="/admin/catalog" element={<RequireRole role="admin"><AdminCatalogPage /></RequireRole>} />
                <Route path="/admin/recipes" element={<RequireRole role="admin"><AdminRecipesPage /></RequireRole>} />
                <Route path="/admin/ai-analytics" element={<RequireRole role="admin"><AdminAiAnalyticsPage /></RequireRole>} />
                <Route path="/admin/settings" element={<RequireRole role="admin"><AdminSettingsPage /></RequireRole>} />

                {/* 29 PWA Install, Offline & Update */}
                <Route path="/app/pwa" element={<RequireAuth><PwaPage /></RequireAuth>} />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AppStateProvider>
      </I18nProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
