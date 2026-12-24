import React, { useState } from 'react';
import { Check, Shield } from 'lucide-react';
import { AdminShell } from '../components/LayoutShells';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';

const TABS = ['AI Operations', 'Usage & Cost', 'Quality & Safety Signals', 'Platform Analytics'] as const;

export function AdminAiAnalyticsPage() {
  const { state, saveAdminAiLimits, verifySafetyEvent } = useAppState();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('AI Operations');
  const [freeLimit, setFreeLimit] = useState(state.freeAiDailyLimit);
  const [premLimit, setPremLimit] = useState(state.premiumAiDailyLimit);
  const [scannerEnabled, setScannerEnabled] = useState(state.aiScannerEnabled);

  const openCount = state.safetyEvents.filter((s) => s.status === 'open').length;

  return (
    <AdminShell title="AI & Platform Analytics" badgeText="Sample Demo Telemetry · 30d">
      <div className="space-y-5">
        {/* Warning banner matching Screen 28 mockup */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#EED9B4] bg-[#FDF6E8] px-4 py-3 text-sm text-[#7D4F09]">
          <Shield className="h-4 w-4 shrink-0 text-[#C88924]" />
          <p className="text-[13px]">
            Changing AI provider or model configuration affects live availability across all users and is recorded in the admin audit log.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium cursor-pointer ${
                activeTab === t ? 'bg-[#E7F4ED] text-[#104B38]' : 'text-[#58665E] hover:bg-[#EEF3EF]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* 4 KPI cards matching Screen 28 */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">AI Requests (30d Demo)</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">28,420</p>
            <p className="text-xs text-[#176B4D] font-medium mt-1">99.4% success rate</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Median Latency (p50 / p95)</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">1.2s / 2.8s</p>
            <p className="text-xs text-[#58665E] mt-1">Primary provider active</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Alert Threshold Status</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#8E5B0C] tabular-nums">78% Cap</p>
            <p className="text-xs text-[#58665E] mt-1">Monthly budget guardrail</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Safety Review Queue</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">{openCount} Open</p>
            <p className="text-xs text-[#58665E] mt-1">Masked context only</p>
          </Card>
        </div>

        {/* Main 2-column grid matching Screen 28 */}
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-8 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#192820]">AI Quality & Safety Review Queue</h2>
              <span className="text-xs text-[#58665E]">Role-limited · Masked context</span>
            </div>

            <div className="divide-y divide-[#E1E9E3]">
              {state.safetyEvents.map((ev) => (
                <div key={ev.id} className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-4 py-4 first:pt-1 last:pb-0">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge tone={ev.category === 'Allergen Conflict' ? 'warning' : 'error'}>
                        {ev.category}
                      </Badge>
                      <span className="text-[#58665E]">{ev.case_code} · {ev.created_at}</span>
                    </div>
                    <p className="text-sm text-[#192820]">{ev.summary}</p>
                  </div>
                  {ev.status === 'verified' ? (
                    <Badge tone="primary">Verified</Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        verifySafetyEvent(ev.id);
                        showToast(`${ev.case_code} marked verified.`);
                      }}
                    >
                      Mark Verified
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-4 p-6 space-y-4 h-fit">
            <h2 className="font-display text-lg font-bold text-[#192820]">Model & Usage Controls</h2>
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#EEF3EF] p-3.5">
              <div>
                <p className="text-xs font-semibold text-[#192820]">Provider Secret Status</p>
                <p className="text-[11px] text-[#58665E]">Managed server-side · Never exposed</p>
              </div>
              <Badge tone="primary">Configured</Badge>
            </div>

            <div>
              <label htmlFor="ai-free" className="block text-xs font-medium text-[#192820] mb-1">Free Plan Daily AI Limit</label>
              <input
                id="ai-free"
                type="number"
                value={freeLimit}
                onChange={(e) => setFreeLimit(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="ai-prem" className="block text-xs font-medium text-[#192820] mb-1">Premium Plan Daily AI Limit</label>
              <input
                id="ai-prem"
                type="number"
                value={premLimit}
                onChange={(e) => setPremLimit(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <button
              type="button"
              onClick={() => setScannerEnabled((s) => !s)}
              className="flex w-full items-center justify-between rounded-xl border border-[#E1E9E3] p-3 text-start cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-[#192820]">AI Food Scanner Feature</p>
                <p className="text-[11px] text-[#58665E]">Disable immediately if latency spikes</p>
              </div>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full ${scannerEnabled ? 'bg-[#176B4D] text-white' : 'border border-[#C5D2C9] bg-white'}`}>
                {scannerEnabled && <Check className="h-3 w-3" />}
              </span>
            </button>

            <Button
              className="w-full"
              onClick={() => {
                saveAdminAiLimits(freeLimit, premLimit, scannerEnabled);
                showToast('AI usage controls saved and audit-logged.');
              }}
            >
              Save Controls
            </Button>
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
