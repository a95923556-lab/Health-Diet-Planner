import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { SEED_SUBSCRIPTION_PLANS } from '../data/seedData';
import { useAppState } from '../context/AppStateContext';

export function MembershipPage() {
  const { state } = useAppState();
  const [annual, setAnnual] = useState(true);
  const [checkoutMsg, setCheckoutMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCheckout = async (planId: string) => {
    setCheckoutMsg('');
    setLoading(true);
    try {
      const resp = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, interval: annual ? 'annual' : 'monthly' }),
      });
      const data = await resp.json();
      setCheckoutMsg(
        data?.error || 'Live Stripe billing is not connected in this preview. No payment was processed.'
      );
    } catch {
      setCheckoutMsg('Billing service is unavailable in this preview. No payment was processed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Premium Membership & Billing"
      subtitle="Server-verified entitlements · Billing stays cleanly disabled when Stripe is unconfigured"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#58665E]">Current plan:</span>
            <Badge tone="primary" className="capitalize">{state.tier}</Badge>
          </div>
          <div className="inline-flex rounded-xl border border-[#E1E9E3] bg-white p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`rounded-lg px-3 py-1.5 cursor-pointer ${!annual ? 'bg-[#E7F4ED] text-[#104B38]' : 'text-[#58665E]'}`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`rounded-lg px-3 py-1.5 cursor-pointer ${annual ? 'bg-[#E7F4ED] text-[#104B38]' : 'text-[#58665E]'}`}
            >
              Annual (Save 33%)
            </button>
          </div>
        </div>

        {checkoutMsg && <Alert tone="warning" title="Checkout Status">{checkoutMsg}</Alert>}

        <div className="grid gap-5 md:grid-cols-2">
          {SEED_SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = state.tier === plan.id;
            const price = annual ? Math.round(plan.annual_price_usd / 12) : plan.monthly_price_usd;
            return (
              <Card key={plan.id} className={`p-6 flex flex-col gap-5 ${plan.id === 'premium' ? 'border-[#176B4D]' : ''}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#192820]">{plan.name}</h2>
                    <p className="text-xs text-[#58665E] mt-0.5 tabular-nums">
                      Up to {plan.ai_daily_limit} AI requests / day
                    </p>
                  </div>
                  {plan.id === 'premium' && <Badge tone="accent">Recommended</Badge>}
                </div>
                <p className="font-display text-3xl font-bold text-[#192820] tabular-nums">
                  ${price}<span className="text-sm font-normal text-[#58665E]"> / month</span>
                </p>
                <ul className="space-y-2.5 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-sm text-[#192820]">
                      <Check className="h-4 w-4 text-[#176B4D] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <Button variant="outline" disabled>Current Plan</Button>
                ) : (
                  <Button disabled={loading} onClick={() => handleCheckout(plan.id)}>
                    {loading ? 'Checking billing...' : 'Proceed to Secure Checkout'}
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
        <p className="text-xs text-[#58665E] text-center">
          Note: Client actions never grant Premium status. In production, entitlements are granted solely by verified Stripe webhook events.
        </p>
      </div>
    </AppShell>
  );
}
