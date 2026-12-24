import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Droplets,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UtensilsCrossed,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/LayoutShells';
import { FoodVisual } from '../components/FoodVisual';
import { Badge, Button, Card } from '../components/UI';
import { useI18n } from '../i18n/I18nContext';
import { useAppState } from '../context/AppStateContext';
import { SEED_FAQS } from '../data/seedData';

export function LandingPage() {
  const { t, language } = useI18n();
  const { state } = useAppState();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const featuredRecipes = state.recipes.filter((r) => r.status === 'published').slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F6]">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[#E1E9E3] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6 space-y-6">
                <Badge tone="primary">Evidence-minded · Adult 18+ · English & اردو RTL</Badge>
                <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#192820] sm:text-5xl">
                  {t('hero.title')}
                </h1>
                <p className="text-base leading-relaxed text-[#58665E] max-w-xl">
                  {t('hero.subtitle')}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link to="/onboarding/profile">
                    <Button size="lg">
                      {t('hero.ctaPrimary')}
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </Button>
                  </Link>
                  <Link to="/recipes">
                    <Button size="lg" variant="outline">
                      {t('hero.ctaSecondary')}
                    </Button>
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-[#58665E]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#176B4D]" />
                    Hard allergen exclusions
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#176B4D]" />
                    Optional hide-calorie mode
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Stethoscope className="h-4 w-4 text-[#176B4D]" />
                    Registered dietitian review
                  </span>
                </div>
              </div>

              {/* Clean product preview card */}
              <div className="lg:col-span-6">
                <Card className="overflow-hidden border-[#E1E9E3] bg-[#F6F8F6] p-4 sm:p-5">
                  <div className="rounded-xl border border-[#E1E9E3] bg-white p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-[#58665E]">Today’s Plan · Estimate</p>
                        <h2 className="font-display text-lg font-bold text-[#192820]">
                          Energy & Fiber Focus
                        </h2>
                      </div>
                      <Badge tone="accent">1,920 kcal est.</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-[#EEF3EF] p-3">
                        <p className="text-[11px] text-[#58665E]">Protein</p>
                        <p className="font-display text-base font-bold text-[#192820] tabular-nums">115 g</p>
                      </div>
                      <div className="rounded-xl bg-[#EEF3EF] p-3">
                        <p className="text-[11px] text-[#58665E]">Fiber</p>
                        <p className="font-display text-base font-bold text-[#192820] tabular-nums">30 g</p>
                      </div>
                      <div className="rounded-xl bg-[#EEF3EF] p-3">
                        <p className="text-[11px] text-[#58665E]">Hydration</p>
                        <p className="font-display text-base font-bold text-[#176B4D] tabular-nums">2.2 L</p>
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      {[
                        { slot: 'Breakfast', title: 'Berry & Chia Protein Oat Bowl', time: '13 min', theme: 'oatmeal' as const },
                        { slot: 'Lunch', title: 'Mediterranean Quinoa & Chickpea Bowl', time: '30 min', theme: 'bowl' as const },
                        { slot: 'Dinner', title: 'Spiced Red Lentil Dal & Spinach', time: '35 min', theme: 'dal' as const },
                      ].map((meal) => (
                        <div key={meal.slot} className="flex items-center gap-3 rounded-xl border border-[#E1E9E3] p-2.5">
                          <FoodVisual theme={meal.theme} className="h-12 w-14 rounded-lg shrink-0" alt={meal.title} />
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-medium text-[#176B4D]">{meal.slot} · {meal.time}</p>
                            <p className="text-sm font-semibold text-[#192820] truncate">{meal.title}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#58665E]">
                      Nutrition numbers are educational estimates. Always confirm labels for allergens.
                    </p>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-[#192820] sm:text-3xl">
              Practical nutrition tools without the clutter
            </h2>
            <p className="mt-2 text-sm text-[#58665E]">
              Every workflow puts user review, transparent nutrition sources, and sustainable habits first.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: <Sparkles className="h-5 w-5 text-[#176B4D]" />,
                title: 'Deterministic Targets + AI Drafts',
                desc: 'Standard adult equations calculate base targets first; AI drafts meals strictly filtered for your allergens.',
              },
              {
                icon: <CalendarDays className="h-5 w-5 text-[#176B4D]" />,
                title: '7-Day Meal Planner & Smart Swaps',
                desc: 'Swap meals in one tap with instant allergen conflict checks and synced grocery checklists.',
              },
              {
                icon: <UtensilsCrossed className="h-5 w-5 text-[#176B4D]" />,
                title: 'Global & Cultural Recipes',
                desc: 'South Asian, Mediterranean, Middle Eastern, Nordic, and plant-forward meals with Urdu localization.',
              },
              {
                icon: <Droplets className="h-5 w-5 text-[#176B4D]" />,
                title: 'Calm Hydration & Habit Mode',
                desc: 'Hide calorie or weight numbers anytime to focus on steady water intake, fiber, and mindful meals.',
              },
              {
                icon: <Stethoscope className="h-5 w-5 text-[#176B4D]" />,
                title: 'Optional Nutritionist Review',
                desc: 'Share only the records you approve when requesting feedback from a verified registered dietitian.',
              },
              {
                icon: <ShieldCheck className="h-5 w-5 text-[#176B4D]" />,
                title: 'Privacy-Safe Offline PWA',
                desc: 'Install to your home screen with app-shell caching that never stores private health logs offline.',
              },
            ].map((f) => (
              <Card key={f.title} className="p-5 flex flex-col gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F4ED]">
                  {f.icon}
                </div>
                <h3 className="font-display text-base font-semibold text-[#192820]">{f.title}</h3>
                <p className="text-sm leading-relaxed text-[#58665E]">{f.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Featured Recipes */}
        <section className="border-y border-[#E1E9E3] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#192820]">Featured Recipes</h2>
                <p className="mt-1 text-sm text-[#58665E]">Balanced, approachable dishes with clear ingredient provenance.</p>
              </div>
              <Link to="/recipes">
                <Button variant="outline" size="sm">View all recipes</Button>
              </Link>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {featuredRecipes.map((r) => (
                <Link key={r.id} to={`/recipes/${r.id}`} className="group">
                  <Card className="overflow-hidden h-full transition-colors group-hover:border-[#176B4D]">
                    <FoodVisual theme={r.visual_theme} className="h-44 w-full" alt={r.title} />
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#58665E]">
                        <span>{r.cuisine}</span>
                        <span className="tabular-nums">{r.prep_time_min + r.cook_time_min} min</span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-[#192820] group-hover:text-[#176B4D]">
                        {language === 'ur' && r.title_ur ? r.title_ur : r.title}
                      </h3>
                      <p className="text-xs text-[#58665E] line-clamp-2">
                        {language === 'ur' && r.summary_ur ? r.summary_ur : r.summary}
                      </p>
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {r.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} tone="primary">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[#192820] text-center">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {SEED_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <Card key={item.q} className="overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start font-display text-sm font-semibold text-[#192820] hover:bg-[#F6F8F6] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#58665E] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E1E9E3] px-5 py-4 text-sm leading-relaxed text-[#58665E]">
                      {item.a}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
