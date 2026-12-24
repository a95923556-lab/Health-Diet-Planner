import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { AdminShell } from '../components/LayoutShells';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';

export function AdminSettingsPage() {
  const { state, toggleFeatureFlag, addAuditLog } = useAppState();
  const { showToast } = useToast();

  const [defaultLang, setDefaultLang] = useState('en-US');
  const [defaultUnits, setDefaultUnits] = useState('metric');
  const [weekStart, setWeekStart] = useState('Monday');
  const [regions, setRegions] = useState('US, UK, EU, CA, AE');
  const [actionFilter, setActionFilter] = useState('All');

  const actions = ['All', ...Array.from(new Set(state.auditLogs.map((l) => l.action)))];
  const visibleLogs = state.auditLogs.filter((l) => actionFilter === 'All' || l.action === actionFilter);

  return (
    <AdminShell title="Admin Settings & Audit Log" badgeText="Sample Demo Data · High-Impact Controls">
      <div className="space-y-6">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* General defaults matching Screen 30 desktop mockup */}
          <Card className="lg:col-span-7 p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#192820]">General Platform & Locale Defaults</h2>
              <p className="text-xs text-[#58665E]">User preferences override these defaults.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="as-lang" className="block text-xs font-medium text-[#192820] mb-1">Default Language</label>
                <select id="as-lang" value={defaultLang} onChange={(e) => setDefaultLang(e.target.value)} className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm">
                  <option value="en-US">English (en-US)</option>
                  <option value="ur-PK">Urdu (ur-PK · RTL)</option>
                </select>
              </div>
              <div>
                <label htmlFor="as-unit" className="block text-xs font-medium text-[#192820] mb-1">Default Units</label>
                <select id="as-unit" value={defaultUnits} onChange={(e) => setDefaultUnits(e.target.value)} className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm">
                  <option value="metric">Metric (g, ml, kg)</option>
                  <option value="imperial">Imperial (oz, fl oz, lb)</option>
                </select>
              </div>
              <div>
                <label htmlFor="as-week" className="block text-xs font-medium text-[#192820] mb-1">Week Start Day</label>
                <select id="as-week" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm">
                  <option>Monday</option>
                  <option>Sunday</option>
                  <option>Saturday</option>
                </select>
              </div>
              <div>
                <label htmlFor="as-reg" className="block text-xs font-medium text-[#192820] mb-1">Supported Regions</label>
                <input id="as-reg" type="text" value={regions} onChange={(e) => setRegions(e.target.value)} className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#192820]">Feature Availability Flags</p>
              {state.featureFlags.slice(0, 3).map((flag) => (
                <button
                  key={flag.key}
                  type="button"
                  onClick={() => toggleFeatureFlag(flag.key)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#E1E9E3] bg-[#F6F8F6] p-3.5 text-start cursor-pointer hover:bg-[#EEF3EF]"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#192820]">{flag.label}</p>
                    <p className="text-[11px] text-[#58665E]">Scope: {flag.scope}</p>
                  </div>
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full ${flag.enabled ? 'bg-[#176B4D] text-white' : 'border border-[#C5D2C9] bg-white'}`}>
                    {flag.enabled && <Check className="h-3 w-3" />}
                  </span>
                </button>
              ))}
            </div>

            <Button
              className="w-full"
              onClick={() => {
                addAuditLog('Platform Defaults', `${defaultLang} / ${defaultUnits}`, 'Updated in Admin Settings');
                showToast('Platform defaults saved and audit-logged.');
              }}
            >
              Save Settings
            </Button>
          </Card>

          {/* Right column matching Screen 30 */}
          <div className="lg:col-span-5 space-y-5">
            <Card className="p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#192820]">Security & Connected Services</h2>
                <p className="text-xs text-[#58665E]">Status indicators only. Raw API keys and credentials are never displayed.</p>
              </div>
              <div className="divide-y divide-[#E1E9E3] text-sm">
                <div className="flex items-center justify-between py-3">
                  <span className="font-medium text-[#192820]">Billing Integration (Stripe)</span>
                  <Badge tone="warning">Not Configured</Badge>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="font-medium text-[#192820]">Managed Media Storage (R2)</span>
                  <Badge tone="warning">Pending Deploy</Badge>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="font-medium text-[#192820]">AI Server Proxy (Gemini)</span>
                  <Badge tone="primary">Configured</Badge>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="font-medium text-[#192820]">Transactional Email Webhook</span>
                  <Badge tone="warning">Not Configured</Badge>
                </div>
              </div>
            </Card>

            <Card className="p-6 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[#192820] whitespace-nowrap">Membership Configuration</h2>
                <span className="text-[11px] text-[#58665E]">Pricing synced from billing provider</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E1E9E3] bg-[#F6F8F6] p-3.5">
                  <p className="text-xs font-bold text-[#192820]">Free Tier</p>
                  <p className="text-[11px] text-[#58665E] mt-0.5">{state.freeAiDailyLimit} AI requests/day · Core diary</p>
                </div>
                <div className="rounded-xl border border-[#E1E9E3] bg-[#F6F8F6] p-3.5">
                  <p className="text-xs font-bold text-[#192820]">Premium Tier</p>
                  <p className="text-[11px] text-[#58665E] mt-0.5">{state.premiumAiDailyLimit} AI requests/day · Nutritionist sync</p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Immutable Audit Log matching Screen 30 */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#E1E9E3]">
            <div>
              <h2 className="font-display text-lg font-bold text-[#192820]">Admin Audit Log</h2>
              <p className="text-xs text-[#58665E]">Immutable record of role changes, feature flags, and security updates.</p>
            </div>
            <select
              value={actionFilter}
              aria-label="Filter audit actions"
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-xl border border-[#E1E9E3] bg-white px-3 py-1.5 text-xs font-medium"
            >
              {actions.map((a) => (
                <option key={a}>{a === 'All' ? 'All Actions' : a}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="bg-[#F6F8F6] text-xs text-[#58665E] border-b border-[#E1E9E3]">
                <tr>
                  <th className="px-6 py-3 text-start font-medium">Actor</th>
                  <th className="px-4 py-3 text-start font-medium">Action</th>
                  <th className="px-4 py-3 text-start font-medium">Target</th>
                  <th className="px-4 py-3 text-start font-medium">Timestamp</th>
                  <th className="px-4 py-3 text-start font-medium">Status</th>
                  <th className="px-6 py-3 text-start font-medium">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E9E3] text-xs">
                {visibleLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-3 font-semibold text-[#192820]">{log.actor_name}</td>
                    <td className="px-4 py-3 text-[#192820]">{log.action}</td>
                    <td className="px-4 py-3 text-[#58665E] font-mono">{log.target}</td>
                    <td className="px-4 py-3 text-[#58665E] tabular-nums">{log.timestamp}</td>
                    <td className="px-4 py-3">
                      <Badge tone={log.status === 'Success' ? 'primary' : 'warning'}>{log.status}</Badge>
                    </td>
                    <td className="px-6 py-3 text-[#58665E]">{log.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AdminShell>
  );
}
