import React, { useState } from 'react';
import { Check, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import type { GroceryListItem } from '../types/schema';

const CATEGORIES: GroceryListItem['category'][] = [
  'Produce',
  'Proteins',
  'Grains & Legumes',
  'Dairy & Alternatives',
  'Pantry & Spices',
];

export function GroceryListPage() {
  const {
    state,
    toggleGroceryItem,
    addGroceryItem,
    removeGroceryItem,
    syncGroceryFromPlan,
    cyclePantryStatus,
    addPantryItem,
  } = useAppState();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'grocery' | 'pantry'>('grocery');
  const [name, setName] = useState('');
  const [qty, setQty] = useState('1 pack');
  const [cat, setCat] = useState<GroceryListItem['category']>('Produce');

  const checkedCount = state.groceryItems.filter((g) => g.is_checked).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (tab === 'grocery') {
      addGroceryItem(name.trim(), cat, qty.trim() || '1');
    } else {
      addPantryItem(name.trim(), cat, qty.trim() || 'Stocked');
    }
    setName('');
  };

  return (
    <AppShell
      title="Grocery List & Pantry"
      subtitle={`${checkedCount} of ${state.groceryItems.length} grocery items checked off`}
      actions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            syncGroceryFromPlan();
            showToast('Synced missing meal-plan ingredients.');
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" /> Sync from Plan
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('grocery')}
            className={`rounded-xl px-4 py-2 text-sm font-medium cursor-pointer ${
              tab === 'grocery' ? 'bg-[#E7F4ED] text-[#104B38]' : 'bg-white border border-[#E1E9E3] text-[#58665E]'
            }`}
          >
            Grocery Checklist ({state.groceryItems.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('pantry')}
            className={`rounded-xl px-4 py-2 text-sm font-medium cursor-pointer ${
              tab === 'pantry' ? 'bg-[#E7F4ED] text-[#104B38]' : 'bg-white border border-[#E1E9E3] text-[#58665E]'
            }`}
          >
            Pantry Staples ({state.pantryItems.length})
          </button>
        </div>

        <Card className="p-4">
          <form onSubmit={handleAdd} className="grid gap-2.5 sm:grid-cols-12">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tab === 'grocery' ? 'Add grocery item...' : 'Add pantry staple...'}
              aria-label="Item name"
              className="sm:col-span-5 rounded-xl border border-[#E1E9E3] px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Quantity"
              aria-label="Quantity"
              className="sm:col-span-2 rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm"
            />
            <select
              value={cat}
              aria-label="Category"
              onChange={(e) => setCat(e.target.value as GroceryListItem['category'])}
              className="sm:col-span-3 rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <Button type="submit" className="sm:col-span-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </form>
        </Card>

        {tab === 'grocery' ? (
          <div className="grid gap-4 md:grid-cols-2">
            {CATEGORIES.map((category) => {
              const group = state.groceryItems.filter((g) => g.category === category);
              if (group.length === 0) return null;
              const categoryTheme = category === 'Produce' ? 'salad' : category === 'Proteins' ? 'salmon' : category === 'Grains & Legumes' ? 'dal' : category === 'Dairy & Alternatives' ? 'yogurt' : 'rice';
              return (
                <Card key={category} className="p-4 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <FoodVisual theme={categoryTheme} className="h-14 w-14 rounded-lg shrink-0" alt={category} />
                    <h2 className="font-display text-sm font-bold text-[#192820]">{category}</h2>
                  </div>
                  <ul className="space-y-2">
                    {group.map((item) => (
                      <li key={item.id} className="flex items-center gap-3 rounded-xl border border-[#E1E9E3] p-2.5">
                        <button
                          type="button"
                          onClick={() => toggleGroceryItem(item.id)}
                          aria-label={`Toggle ${item.name}`}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border cursor-pointer ${
                            item.is_checked ? 'bg-[#176B4D] border-[#176B4D] text-white' : 'border-[#C5D2C9]'
                          }`}
                        >
                          {item.is_checked && <Check className="h-3 w-3" />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-medium ${item.is_checked ? 'line-through text-[#58665E]' : 'text-[#192820]'}`}>
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#58665E]">
                            {item.quantity_label}{item.source_meal ? ` · ${item.source_meal}` : ''}
                          </p>
                        </div>
                        {item.in_pantry && <Badge tone="primary">In Pantry</Badge>}
                        <button
                          type="button"
                          onClick={() => removeGroceryItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#58665E] hover:text-[#B83E3E] cursor-pointer p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.pantryItems.map((p) => (
              <Card key={p.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#192820]">{p.name}</p>
                  <p className="text-xs text-[#58665E]">{p.category} · {p.quantity_label}</p>
                </div>
                <button
                  type="button"
                  onClick={() => cyclePantryStatus(p.id)}
                  className="cursor-pointer"
                  aria-label={`Change status for ${p.name}`}
                >
                  <Badge tone={p.status === 'stocked' ? 'primary' : p.status === 'low' ? 'warning' : 'error'}>
                    {p.status}
                  </Badge>
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
