import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Database, ShieldCheck, Users } from 'lucide-react';
import { AdminShell } from '../components/LayoutShells';
import { Alert, Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';

export function AdminOverviewPage() {
  const { state } = useAppState();
  const openSafety = state.safetyEvents.filter((s) => s.status === 'open').length;
  const pendingUsers = state.adminUsers.filter((u) => u.status === 'pending').length;

  return (
    <AdminShell title="Admin Overview" badgeText="Sample Demo Data">
      <div className="space-y-6">
        <Alert tone="info">
          Data minimization policy: Personal food logs, weight records, and private AI conversations are hidden from admin overview screens.
        </Alert>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Registered Accounts (Demo)</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">12,480</p>
            <p className="text-xs text-[#176B4D] mt-1">{pendingUsers} pending credential review</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Published Catalog Records</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">
              640 <span className="text-sm font-normal text-[#58665E]">recipes</span>
            </p>
            <p className="text-xs text-[#58665E] mt-1">8,250 canonical food entries</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">AI Requests (30d Demo)</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#192820] tabular-nums">28,420</p>
            <p className="text-xs text-[#176B4D] mt-1">99.4% success rate</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-[#58665E]">Safety Review Queue</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#8E5B0C] tabular-nums">{openSafety} Open</p>
            <p className="text-xs text-[#58665E] mt-1">Masked context only</p>
          </Card>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Link to="/admin/users">
            <Card className="p-5 hover:border-[#176B4D] transition-colors h-full flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F4ED] text-[#176B4D]">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#192820]">Users & Roles</h2>
                  <p className="text-xs text-[#58665E]">Verify RDs and manage statuses</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B4D]">
                Open <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </Card>
          </Link>

          <Link to="/admin/catalog">
            <Card className="p-5 hover:border-[#176B4D] transition-colors h-full flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F4ED] text-[#176B4D]">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#192820]">Content & Catalog</h2>
                  <p className="text-xs text-[#58665E]">Audit allergens & publish recipes</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B4D]">
                Open <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </Card>
          </Link>

          <Link to="/admin/ai-analytics">
            <Card className="p-5 hover:border-[#176B4D] transition-colors h-full flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF5E7] text-[#C88924]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#192820]">AI & Safety Queue</h2>
                  <p className="text-xs text-[#58665E]">Limits, latency & masked alerts</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B4D]">
                Open <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </Card>
          </Link>
        </div>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-bold text-[#192820] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#176B4D]" /> Recent Audit Activity
            </h2>
            <Link to="/admin/settings"><Button variant="outline" size="sm">View All Logs</Button></Link>
          </div>
          <div className="space-y-2">
            {state.auditLogs.slice(0, 3).map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F6F8F6] px-4 py-2.5 text-xs">
                <div>
                  <span className="font-semibold text-[#192820]">{log.action}</span>
                  <span className="text-[#58665E]"> · {log.target} by {log.actor_name}</span>
                </div>
                <Badge tone={log.status === 'Success' ? 'primary' : 'warning'}>{log.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AdminShell>
  );
}
