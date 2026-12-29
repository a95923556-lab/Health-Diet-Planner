import { useCallback, useEffect, useState } from 'react';
import { getSupabaseClient } from './supabase/client';
import type { Recipe } from '../types/schema';

type CatalogRow = Record<string, any>;

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export function mapCatalogRecipe(row: CatalogRow): Recipe {
  const nutrition = firstRelation(row.recipe_nutrition_snapshots) ?? {};
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    title_ur: row.title_ur ?? undefined,
    slug: String(row.slug ?? ''),
    cuisine: String(row.cuisine ?? 'Global'),
    region: String(row.region ?? 'Global'),
    summary: String(row.summary ?? ''),
    prep_time_min: Number(row.prep_time_min ?? 0),
    cook_time_min: Number(row.cook_time_min ?? 0),
    servings: Number(row.servings ?? 1),
    difficulty: row.difficulty === 'medium' || row.difficulty === 'advanced' ? row.difficulty : 'easy',
    visual_theme: row.visual_theme ?? 'bowl',
    image_url: row.image_url ?? null,
    image_asset_id: row.image_asset_id ?? null,
    status: row.status ?? 'draft',
    is_ai_generated: Boolean(row.is_ai_generated),
    tags: (row.recipe_tag_links ?? []).map((link: CatalogRow) => firstRelation(link.recipe_tags)?.code).filter(Boolean),
    allergen_codes: (row.recipe_allergen_links ?? []).map((link: CatalogRow) => firstRelation(link.allergens)?.code).filter(Boolean),
    ingredients: (row.recipe_ingredients ?? []).map((item: CatalogRow) => ({
      id: String(item.id),
      recipe_id: String(item.recipe_id),
      food_item_id: item.food_item_id ?? null,
      name: String(item.name ?? ''),
      quantity: Number(item.quantity ?? 1),
      unit: String(item.unit ?? ''),
      grams: Number(item.grams ?? 0),
    })),
    steps: (row.recipe_steps ?? []).map((step: CatalogRow) => ({
      id: String(step.id),
      recipe_id: String(step.recipe_id),
      step_number: Number(step.step_number ?? 0),
      instruction_en: String(step.instruction_en ?? ''),
      instruction_ur: step.instruction_ur ?? undefined,
    })),
    nutrition: {
      recipe_id: String(row.id),
      calories_per_serving: Number(nutrition.calories_per_serving ?? 0),
      protein_g: Number(nutrition.protein_g ?? 0),
      carbs_g: Number(nutrition.carbs_g ?? 0),
      fat_g: Number(nutrition.fat_g ?? 0),
      fiber_g: Number(nutrition.fiber_g ?? 0),
      sodium_mg: Number(nutrition.sodium_mg ?? 0),
      is_estimate: nutrition.is_estimate !== false,
    },
    updated_at: String(row.updated_at ?? ''),
  };
}

export async function fetchCatalogRecipes(): Promise<Recipe[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from('recipes')
    .select('*, recipe_ingredients(*), recipe_steps(*), recipe_nutrition_snapshots(*), recipe_tag_links(recipe_tags(code)), recipe_allergen_links(allergens(code))')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => mapCatalogRecipe(row as CatalogRow));
}

export function useCatalogRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRecipes(await fetchCatalogRecipes());
    } catch {
      setError('Recipes could not be loaded from the catalog. Please refresh and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { recipes, loading, error, reload };
}
