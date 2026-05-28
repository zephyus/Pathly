'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ROLE_CONFIG } from '@/lib/constants';
import { setDemoRole } from '@/lib/demo-store';
import type { UserRole } from '@/lib/types';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();

  const [step, setStep] = useState<'role' | 'form'>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;

    setLoading(true);
    setError('');

    if (form.password.length < 6) {
      setError('Demo 密碼請至少輸入 6 個字元');
      setLoading(false);
      return;
    }

    setDemoRole(selectedRole, {
      name: form.name,
      email: form.email,
    });

    setTimeout(() => {
      if (selectedRole === 'artisan') {
        router.push('/dashboard/profile');
      } else {
        router.push('/map');
      }
      router.refresh();
    }, 250);
  };

  return (
    <div className="min-h-screen flex items-center justify-center hero-dark px-4 py-10">
      {/* Ambient orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute rounded-full"
          style={{
            top: '15%',
            right: '25%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(41,121,232,0.08) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            bottom: '25%',
            left: '20%',
            width: '350px',
            height: '350px',
            background: 'radial-gradient(circle, rgba(185,135,45,0.08) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10 animate-scale-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-5">
            <div
              className="h-12 w-12 text-base rounded-[14px] grid place-items-center font-extrabold"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'white',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              }}
            >
              P
            </div>
            <span className="text-3xl font-semibold tracking-tight text-white">
              Pathly
            </span>
          </Link>
          <p style={{ color: 'rgba(255,255,255,0.4)' }}>建立本機 Demo 身份</p>
        </div>

        <div
          className="p-8 rounded-2xl"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(40px)',
          }}
        >
          {step === 'role' ? (
            <>
              <h2 className="text-lg font-bold text-white mb-5 text-center tracking-tight">
                你是？
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-7">
                {(Object.entries(ROLE_CONFIG) as [UserRole, typeof ROLE_CONFIG[UserRole]][]).map(
                  ([role, config]) => (
                    <button
                      key={role}
                      onClick={() => setSelectedRole(role)}
                      className={`p-5 rounded-2xl text-left transition-all duration-300 border ${
                        selectedRole === role
                          ? 'border-white/25 bg-white/10'
                          : 'border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/[0.1]'
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-lg mb-3 grid place-items-center text-xs font-bold"
                        style={{
                          background: selectedRole === role ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)',
                          color: selectedRole === role ? 'white' : 'rgba(255,255,255,0.5)',
                        }}
                      >
                        {config.icon}
                      </div>
                      <div className="text-sm font-semibold" style={{ color: selectedRole === role ? 'white' : 'rgba(255,255,255,0.55)' }}>
                        {config.label}
                      </div>
                    </button>
                  )
                )}
              </div>
              <button
                onClick={() => selectedRole && setStep('form')}
                disabled={!selectedRole}
                className="w-full py-3.5 rounded-full font-semibold text-dark-900 bg-white hover:bg-white/90 transition-all duration-300 disabled:opacity-25 shadow-[0_4px_20px_rgba(255,255,255,0.15)]"
              >
                下一步
              </button>
            </>
          ) : (
            <form onSubmit={handleRegister} className="space-y-6">
              <div className="text-center mb-5">
                <span
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.7)',
                  }}
                >
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-md text-[0.68rem] font-bold"
                    style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}
                  >
                    {selectedRole && ROLE_CONFIG[selectedRole].icon}
                  </span>
                  {selectedRole && ROLE_CONFIG[selectedRole].label}
                </span>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>姓名</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field !bg-white/[0.06] !border-white/[0.08] !text-white placeholder:!text-white/25 focus:!border-white/25 focus:!shadow-[0_0_0_4px_rgba(255,255,255,0.04)]"
                  placeholder="你的姓名"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field !bg-white/[0.06] !border-white/[0.08] !text-white placeholder:!text-white/25 focus:!border-white/25 focus:!shadow-[0_0_0_4px_rgba(255,255,255,0.04)]"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>密碼</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field !bg-white/[0.06] !border-white/[0.08] !text-white placeholder:!text-white/25 focus:!border-white/25 focus:!shadow-[0_0_0_4px_rgba(255,255,255,0.04)]"
                  placeholder="至少 6 個字元"
                />
              </div>

              {error && (
                <p className="text-sm text-danger-400 bg-danger-400/10 px-4 py-2.5 rounded-xl">
                  {error}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('role')}
                  className="flex-1 py-3 rounded-full font-semibold text-sm border transition-all duration-250"
                  style={{
                    borderColor: 'rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.6)',
                    background: 'rgba(255,255,255,0.04)',
                  }}
                >
                  返回
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 rounded-full font-semibold text-dark-900 bg-white hover:bg-white/90 transition-all duration-300 disabled:opacity-40 shadow-[0_4px_20px_rgba(255,255,255,0.15)]"
                >
                  {loading ? '註冊中...' : '建立帳號'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-7 text-center">
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
              已有帳號？{' '}
              <Link href="/auth/login" className="font-semibold transition-colors hover:text-white/70" style={{ color: 'rgba(255,255,255,0.55)' }}>
                登入
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
