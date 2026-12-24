import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { NutritionistShell } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import type { PlanReview } from '../types/schema';

export function NutritionistWorkspacePage() {
  const { state, updatePlanReview } = useAppState();
  const { showToast } = useToast();
  const [selectedReviewId, setSelectedReviewId] = useState(state.planReviews[0]?.id ?? '');
  const [notes, setNotes] = useState(state.planReviews[0]?.comments ?? '');

  const selected = state.planReviews.find((r) => r.id === selectedReviewId) ?? state.planReviews[0];

  const handleSave = (status: PlanReview['status']) => {
    if (!selected) return;
    updatePlanReview(selected.id, status, notes);
    showToast(`Plan review updated to ${status.replace('_', ' ')}.`);
  };

  return (
    <NutritionistShell title="Nutritionist Workspace">
      <div className="space-y-6">
        <Alert tone="info">
          Privacy guard: You can only view client records explicitly shared via consultation consent. Sample demo records shown below.
        </Alert>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Consented Requests</p>
            <p className="font-display text-2xl font-bold text-[#192820] tabular-nums mt-1">
              {state.consultationRequests.length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Plans Awaiting Review</p>
            <p className="font-display text-2xl font-bold text-[#176B4D] tabular-nums mt-1">
              {state.planReviews.filter((r) => r.status === 'awaiting_review').length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Approved Reviews</p>
            <p className="font-display text-2xl font-bold text-[#192820] tabular-nums mt-1">
              {state.planReviews.filter((r) => r.status === 'approved').length}
            </p>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 p-5 space-y-3 h-fit">
            <h2 className="font-display text-base font-bold text-[#192820]">Client Plan Queue</h2>
            {state.planReviews.map((pr) => (
              <button
                key={pr.id}
                type="button"
                onClick={() => {
                  setSelectedReviewId(pr.id);
                  setNotes(pr.comments);
                }}
                className={`w-full rounded-xl border p-3.5 text-start cursor-pointer ${
                  pr.id === selected?.id ? 'border-[#176B4D] bg-[#E7F4ED]' : 'border-[#E1E9E3] bg-white hover:bg-[#F6F8F6]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[#192820]">{pr.client_name}</span>
                  <Badge tone={pr.status === 'approved' ? 'primary' : pr.status === 'changes_suggested' ? 'warning' : 'info'}>
                    {pr.status.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-xs text-[#58665E] mt-1 line-clamp-2">{pr.comments}</p>
              </button>
            ))}

            <div className="pt-3 border-t border-[#E1E9E3]">
              <h3 className="font-display text-sm font-bold text-[#192820] mb-2">Recent Consented Requests</h3>
              {state.consultationRequests.map((req) => (
                <div key={req.id} className="rounded-xl bg-[#F6F8F6] p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#192820]">{req.user_name}</span>
                    <Badge tone="neutral">{req.status.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-[#58665E]">{req.goal_summary}</p>
                  <p className="text-[11px] text-[#176B4D]">
                    Shared: {req.share_diet_plan ? 'Plan ' : ''}{req.share_allergens ? '· Allergens ' : ''}{req.share_diary_summary ? '· Diary' : ''}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-7 p-6 space-y-4">
            {selected ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#192820] flex items-center gap-2">
                      <ClipboardCheck className="h-5 w-5 text-[#176B4D]" /> Review: {selected.client_name}
                    </h2>
                    <p className="text-xs text-[#58665E]">Plan ID: {selected.diet_plan_id}</p>
                  </div>
                  <Badge tone={selected.status === 'approved' ? 'primary' : 'warning'}>
                    {selected.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <label htmlFor="rd-notes" className="block text-xs font-medium text-[#192820] mb-1.5">
                    Clinical Review Feedback (non-diagnostic meal guidance)
                  </label>
                  <textarea
                    id="rd-notes"
                    rows={5}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E3] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => handleSave('approved')}>
                    <CheckCircle2 className="h-4 w-4" /> Approve Plan
                  </Button>
                  <Button variant="outline" onClick={() => handleSave('changes_suggested')}>
                    Suggest Changes
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#58665E]">No reviews queued.</p>
            )}
          </Card>
        </div>
      </div>
    </NutritionistShell>
  );
}
