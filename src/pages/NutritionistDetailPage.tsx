import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';

export function NutritionistDetailPage() {
  const { nutritionistId } = useParams();
  const { state, submitConsultationRequest } = useAppState();
  const { showToast } = useToast();

  const profile = state.nutritionists.find((n) => n.id === nutritionistId);
  const [goalSummary, setGoalSummary] = useState('');
  const [preferredWindow, setPreferredWindow] = useState('Weekday mornings (9–11 AM)');
  const [sharePlan, setSharePlan] = useState(true);
  const [shareAllergens, setShareAllergens] = useState(true);
  const [shareDiary, setShareDiary] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F6F8F6]">
        <PublicHeader />
        <main className="flex-1 flex items-center justify-center p-6">
          <Card className="p-8 text-center">
            <h1 className="font-display text-xl font-bold">Nutritionist not found</h1>
            <Link to="/nutritionists" className="mt-4 inline-block"><Button>Back to Directory</Button></Link>
          </Card>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goalSummary.trim().length < 10) {
      setError('Please describe your goals in at least 10 characters.');
      return;
    }
    setError('');
    submitConsultationRequest({
      nutritionist_id: profile.id,
      nutritionist_name: profile.full_name,
      goal_summary: goalSummary.trim(),
      preferred_window: preferredWindow,
      share_diet_plan: sharePlan,
      share_allergens: shareAllergens,
      share_diary_summary: shareDiary,
    });
    setSubmitted(true);
    setGoalSummary('');
    showToast('Consultation request sent with your selected sharing consent.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F6]">
      <PublicHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <Link to="/nutritionists" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#58665E] hover:text-[#192820]">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back to Directory
        </Link>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6 p-6 space-y-4 h-fit">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#176B4D] text-lg font-bold text-white">
                {profile.initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-xl font-bold text-[#192820]">{profile.full_name}</h1>
                  <CheckCircle2 className="h-4 w-4 text-[#176B4D]" />
                </div>
                <p className="text-xs text-[#58665E]">{profile.credentials}</p>
                <p className="text-xs text-[#58665E] mt-1">{profile.experience_years} years experience · {profile.region}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#58665E]">{profile.bio}</p>
            <div className="flex flex-wrap gap-1.5">
              {profile.specialties.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
            </div>
            <div className="rounded-xl bg-[#EEF3EF] p-4 text-xs space-y-1">
              <p className="font-semibold text-[#192820]">Format: {profile.consultation_mode}</p>
              <p className="text-[#58665E]">Languages: {profile.languages.join(', ')}</p>
              <p className="text-[#58665E]">Next available: {profile.next_available_slot}</p>
            </div>
          </Card>

          <Card className="lg:col-span-6 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#192820]">Request a Plan Review</h2>
            {submitted && (
              <Alert tone="success" title="Request Submitted">
                Your request is now visible in the Nutritionist Workspace (demo). You can revoke sharing anytime in Settings.
              </Alert>
            )}
            {error && <Alert tone="error">{error}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="nr-goal" className="block text-xs font-medium text-[#192820] mb-1">
                  What would you like help reviewing?
                </label>
                <textarea
                  id="nr-goal"
                  rows={3}
                  value={goalSummary}
                  onChange={(e) => setGoalSummary(e.target.value)}
                  placeholder="Example: Reviewing my South Asian meal swaps for fiber and lower sodium."
                  className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="nr-win" className="block text-xs font-medium text-[#192820] mb-1">Preferred Time Window</label>
                <select
                  id="nr-win"
                  value={preferredWindow}
                  onChange={(e) => setPreferredWindow(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3.5 py-2.5 text-sm"
                >
                  <option>Weekday mornings (9–11 AM)</option>
                  <option>Weekday afternoons (1–4 PM)</option>
                  <option>Asynchronous written feedback only</option>
                </select>
              </div>

              <div className="rounded-xl border border-[#E1E9E3] p-4 space-y-2.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#192820]">
                  <ShieldCheck className="h-4 w-4 text-[#176B4D]" /> Granular Data-Sharing Consent
                </p>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={sharePlan} onChange={(e) => setSharePlan(e.target.checked)} className="h-4 w-4 accent-[#176B4D]" />
                  Share active 7-day diet plan draft
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={shareAllergens} onChange={(e) => setShareAllergens(e.target.checked)} className="h-4 w-4 accent-[#176B4D]" />
                  Share allergen & dietary restriction list
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={shareDiary} onChange={(e) => setShareDiary(e.target.checked)} className="h-4 w-4 accent-[#176B4D]" />
                  Share 7-day food diary summary (optional)
                </label>
              </div>

              <Button type="submit" className="w-full" size="lg">Send Consultation Request</Button>
            </form>
          </Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
