import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Send } from 'lucide-react';
import { AppShell } from '../components/LayoutShells';
import { Badge, Button, Card } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import { SEED_FAQS } from '../data/seedData';
import type { SupportTicket } from '../types/schema';

export function HelpNotificationsPage() {
  const { state, markAllNotificationsRead, markNotificationRead, submitSupportTicket } = useAppState();
  const { showToast } = useToast();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportTicket['category']>('nutrition');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    submitSupportTicket(subject.trim(), category, message.trim());
    setSubject('');
    setMessage('');
    showToast('Support ticket recorded.');
  };

  return (
    <AppShell
      title="Notifications & Help Center"
      subtitle="Recent alerts, quick answers, and support requests"
      actions={
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          <CheckCheck className="h-3.5 w-3.5" /> Mark all read
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[#192820] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#176B4D]" /> Alerts
            </h2>
            {state.notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${
                  n.is_read ? 'border-[#E1E9E3] bg-white' : 'border-[#CBE5D6] bg-[#E7F4ED]/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#192820]">{n.title}</p>
                    {!n.is_read && <Badge tone="primary">New</Badge>}
                  </div>
                  <p className="text-xs text-[#58665E] mt-0.5">{n.body}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#58665E]">
                    <span>{n.created_at}</span>
                    {n.href && <Link to={n.href} className="font-medium text-[#176B4D] hover:underline">Open</Link>}
                  </div>
                </div>
                {!n.is_read && (
                  <Button variant="ghost" size="sm" onClick={() => markNotificationRead(n.id)}>
                    Read
                  </Button>
                )}
              </div>
            ))}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[#192820]">Quick Answers</h2>
            {SEED_FAQS.slice(0, 4).map((f) => (
              <div key={f.q} className="border-b border-[#EEF3EF] pb-3 last:border-0 last:pb-0">
                <p className="text-sm font-semibold text-[#192820]">{f.q}</p>
                <p className="text-xs text-[#58665E] mt-1 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card className="p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#192820]">Submit Support Ticket</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label htmlFor="ht-sub" className="block text-xs font-medium text-[#58665E] mb-1">Subject</label>
                <input
                  id="ht-sub"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ht-cat" className="block text-xs font-medium text-[#58665E] mb-1">Category</label>
                <select
                  id="ht-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SupportTicket['category'])}
                  className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
                >
                  <option value="nutrition">Nutrition & Plans</option>
                  <option value="account">Account & Privacy</option>
                  <option value="billing">Billing & Membership</option>
                  <option value="bug">App Issue</option>
                </select>
              </div>
              <div>
                <label htmlFor="ht-msg" className="block text-xs font-medium text-[#58665E] mb-1">Details</label>
                <textarea
                  id="ht-msg"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm"
                />
              </div>
              <Button type="submit" className="w-full">
                <Send className="h-4 w-4" /> Submit Ticket
              </Button>
            </form>
          </Card>

          <Card className="p-5 space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#192820]">Recent Tickets</h3>
            {state.supportTickets.map((t) => (
              <div key={t.id} className="rounded-xl bg-[#F6F8F6] p-3 text-xs flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#192820]">{t.subject}</p>
                  <p className="text-[#58665E]">{t.category} · {t.created_at}</p>
                </div>
                <Badge tone={t.status === 'resolved' ? 'primary' : 'warning'}>{t.status}</Badge>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
