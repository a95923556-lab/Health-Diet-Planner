import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Globe, Search } from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/LayoutShells';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';

export function NutritionistsPage() {
  const { state } = useAppState();
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState('All');

  const filtered = state.nutritionists.filter((n) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      n.full_name.toLowerCase().includes(q) ||
      n.specialties.some((s) => s.toLowerCase().includes(q));
    const matchL = langFilter === 'All' || n.languages.includes(langFilter);
    return matchQ && matchL;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F6]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#192820] sm:text-3xl">Nutritionist Directory</h1>
            <p className="mt-1 text-sm text-[#58665E]">
              Optional human review by verified registered dietitians. Share only the records you approve.
            </p>
          </div>
          <Link to="/nutritionist">
            <Button variant="outline" size="sm">Preview RD Workspace</Button>
          </Link>
        </div>

        <Card className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#58665E] absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or specialty..."
              aria-label="Search nutritionists"
              className="w-full rounded-xl border border-[#E1E9E3] ps-10 pe-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['All', 'English', 'Urdu', 'Spanish'].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLangFilter(l)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium border cursor-pointer ${
                  langFilter === l ? 'bg-[#E7F4ED] border-[#176B4D] text-[#104B38]' : 'border-[#E1E9E3] bg-white text-[#58665E]'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </Card>

        <div className="grid gap-5 md:grid-cols-3">
          {filtered.map((n) => (
            <Card key={n.id} className="p-5 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#176B4D] text-sm font-bold text-white">
                  {n.initials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-display text-base font-bold text-[#192820] truncate">{n.full_name}</h2>
                    <CheckCircle2 className="h-4 w-4 text-[#176B4D] shrink-0" />
                  </div>
                  <p className="text-xs text-[#58665E]">{n.credentials}</p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#58665E] flex-1">{n.bio}</p>
              <div className="flex flex-wrap gap-1.5">
                {n.specialties.map((s) => (
                  <Badge key={s} tone="primary">{s}</Badge>
                ))}
              </div>
              <div className="space-y-1.5 border-t border-[#E1E9E3] pt-3 text-xs text-[#58665E]">
                <p className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5" /> {n.languages.join(', ')} · {n.region}
                </p>
                <p className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Next slot: {n.next_available_slot}
                </p>
              </div>
              <Link to={`/nutritionists/${n.id}`}>
                <Button className="w-full" size="sm">View Profile & Request Review</Button>
              </Link>
            </Card>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
