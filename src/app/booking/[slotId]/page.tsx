'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getLoginHref } from '@/lib/app-mode';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';

export default function BookingPage() {
  const router = useRouter();
  const params = useParams<{ slotId: string }>();
  const { user, profile } = useUser();
  const app = useAppData();

  const slot = app.state.slots.find((item) => item.id === params.slotId) ?? null;
  const artisan = slot ? app.getArtisan(slot.artisan_id) : null;
  const artisanProfile = artisan ? app.getProfile(artisan.user_id) : null;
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
    return `${slot.date} ${slot.start_time.slice(0, 5)}-${slot.end_time.slice(0, 5)}`;
  }, [slot]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !slot) return;

    setSubmitting(true);
    setError('');

    try {
      await Promise.resolve(
        app.addBooking({
          slot_id: slot.id,
          user_id: user.id,
          attendee_name: form.attendee_name.trim(),
          contact: form.contact.trim(),
          group_size: form.group_size,
          grade: form.grade.trim() || null,
          course_topic: form.course_topic.trim() || null,
        })
      );
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '預約失敗，請稍後再試。');
    } finally {
      setSubmitting(false);
    }
  };

  if (!slot || !artisan || !artisanProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-50 px-4">
        <div className="glass-card w-full max-w-md p-10 text-center animate-scale-in" style={{ cursor: 'default' }}>
          <div className="brand-mark mx-auto mb-5 h-12 w-12 text-base">P</div>
          <h1 className="mb-2 text-xl font-bold tracking-tight text-dark-900">找不到這個時段</h1>
          <p className="mb-8 text-dark-700/55">該時段可能已被移除或不再開放預約。</p>
          <Link href="/map" className="btn-primary">
            回到地圖
          </Link>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="bg-gradient-mesh flex min-h-screen items-center justify-center px-4">
        <div className="glass-card w-full max-w-md p-10 text-center animate-scale-in" style={{ cursor: 'default' }}>
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-dark-900/6 bg-white/78 text-sm font-bold text-dark-900 shadow-sm">
            ID
          </div>
          <h1 className="mb-2 text-xl font-bold tracking-tight text-dark-900">先登入再預約</h1>
          <p className="mb-8 text-dark-700/55">
            預約需要綁定身份，才能讓後續確認、通知與回饋流程可追蹤。
          </p>
          <Link
            href={`${getLoginHref()}?redirect=/booking/${slot.id}`}
            className="btn-primary block w-full text-center"
          >
            前往登入
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="bg-gradient-mesh flex min-h-screen items-center justify-center px-4">
        <div className="glass-card w-full max-w-md p-10 text-center animate-scale-in" style={{ cursor: 'default' }}>
          <div className="relative mx-auto mb-6 h-16 w-16">
            <div
              className="absolute inset-0 rounded-full border-2 border-success-500/50"
              style={{ animation: 'celebration-ring 1.5s ease-out infinite' }}
            />
            <div
              className="absolute inset-0 rounded-full border-2 border-success-500/30"
              style={{
                animation: 'celebration-ring 1.5s ease-out infinite',
                animationDelay: '0.3s',
              }}
            />
            <div className="shadow-glow-primary animate-count-pop relative flex h-16 w-16 items-center justify-center rounded-full bg-success-500">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6 12.4L10.1 16.5L18 8.5"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <h1 className="mb-2 text-2xl font-bold tracking-tight text-dark-900">預約已送出</h1>
          <p className="mb-2 text-dark-700/55">
            已將預約送到 <strong>{artisanProfile.name}</strong>
          </p>
          <div className="mb-8 inline-block rounded-full bg-warning-500/10 px-5 py-2 text-sm font-semibold text-warning-600">
            等待職人確認
          </div>
          <p className="mb-8 text-xs text-dark-700/35">
            後續狀態會同步出現在工作台與通知列表中。
          </p>
          <div className="flex gap-3">
            <Link href="/dashboard" className="btn-secondary flex-1 text-center">
              查看工作台
            </Link>
            <Link href={`/artisan/${artisan.id}`} className="btn-primary flex-1 text-center">
              回到職人頁
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-mesh min-h-screen">
      <header className="flex items-center gap-3 px-5 pb-3 pt-5">
        <button
          onClick={() => router.back()}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/82 shadow-sm backdrop-blur-xl transition-all duration-300 hover:shadow-md"
          aria-label="返回"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M12.5 15L7.5 10L12.5 5"
              stroke="#1E293B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1 className="text-xl font-bold tracking-tight text-dark-900">預約時段</h1>
      </header>

      <div className="mx-auto max-w-lg px-5 pb-10">
        <div className="glass-card animate-fade-in-up mb-8 p-6" style={{ cursor: 'default' }}>
          <div className="mb-3 flex items-center gap-3.5">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary-100 text-xs font-bold text-primary-700">
              時段
            </div>
            <div>
              <p className="font-bold tracking-tight text-dark-900">{artisanProfile.name}</p>
              <p className="text-sm text-dark-700/55">{slotLabel}</p>
            </div>
          </div>
          <p className="text-sm text-dark-700/45">
            尚可報名{' '}
            <span
              className={
                remaining <= 2
                  ? 'font-semibold text-warning-600'
                  : 'font-semibold text-success-600'
              }
            >
              {remaining} 人
            </span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="animate-fade-in-up space-y-6" style={{ animationDelay: '0.1s' }}>
          <div>
            <label className="mb-2 block text-sm font-semibold text-dark-900">
              聯絡人姓名 <span className="text-danger-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.attendee_name}
              onChange={(event) => setForm({ ...form, attendee_name: event.target.value })}
              className="input-field"
              placeholder="輸入聯絡人姓名"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-dark-900">
              聯絡方式 <span className="text-danger-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.contact}
              onChange={(event) => setForm({ ...form, contact: event.target.value })}
              className="input-field"
              placeholder="手機或 Email"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-dark-900">
              參與人數 <span className="text-danger-500">*</span>
            </label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setForm({ ...form, group_size: Math.max(1, form.group_size - 1) })}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-100 text-lg font-bold text-dark-700 transition-colors duration-200 hover:bg-surface-200"
                aria-label="減少參與人數"
              >
                -
              </button>
              <span className="w-12 text-center text-3xl font-bold tracking-tight text-dark-900">
                {form.group_size}
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, group_size: Math.min(remaining, form.group_size + 1) })
                }
                className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-100 text-lg font-bold text-dark-700 transition-colors duration-200 hover:bg-surface-200"
                aria-label="增加參與人數"
              >
                +
              </button>
              <span className="ml-2 text-sm text-dark-700/35">上限 {remaining} 人</span>
            </div>
          </div>

          {profile.role === 'teacher' || profile.role === 'school_admin' ? (
            <>
              <div>
                <label className="mb-2 block text-sm font-semibold text-dark-900">
                  班級 / 年級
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
                <label className="mb-2 block text-sm font-semibold text-dark-900">
                  參訪主題
                </label>
                <input
                  type="text"
                  value={form.course_topic}
                  onChange={(event) => setForm({ ...form, course_topic: event.target.value })}
                  className="input-field"
                  placeholder="例如：工藝與地方文化"
                />
              </div>
            </>
          ) : null}

          {error && (
            <div className="rounded-2xl border border-danger-400/25 bg-danger-400/8 px-5 py-3.5 text-sm font-medium text-danger-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || remaining <= 0}
            className="btn-primary w-full !py-4 text-base disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? '送出中...' : remaining <= 0 ? '此時段已額滿' : '送出預約'}
          </button>
        </form>
      </div>
    </div>
  );
}
