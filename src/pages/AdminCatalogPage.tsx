import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Search } from 'lucide-react';
import { AdminShell } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';

const TABS = ['Recipes', 'Food Database', 'Categories', 'Cuisine Tags', 'Editorial Content'] as const;

export function AdminCatalogPage() {
  const { state, updateRecipe, addAuditLog } = useAppState();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Recipes');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(state.recipes[0]?.id ?? 'rec-641');

  const selectedRecipe = state.recipes.find((r) => r.id === selectedId) ?? state.recipes[0];
  const [editTitle, setEditTitle] = useState(selectedRecipe?.title ?? '');
  const [editCuisine, setEditCuisine] = useState(`${selectedRecipe?.cuisine ?? 'Mediterranean'} · ${selectedRecipe?.servings ?? 2} servings`);
  const [editTime, setEditTime] = useState(`${selectedRecipe?.prep_time_min ?? 15} min prep · ${selectedRecipe?.cook_time_min ?? 15} min cook`);

  const selectRecipe = (id: string) => {
    setSelectedId(id);
    const r = state.recipes.find((x) => x.id === id);
    if (r) {
      setEditTitle(r.title);
      setEditCuisine(`${r.cuisine} · ${r.servings} servings`);
      setEditTime(`${r.prep_time_min} min prep · ${r.cook_time_min} min cook`);
    }
  };

  const handlePublish = (status: 'draft' | 'published') => {
    if (!selectedRecipe) return;
    updateRecipe({ ...selectedRecipe, title: editTitle || selectedRecipe.title, status, updated_at: new Date().toISOString().slice(0, 10) });
    addAuditLog('Catalog Update', selectedRecipe.id, `Set status to ${status}`);
    showToast(`Recipe saved as ${status}.`);
  };

  return (
    <AdminShell
      title="Content & Food Catalog"
      badgeText="Sample Demo Data"
      headerSlot={
        <div className="relative w-full min-w-[260px] sm:min-w-[340px] max-w-md">
          <Search className="h-4 w-4 text-[#58665E] absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipes, canonical foods, or tags..."
            aria-label="Search catalog"
            className="w-full rounded-xl border border-[#E1E9E3] bg-[#F6F8F6] ps-9 pe-3 py-2 text-sm"
          />
        </div>
      }
    >
      <div className="space-y-5">
        {/* Heading matching Screen 27 mockup */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#192820]">Content & Food Catalog</h1>
            <p className="text-sm text-[#58665E] mt-1">
              Author, validate, preview, and publish recipes, food records, and editorial wellness guides.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin/recipes"><Button variant="outline" size="sm">Manage Recipes</Button></Link>
            <Button variant="outline" size="sm" onClick={() => showToast('Preview mode active.', 'info')}>
              Preview Mode
            </Button>
            <Button size="sm" onClick={() => handlePublish('published')}>
              Publish Changes
            </Button>
          </div>
        </div>

        {/* Tab strip */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                activeTab === tab
                  ? 'bg-[#E7F4ED] text-[#104B38]'
                  : 'text-[#58665E] hover:bg-[#EEF3EF]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Validation warning banner matching Screen 27 */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EED9B4] bg-[#FDF6E8] px-4 py-3 text-sm text-[#7D4F09]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#C88924]" />
            <p className="text-[13px]">
              <strong>2 validation warnings:</strong> Missing potassium value on Food #4092, and review allergen tag on Recipe #641 before publishing updates.
            </p>
          </div>
          <Badge tone="warning">{selectedRecipe?.status === 'draft' ? 'Draft State' : 'Review Recommended'}</Badge>
        </div>

        {activeTab === 'Food Database' ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-[#E1E9E3] bg-[#F6F8F6] text-xs text-[#58665E]">
                  <tr>
                    <th className="px-4 py-3 text-start">Food Record</th>
                    <th className="px-4 py-3 text-start">Provenance</th>
                    <th className="px-4 py-3 text-end">Potassium</th>
                    <th className="px-4 py-3 text-end">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E9E3]">
                  {state.foodItems.map((f) => (
                    <tr key={f.id}>
                      <td className="px-4 py-3 font-medium text-[#192820]">{f.name}</td>
                      <td className="px-4 py-3"><Badge tone="primary">{f.source_badge}</Badge></td>
                      <td className="px-4 py-3 text-end tabular-nums text-xs">
                        {f.potassium_mg_per_100g == null ? <Badge tone="warning">Missing</Badge> : `${f.potassium_mg_per_100g} mg`}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <Badge tone={f.status === 'published' ? 'primary' : 'warning'}>{f.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          /* Split Catalog List + Editor Panel matching Screen 27 mockup */
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-5 overflow-hidden h-fit">
              <div className="flex items-center justify-between border-b border-[#E1E9E3] px-5 py-3.5">
                <h2 className="font-display text-base font-bold text-[#192820]">Catalog Items</h2>
                <span className="text-[11px] text-[#58665E] tabular-nums">640 recipes · 8,250 foods</span>
              </div>
              <div className="divide-y divide-[#E1E9E3]">
                {state.recipes
                  .filter((r) => !query.trim() || r.title.toLowerCase().includes(query.toLowerCase()))
                  .slice(0, 5)
                  .map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => selectRecipe(r.id)}
                      className={`w-full px-5 py-4 text-start transition-colors cursor-pointer ${
                        selectedRecipe?.id === r.id ? 'bg-[#E7F4ED]/60' : 'hover:bg-[#F6F8F6]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm text-[#192820]">{r.title}</p>
                        <Badge tone={r.status === 'published' ? 'primary' : r.status === 'draft' ? 'warning' : 'neutral'}>
                          {r.status}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-[#58665E] mt-1">
                        Recipe · Updated {r.updated_at} {r.verified_by ? '· Nutritionist Verified' : ''}
                      </p>
                    </button>
                  ))}
              </div>
            </Card>

            <Card className="lg:col-span-7 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#192820]">
                  Recipe Editor — {selectedRecipe?.id?.toUpperCase()}
                </h2>
                <span className="text-xs text-[#58665E]">
                  Publication Status: <strong className="capitalize">{selectedRecipe?.status}</strong>
                </span>
              </div>

              <div>
                <label htmlFor="cat-title" className="block text-xs font-medium text-[#192820] mb-1">Recipe Title</label>
                <input
                  id="cat-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cat-cuisine" className="block text-xs font-medium text-[#192820] mb-1">Cuisine & Servings</label>
                  <input
                    id="cat-cuisine"
                    type="text"
                    value={editCuisine}
                    onChange={(e) => setEditCuisine(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cat-time" className="block text-xs font-medium text-[#192820] mb-1">Prep / Cook Time</label>
                  <input
                    id="cat-time"
                    type="text"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 rounded-xl bg-[#F6F8F6] border border-[#E1E9E3] p-4">
                <FoodVisual theme={selectedRecipe?.visual_theme ?? 'bowl'} className="h-16 w-20 rounded-xl shrink-0" alt={editTitle} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#192820]">Managed Media Asset</p>
                  <p className="text-xs text-[#58665E]">
                    Uploaded media is stored securely via managed object storage (Cloudflare R2; no credentials exposed).
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => showToast('R2 upload binding active in Cloudflare deployment.', 'info')}>
                  Replace Image
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#192820] mb-1">Ingredients with Quantities</label>
                  <textarea
                    rows={5}
                    readOnly
                    value={selectedRecipe?.ingredients.map((i) => `${i.quantity} ${i.unit} ${i.name}`).join('\n') || 'Add ingredients...'}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-xs text-[#192820]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#192820] mb-1">Preparation Steps</label>
                  <textarea
                    rows={5}
                    readOnly
                    value={selectedRecipe?.steps.map((s) => `${s.step_number}. ${s.instruction_en}`).join('\n') || 'Add steps...'}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-xs text-[#192820]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge tone="primary">High Fiber</Badge>
                <Badge tone="error">Allergen Check: Review Dairy Tag</Badge>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Button variant="outline" size="sm" onClick={() => handlePublish('draft')}>Save Draft</Button>
                <Button size="sm" onClick={() => handlePublish('published')}>Publish</Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
