import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { AdminShell } from '../components/LayoutShells';
import { Alert, Badge, Button, Card, ConfirmDialog } from '../components/UI';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import type { AppRole, Profile } from '../types/schema';

export function AdminUsersPage() {
  const { state, updateAdminUser } = useAppState();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'nutritionist' | 'pending' | 'suspended'>('all');
  const [editing, setEditing] = useState<Profile | null>(null);
  const [newRole, setNewRole] = useState<AppRole>('user');
  const [reason, setReason] = useState('Credential review update');
  const [suspendTarget, setSuspendTarget] = useState<Profile | null>(null);

  const filtered = state.adminUsers.filter((u) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchF =
      filter === 'all' ||
      (filter === 'nutritionist' && u.role === 'nutritionist') ||
      (filter === 'pending' && u.status === 'pending') ||
      (filter === 'suspended' && u.status === 'suspended');
    return matchQ && matchF;
  });

  return (
    <AdminShell title="Users & Roles" badgeText="Demo / Staging · Access Logged">
      <div className="space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 text-[#58665E] absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users by name or email..."
            aria-label="Search users"
            className="w-full rounded-xl border border-[#E1E9E3] bg-white ps-10 pe-4 py-2.5 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            { id: 'all', label: 'All Roles' },
            { id: 'nutritionist', label: 'Nutritionists' },
            { id: 'pending', label: 'Pending' },
            { id: 'suspended', label: 'Suspended' },
          ] as const).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium border cursor-pointer ${
                filter === f.id
                  ? 'bg-[#E7F4ED] border-[#CBE5D6] text-[#104B38]'
                  : 'bg-white border-[#E1E9E3] text-[#58665E]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <Alert tone="info">
          Data minimization: Food logs and private chats are hidden by default.
        </Alert>

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((user) => (
            <Card key={user.id} className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[#192820]">{user.full_name}</h2>
                  <p className="text-xs text-[#58665E]">{user.email}</p>
                </div>
                <Badge tone={user.status === 'active' ? 'primary' : user.status === 'pending' ? 'warning' : 'error'}>
                  {user.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs text-[#58665E]">
                <span className="capitalize">Role: <strong className="text-[#192820]">{user.role}</strong></span>
                <span>Joined {user.created_at}</span>
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  size="sm"
                  onClick={() => {
                    setEditing(user);
                    setNewRole(user.role);
                    setReason('');
                  }}
                >
                  {user.status === 'pending' ? 'Review Role' : 'Manage Role'}
                </Button>
                <Button
                  variant={user.status === 'suspended' ? 'outline' : 'danger'}
                  className="flex-1"
                  size="sm"
                  onClick={() => setSuspendTarget(user)}
                >
                  {user.status === 'suspended' ? 'Restore' : 'Suspend'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(editing)}
        title={`Manage Role — ${editing?.full_name ?? ''}`}
        description="Role updates require an audit log reason and are strictly server-verified in production."
        confirmLabel="Save Role"
        onClose={() => setEditing(null)}
        onConfirm={() => {
          if (!editing) return;
          updateAdminUser(editing.id, { role: newRole, status: 'active' }, reason || 'Admin role review');
          showToast(`Updated role for ${editing.full_name}.`);
          setEditing(null);
        }}
      >
        <div className="space-y-3">
          <div>
            <label htmlFor="au-role" className="block text-xs font-medium text-[#192820] mb-1">Role</label>
            <select
              id="au-role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as AppRole)}
              className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3 py-2 text-sm"
            >
              <option value="user">User</option>
              <option value="nutritionist">Nutritionist (Verified)</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label htmlFor="au-reason" className="block text-xs font-medium text-[#192820] mb-1">Audit Reason</label>
            <input
              id="au-reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Credential verification #RD-209"
              className="w-full rounded-xl border border-[#E1E9E3] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        danger={suspendTarget?.status !== 'suspended'}
        title={`${suspendTarget?.status === 'suspended' ? 'Restore' : 'Suspend'} account?`}
        description={`This will update ${suspendTarget?.email ?? ''}'s status and append an entry to the immutable admin audit log.`}
        confirmLabel={suspendTarget?.status === 'suspended' ? 'Restore Account' : 'Confirm Suspend'}
        onClose={() => setSuspendTarget(null)}
        onConfirm={() => {
          if (!suspendTarget) return;
          const nextStatus = suspendTarget.status === 'suspended' ? 'active' : 'suspended';
          updateAdminUser(suspendTarget.id, { status: nextStatus }, `Status changed to ${nextStatus}`);
          showToast(`Account marked ${nextStatus}.`);
          setSuspendTarget(null);
        }}
      />
    </AdminShell>
  );
}
