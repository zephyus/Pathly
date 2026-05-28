'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '@/hooks/useUser';
import { useDemoData } from '@/lib/demo-store';

export default function BookingPage() {
  const router = useRouter();
  const params = useParams<{ slotId: string }>();
  const { user, profile } = useUser();
  const demo = useDemoData();

  const slot = demo.state.slots.find((item) => item.id === params.slotId) ?? null;
  const artisan = slot ? demo.getArtisan(slot.artisan_id) : null;
  const artisanProfile = artisan ? demo.getProfile(artisan.user_id) : null;
  const remaining = slot ? Math.max(0, slot.max_capacity - slot.booked_count) : 0;

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    attendee_name: '',
    contact: '',
    group_size: 1,
    grade: '',
    course_topic: '',
  });

  useEffect(() => {
    if (!profile) return;
    setForm((prev) => ({
      ...prev,
      attendee_name: prev.attendee_name || profile.name || '',
      contact: prev.contact || profile.phone || profile.email || '',
    }));
  }, [profile]);

  useEffect(() => {
    if (slot && form.group_size > remaining) {
      setForm((prev) => ({ ...prev, group_size: Math.max(1, remaining) }));
    }
  }, [form.group_size, remaining, slot]);

  const slotLabel = useMemo(() => {
    if (!slot) return '';
    return `${slot.date} ・ ${slot.start_time.slice(0, 5)}-${slot.end_time.slice(0, 5)}`;
  }, [slot]);

  const dashboardHref = useMemo(() => {
    if (!slot) return '/dashboard';
    const query = new URLSearchParams({
      demoBooking: '1',
      slotId: slot.id,
      name: form.attendee_name.trim() || profile?.name || 'Demo 參訪者',
      contact: form.contact.trim() || profile?.email || '',
      group: String(form.group_size),
      role: profile?.role || 'student',
    });
    if (form.grade.trim()) query.set('grade', form.grade.trim());
    if (form.course_topic.trim()) query.set('topic', form.course_topic.trim());
    return `/dashboard?${query.toString()}`;
  }, [
    form.attendee_name,
    form.contact,
    form.course_topic,
    form.grade,
    form.group_size,
    profile?.email,
    profile?.name,
    profile?.role,
    slot,
  ]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !slot) return;

    setSubmitting(true);
    setError('');

    try {
      demo.addBooking({
        slot_id: slot.id,
        user_id: user.id,
        attendee_name: form.attendee_name.trim(),
        contact: form.contact.trim(),
        group_size: form.group_size,
        grade: form.grade.trim() || null,
        course_topic: form.course_topic.trim() || null,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '報名失敗，請稍後再試');
    } finally {
      setSubmitting(false);
    }
  };

  if (!slot || !artisan || !artisanProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4">
        <div className="glass-card p-10 max-w-md w-full text-center animate-scale-in" style={{ cursor: 'default' }}>
          <div className="brand-mark mx-auto mb-5 h-12 w-12 text-base">P</div>
          <h1 className="text-xl font-bold text-dark-900 mb-2 tracking-tight">找不到此時段</h1>
          <p className="text-dark-700/55 mb-8">這筆 demo 時段可能已被移除或停用。</p>
          <Link href="/map" className="btn-primary">
            返回地圖
          </Link>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-mesh px-4">
        <div className="glass-card p-10 max-w-md w-full text-center animate-scale-in" style={{ cursor: 'default' }}>
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-dark-900/6 bg-white/78 text-sm font-bold text-dark-900 shadow-sm">
            ID
          </div>
          <h1 className="text-xl font-bold text-dark-900 mb-2 tracking-tight">請先選擇 Demo 身份</h1>
          <p className="text-dark-700/55 mb-8">
            報名參訪需要一個本機身份，方便後台顯示申請者資料。
          </p>
          <Link href={`/auth/login?redirect=/booking/${slot.id}`} className="btn-primary w-full block text-center">
            前往 Demo 登入
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-mesh px-4">
        <div className="glass-card p-10 max-w-md w-full text-center animate-scale-in" style={{ cursor: 'default' }}>
          {/* Celebration animation */}
          <div className="relative mx-auto mb-6 w-16 h-16">
            {/* Expanding rings */}
            <div
              className="absolute inset-0 rounded-full border-2 border-success-500/50"
              style={{ animation: 'celebration-ring 1.5s ease-out infinite' }}
            />
            <div
              className="absolute inset-0 rounded-full border-2 border-success-500/30"
              style={{ animation: 'celebration-ring 1.5s ease-out infinite', animationDelay: '0.3s' }}
            />
            {/* Check icon */}
            <div className="relative w-16 h-16 rounded-full bg-success-500 flex items-center justify-center shadow-glow-primary animate-count-pop">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 12.4L10.1 16.5L18 8.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-dark-900 mb-2 tracking-tight">報名成功</h1>
          <p className="text-dark-700/55 mb-2">
            已送出申請給 <strong>{artisanProfile.name}</strong>
          </p>
          <div className="inline-block px-5 py-2 rounded-full bg-warning-500/10 text-warning-600 text-sm font-semibold mb-8">
            待職人確認
          </div>
          <p className="text-xs text-dark-700/35 mb-8">
            Demo 通知已寫入本機後台，你可以到職人後台確認這筆預約。
          </p>
          <div className="flex gap-3">
            <Link href={dashboardHref} className="btn-secondary flex-1 text-center">
              看後台
            </Link>
            <Link href={`/artisan/${artisan.id}`} className="btn-primary flex-1 text-center">
              回詳情
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-mesh">
      <header className="px-5 pt-5 pb-3 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="w-11 h-11 rounded-full bg-white/82 backdrop-blur-xl flex items-center justify-center shadow-sm hover:shadow-md transition-all duration-300"
          aria-label="返回"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M12.5 15L7.5 10L12.5 5" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-dark-900 tracking-tight">報名參訪</h1>
      </header>

      <div className="px-5 max-w-lg mx-auto pb-10">
        {/* Slot info card */}
        <div className="glass-card p-6 mb-8 animate-fade-in-up" style={{ cursor: 'default' }}>
          <div className="flex items-center gap-3.5 mb-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary-100 text-xs font-bold text-primary-700">
              時段
            </div>
            <div>
              <p className="font-bold text-dark-900 tracking-tight">{artisanProfile.name}</p>
              <p className="text-sm text-dark-700/55">{slotLabel}</p>
            </div>
          </div>
          <p className="text-sm text-dark-700/45">
            剩餘名額：
            <span className={remaining <= 2 ? 'text-warning-600 font-semibold' : 'text-success-600 font-semibold'}>
              {remaining} 位
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div>
            <label className="block text-sm font-semibold text-dark-900 mb-2">
              姓名 <span className="text-danger-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.attendee_name}
              onChange={(event) => setForm({ ...form, attendee_name: event.target.value })}
              className="input-field"
              placeholder="你的姓名"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-dark-900 mb-2">
              聯絡方式 <span className="text-danger-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.contact}
              onChange={(event) => setForm({ ...form, contact: event.target.value })}
              className="input-field"
              placeholder="電話或 Email"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-dark-900 mb-2">
              參訪人數 <span className="text-danger-500">*</span>
            </label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setForm({ ...form, group_size: Math.max(1, form.group_size - 1) })}
                className="w-11 h-11 rounded-full bg-surface-100 flex items-center justify-center text-lg font-bold text-dark-700 hover:bg-surface-200 transition-colors duration-200"
                aria-label="減少人數"
              >
                −
              </button>
              <span className="text-3xl font-bold text-dark-900 w-12 text-center tracking-tight">{form.group_size}</span>
              <button
                type="button"
                onClick={() => setForm({ ...form, group_size: Math.min(remaining, form.group_size + 1) })}
                className="w-11 h-11 rounded-full bg-surface-100 flex items-center justify-center text-lg font-bold text-dark-700 hover:bg-surface-200 transition-colors duration-200"
                aria-label="增加人數"
              >
                +
              </button>
              <span className="text-sm text-dark-700/35 ml-2">/ 最多 {remaining} 人</span>
            </div>
          </div>

          {profile.role === 'teacher' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-dark-900 mb-2">
                  年級 / 班級
                </label>
                <input
                  type="text"
                  value={form.grade}
                  onChange={(event) => setForm({ ...form, grade: event.target.value })}
                  className="input-field"
                  placeholder="例如：八年三班"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-dark-900 mb-2">
                  希望連結的課程主題（選填）
                </label>
                <input
                  type="text"
                  value={form.course_topic}
                  onChange={(event) => setForm({ ...form, course_topic: event.target.value })}
                  className="input-field"
                  placeholder="例如：生涯規劃、職業探索"
                />
              </div>
            </>
          )}

          {error && (
            <div className="rounded-2xl border border-danger-400/25 bg-danger-400/8 px-5 py-3.5 text-sm font-medium text-danger-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || remaining <= 0}
            className="btn-primary w-full !py-4 text-base disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                送出中...
              </span>
            ) : remaining <= 0 ? (
              '此時段已額滿'
            ) : (
              '確認報名'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
