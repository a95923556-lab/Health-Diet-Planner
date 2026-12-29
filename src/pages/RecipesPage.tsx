import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bookmark, Clock, Search, Sparkles } from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Badge, Button, Card, EmptyState } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useI18n } from '../i18n/I18nContext';
import { findAllergenConflicts } from '../lib/validation/safety';
import { useCatalogRecipes } from '../lib/recipeCatalog';

export function RecipesPage() {
  const { state, allUserAllergens, toggleSavedRecipe } = useAppState();
  const { language } = useI18n();
  const { recipes: catalogRecipes } = useCatalogRecipes();
  const [query, setQuery] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const [onlySafe, setOnlySafe] = useState(false);

  const recipeMap = new Map([...state.recipes, ...catalogRecipes].map((recipe) => [recipe.id, recipe]));
  const published = [...recipeMap.values()].filter((r) => r.status === 'published');
  const cuisines = ['All', ...Array.from(new Set(published.map((r) => r.cuisine)))];

  const filtered = published.filter((r) => {
    const matchesQ =
      !query.trim() ||
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())) ||
      r.cuisine.toLowerCase().includes(query.toLowerCase());
    const matchesC = cuisine === 'All' || r.cuisine === cuisine;
    const conflicts = findAllergenConflicts(r.allergen_codes, allUserAllergens);
    const matchesSafe = !onlySafe || conflicts.length === 0;
    return matchesQ && matchesC && matchesSafe;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F6]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#192820] sm:text-3xl">Recipe Explorer</h1>
            <p className="mt-1 text-sm text-[#58665E]">
              Culturally diverse dishes with transparent estimates and allergen indicators.
            </p>
          </div>
          <Link to="/app/ai-recipes">
            <Button>
              <Sparkles className="h-4 w-4" /> AI Recipe Creator
            </Button>
          </Link>
        </div>

        <Card className="p-4 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#58665E] absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes, tags (e.g., High Fiber, Halal)..."
              aria-label="Search recipes"
              className="w-full rounded-xl border border-[#E1E9E3] bg-white ps-10 pe-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {cuisines.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCuisine(c)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                  cuisine === c
                    ? 'bg-[#E7F4ED] border-[#176B4D] text-[#104B38]'
                    : 'bg-white border-[#E1E9E3] text-[#58665E] hover:bg-[#EEF3EF]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          {allUserAllergens.length > 0 && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#192820] whitespace-nowrap cursor-pointer">
              <input
                type="checkbox"
                checked={onlySafe}
                onChange={(e) => setOnlySafe(e.target.checked)}
                className="h-4 w-4 accent-[#176B4D]"
              />
              Hide allergen conflicts
            </label>
          )}
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title="No matching recipes"
            description="Try clearing your search term or relaxing a cuisine filter."
            action={
              <Button variant="outline" onClick={() => { setQuery(''); setCuisine('All'); setOnlySafe(false); }}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((r) => {
              const saved = state.savedRecipeIds.includes(r.id);
              const conflicts = findAllergenConflicts(r.allergen_codes, allUserAllergens);
              return (
                <Card key={r.id} className="overflow-hidden flex flex-col">
                  <Link to={`/recipes/${r.id}`}>
                    <FoodVisual theme={r.visual_theme} imageSrc={r.image_url || (r.id === 'rec-644' ? 'https://res.cloudinary.com/solin-fitness/image/upload/c_scale%2Cw_800%2Cq_auto%2Cf_auto/single-meal-images/qaqukcjy6fvzpzxqowdu' : r.id === 'rec-645' ? 'https://res.cloudinary.com/solin-fitness/image/upload/c_scale%2Cw_800%2Cq_auto%2Cf_auto/single-meal-images/qx0rxutyswhl384qc8th' : undefined)} className="h-44 w-full" alt={r.title} />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-xs text-[#58665E]">
                      <span>{r.cuisine}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5" /> {r.prep_time_min + r.cook_time_min} min
                      </span>
                    </div>
                    <Link to={`/recipes/${r.id}`} className="font-display text-base font-bold text-[#192820] hover:text-[#176B4D]">
                      {language === 'ur' && r.title_ur ? r.title_ur : r.title}
                    </Link>
                    <p className="text-xs text-[#58665E] line-clamp-2">
                      {language === 'ur' && r.summary_ur ? r.summary_ur : r.summary}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-auto pt-1">
                      {conflicts.length > 0 && (
                        <Badge tone="error">
                          <AlertTriangle className="h-3 w-3" /> {conflicts.join(', ')}
                        </Badge>
                      )}
                      {r.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} tone="primary">{tag}</Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#E1E9E3]">
                      {!state.preferences.hide_calorie_numbers ? (
                        <span className="text-xs font-medium text-[#58665E] tabular-nums">
                          ~{r.nutrition.calories_per_serving} kcal · {r.nutrition.protein_g}g P
                        </span>
                      ) : (
                        <span className="text-xs text-[#58665E] tabular-nums">
                          {r.nutrition.fiber_g}g fiber est.
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSavedRecipe(r.id)}
                        aria-label={saved ? `Unsave ${r.title}` : `Save ${r.title}`}
                        className={`rounded-lg p-1.5 cursor-pointer ${
                          saved ? 'bg-[#E7F4ED] text-[#176B4D]' : 'text-[#58665E] hover:bg-[#EEF3EF]'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
