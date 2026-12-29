import React, { useState } from 'react';
import { Barcode, Plus, Search } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Alert, Badge, Button, Card, EmptyState } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import { getTodayIso } from '../data/seedData';
import type { FoodItem, MealSlot } from '../types/schema';

export function FoodDatabasePage() {
  const { state, addDiaryEntry } = useAppState();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState('');
  const [barcodeMsg, setBarcodeMsg] = useState('');
  const [slot, setSlot] = useState<MealSlot>('lunch');

  const items = state.foodItems.filter(
    (f) =>
      f.status === 'published' &&
      (!query.trim() ||
        f.name.toLowerCase().includes(query.toLowerCase()) ||
        f.category.toLowerCase().includes(query.toLowerCase()) ||
        f.barcode?.includes(query.trim()))
  );

  const foodVisualTheme = (category: string) => {
    if (category.includes('Protein')) return 'salmon' as const;
    if (category.includes('Legume')) return 'dal' as const;
    if (category.includes('Grain')) return 'rice' as const;
    if (category.includes('Dairy')) return 'yogurt' as const;
    if (category.includes('Vegetable')) return 'salad' as const;
    if (category.includes('Fruit') || category.includes('Nut')) return 'bowl' as const;
    return 'stirfry' as const;
  };

  const handleBarcodeLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBarcodeMsg('');
    if (!barcode.trim()) return;
    try {
      const resp = await fetch('/api/food/barcode-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ barcode: barcode.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setBarcodeMsg(data?.error || 'No match found for this barcode.');
        return;
      }
      setQuery(data.item.name);
      showToast(`Found ${data.item.name}`);
    } catch {
      setBarcodeMsg('Unable to reach barcode lookup right now.');
    }
  };

  const logFood = (item: FoodItem) => {
    const ratio = item.default_serving_g / 100;
    addDiaryEntry({
      date_iso: getTodayIso(),
      slot,
      food_item_id: item.id,
      name: item.name,
      servings: 1,
      grams: item.default_serving_g,
      calories_kcal: Math.round(item.calories_per_100g * ratio),
      protein_g: Math.round(item.protein_g_per_100g * ratio * 10) / 10,
      carbs_g: Math.round(item.carbs_g_per_100g * ratio * 10) / 10,
      fat_g: Math.round(item.fat_g_per_100g * ratio * 10) / 10,
      fiber_g: Math.round(item.fiber_g_per_100g * ratio * 10) / 10,
      source_badge: item.source_badge,
    });
    showToast(`Logged ${item.name} to ${slot}.`);
  };

  return (
    <AppShell
      title="Food Database & Search"
      subtitle="Transparent nutrient provenance per 100g and default serving"
    >
      <div className="space-y-5">
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-7 p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#58665E] absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search foods (e.g., oats, lentils, salmon)..."
                aria-label="Search food database"
                className="w-full rounded-xl border border-[#E1E9E3] ps-10 pe-3.5 py-2 text-sm"
              />
            </div>
            <select
              value={slot}
              aria-label="Target meal slot"
              onChange={(e) => setSlot(e.target.value as MealSlot)}
              className="rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
            >
              <option value="breakfast">Log to Breakfast</option>
              <option value="lunch">Log to Lunch</option>
              <option value="dinner">Log to Dinner</option>
              <option value="snack">Log to Snack</option>
            </select>
          </Card>

          <Card className="lg:col-span-5 p-4">
            <form onSubmit={handleBarcodeLookup} className="flex gap-2">
              <div className="relative flex-1">
                <Barcode className="h-4 w-4 text-[#58665E] absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="Try 004200010101"
                  aria-label="Barcode number"
                  className="w-full rounded-xl border border-[#E1E9E3] ps-9 pe-3 py-2 text-sm font-mono"
                />
              </div>
              <Button type="submit" variant="outline" size="sm">Lookup</Button>
            </form>
          </Card>
        </div>

        {barcodeMsg && <Alert tone="warning">{barcodeMsg}</Alert>}

        {items.length === 0 ? (
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title="No food records matched"
            description="Try a simpler keyword like yogurt, dal, spinach, or quinoa."
            action={<Button variant="outline" onClick={() => setQuery('')}>Clear Search</Button>}
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-[#E1E9E3] bg-[#F6F8F6] text-xs text-[#58665E]">
                  <tr>
                    <th className="px-4 py-3 text-start font-medium">Food & Serving</th>
                    <th className="px-4 py-3 text-start font-medium">Source</th>
                    {!state.preferences.hide_calorie_numbers && (
                      <th className="px-4 py-3 text-end font-medium">kcal / 100g</th>
                    )}
                    <th className="px-4 py-3 text-end font-medium">Protein</th>
                    <th className="px-4 py-3 text-end font-medium">Fiber</th>
                    <th className="px-4 py-3 text-end font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E9E3]">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F6F8F6]/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <FoodVisual theme={foodVisualTheme(item.category)} className="h-12 w-12 rounded-lg shrink-0" alt={item.name} />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#192820]">{item.name}</p>
                            <p className="text-xs text-[#58665E]">
                              {item.category} · {item.default_serving_label}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={item.source_badge === 'Verified' ? 'primary' : item.source_badge === 'Packaged' ? 'info' : 'neutral'}>
                          {item.source_badge}
                        </Badge>
                      </td>
                      {!state.preferences.hide_calorie_numbers && (
                        <td className="px-4 py-3 text-end tabular-nums font-medium">{item.calories_per_100g}</td>
                      )}
                      <td className="px-4 py-3 text-end tabular-nums">{item.protein_g_per_100g}g</td>
                      <td className="px-4 py-3 text-end tabular-nums">{item.fiber_g_per_100g}g</td>
                      <td className="px-4 py-3 text-end">
                        <Button size="sm" variant="secondary" onClick={() => logFood(item)}>
                          <Plus className="h-3.5 w-3.5" /> Log
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
