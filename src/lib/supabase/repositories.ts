import { getSupabaseClient } from './client';
import { SEED_FOOD_ITEMS, SEED_NUTRITIONISTS, SEED_RECIPES } from '../../data/seedData';
import type { FoodItem, NutritionistProfile, Recipe } from '../../types/schema';

export const recipeRepository = {
  async listPublished(): Promise<Recipe[]> {
    const client = getSupabaseClient();
    if (!client) return SEED_RECIPES.filter((r) => r.status === 'published');
    const { data, error } = await client
      .from('recipes')
      .select('*')
      .eq('status', 'published')
      .order('updated_at', { ascending: false });
    if (error || !data) return SEED_RECIPES.filter((r) => r.status === 'published');
    return data as unknown as Recipe[];
  },
};

export const foodRepository = {
  async search(query: string): Promise<FoodItem[]> {
    const q = query.trim().toLowerCase();
    const client = getSupabaseClient();
    if (!client) {
      return SEED_FOOD_ITEMS.filter(
        (item) =>
          item.status === 'published' &&
          (!q ||
            item.name.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.barcode?.includes(q))
      );
    }
    const { data, error } = await client
      .from('food_items')
      .select('*')
      .eq('status', 'published')
      .ilike('name', `%${q}%`)
      .limit(40);
    if (error || !data) return [];
    return data as unknown as FoodItem[];
  },
};

export const nutritionistRepository = {
  async listVerified(): Promise<NutritionistProfile[]> {
    const client = getSupabaseClient();
    if (!client) return SEED_NUTRITIONISTS;
    const { data, error } = await client
      .from('nutritionist_profiles')
      .select('*')
      .eq('verification_status', 'verified');
    if (error || !data) return SEED_NUTRITIONISTS;
    return data as unknown as NutritionistProfile[];
  },
};
