import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Button, Card } from '../components/UI';
import { BrandWordmark } from '../components/BrandMark';
import { LanguageToggleButton } from '../components/LayoutShells';
import { useAppState } from '../context/AppStateContext';
import { useToast } from '../components/ToastContext';
import type { AppRole } from '../types/schema';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('maya.lin@example.com');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const { signInDemo } = useAppState();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'reset') {
      setResetSent(true);
      showToast('Password reset link queued (demo mode).', 'info');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your name to create an account.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    signInDemo(mode === 'signup' ? name.trim() : 'Maya Lin', email.trim(), 'user');
    showToast(mode === 'signup' ? 'Account created — continuing to onboarding.' : 'Signed in to demo workspace.');
    navigate(mode === 'signup' ? '/onboarding/profile' : '/app');
  };

  const quickRoleEnter = (role: AppRole, target: string, displayName: string) => {
    signInDemo(displayName, `${role}@example.com`, role);
    navigate(target);
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      <div className="flex items-center justify-between px-4 py-4 sm:px-8 border-b border-[#E1E9E3] bg-white">
        <Link to="/"><BrandWordmark /></Link>
        <LanguageToggleButton compact />
      </div>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md space-y-5">
          <Card className="p-6 sm:p-8">
            <h1 className="font-display text-2xl font-bold text-[#192820]">
              {mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Reset password'}
            </h1>
            <p className="mt-1 text-sm text-[#58665E]">
              {mode === 'signin'
                ? 'Access your meal plans, diary, and hydration habits.'
                : mode === 'signup'
                ? 'Start with a calm, personalized adult (18+) nutrition profile.'
                : 'Enter your account email and we will send recovery steps.'}
            </p>

            {error && <Alert tone="error" className="mt-4">{error}</Alert>}
            {resetSent && mode === 'reset' && (
              <Alert tone="success" className="mt-4">
                If an account exists for <strong>{email}</strong>, a reset email has been prepared (demo preview).
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-medium text-[#192820] mb-1">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Maya Lin"
                    className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3.5 py-2.5 text-sm text-[#192820] focus:border-[#176B4D] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#192820] mb-1">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3.5 py-2.5 text-sm text-[#192820] focus:border-[#176B4D] focus:outline-none"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="auth-password" className="block text-xs font-medium text-[#192820]">
                      Password
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => setMode('reset')}
                        className="text-xs font-medium text-[#176B4D] hover:underline cursor-pointer"
                      >
                        Forgot?
                      </button>
                    )}
                  </div>
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E3] bg-white px-3.5 py-2.5 text-sm text-[#192820] focus:border-[#176B4D] focus:outline-none"
                  />
                </div>
              )}

              <Button type="submit" className="w-full" size="lg">
                {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
              </Button>
            </form>

            <div className="mt-5 text-center text-xs text-[#58665E]">
              {mode === 'signin' ? (
                <>
                  New here?{' '}
                  <button type="button" onClick={() => setMode('signup')} className="font-semibold text-[#176B4D] hover:underline cursor-pointer">
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button type="button" onClick={() => { setMode('signin'); setResetSent(false); }} className="font-semibold text-[#176B4D] hover:underline cursor-pointer">
                    Sign in
                  </button>
                </>
              )}
            </div>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-semibold text-[#58665E] mb-2.5">Preview Role Workspaces (Demo Only)</p>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" onClick={() => quickRoleEnter('user', '/app', 'Maya Lin')}>
                User
              </Button>
              <Button variant="outline" size="sm" onClick={() => quickRoleEnter('nutritionist', '/nutritionist', 'Tariq Mahmood, RD')}>
                Nutritionist
              </Button>
              <Button variant="outline" size="sm" onClick={() => quickRoleEnter('admin', '/admin', 'Elena Rostova')}>
                Admin
              </Button>
            </div>
            <p className="mt-2 text-[11px] text-[#58665E]">
              In production, roles and permissions are verified strictly server-side via Supabase Auth & RLS.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
