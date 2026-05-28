'use client';

import { useMemo, useState } from 'react';
import { demoDate, formatDateLabel, formatTimeRange } from '@/lib/demo-data';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';
import type { TimeSlot } from '@/lib/types';

export default function SlotsPage() {
  const { profile } = useUser();
  const app = useAppData();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const artisan = useMemo(() => {
    return app.state.artisans.find((item) => item.user_id === profile?.id) ?? app.state.artisans[0] ?? null;
  }, [app.state.artisans, profile?.id]);

  const [form, setForm] = useState({
    date: demoDate(4),
    start_time: '09:00',
    end_time: '11:00',
    max_capacity: 8,
  });

  const slots = useMemo(() => {
    if (!artisan) return [];
    return app.getSlotsForArtisan(artisan.id, true);
  }, [app, artisan]);

  const today = demoDate(0);
  const futureSlots = slots.filter((slot) => slot.date >= today);
  const pastSlots = slots.filter((slot) => slot.date < today);

  const handleAddSlot = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!artisan) return;
    setFormError('');
    try {
      await Promise.resolve(
        app.addSlot({
          artisan_id: artisan.id,
          date: form.date,
          start_time: form.start_time,
          end_time: form.end_time,
          max_capacity: form.max_capacity,
        })
      );
      setShowForm(false);
      setForm({ date: demoDate(4), start_time: '09:00', end_time: '11:00', max_capacity: 8 });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '新增時段失敗。');
    }
  };

  if (!artisan) {
    return (
      <div className="p-10">
        <div className="glass-card p-10 text-center" style={{ cursor: 'default' }}>
          <p className="text-dark-700/45">目前沒有可管理的職人時段。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl p-5 md:p-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">時段管理</h1>
          <p className="mt-1.5 text-sm text-dark-700/45">
            管理 {app.getProfile(artisan.user_id)?.name} 的接待時段與容量。
          </p>
        </div>
        <button
          onClick={() => {
            setFormError('');
            setShowForm(!showForm);
          }}
          className="btn-primary !py-2.5 text-sm"
        >
          {showForm ? '取消' : '新增時段'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddSlot} className="glass-card animate-slide-up mb-8 p-6" style={{ cursor: 'default' }}>
          <h2 className="mb-5 text-lg font-bold tracking-tight text-dark-900">新增可預約時段</h2>
          <div className="mb-5 grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-dark-900">日期</label>
              <input
                type="date"
                required
                min={today}
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-dark-900">容量</label>
              <input
                type="number"
                required
                min={1}
                max={50}
                value={form.max_capacity}
                onChange={(event) =>
                  setForm({ ...form, max_capacity: Number(event.target.value) || 1 })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-dark-900">開始時間</label>
              <input
                type="time"
                required
                value={form.start_time}
                onChange={(event) => setForm({ ...form, start_time: event.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-dark-900">結束時間</label>
              <input
                type="time"
                required
                value={form.end_time}
                onChange={(event) => setForm({ ...form, end_time: event.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full !py-3 text-sm">
            儲存時段
          </button>
          {formError && (
            <p className="mt-3 rounded-xl border border-danger-400/20 bg-danger-400/8 px-4 py-2.5 text-sm font-medium text-danger-600">
              {formError}
            </p>
          )}
        </form>
      )}

      <SlotSection
        title={`未來時段 (${futureSlots.length})`}
        slots={futureSlots}
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        onToggle={async (id) => Promise.resolve(app.toggleSlot(id))}
        onRemove={async (id) => Promise.resolve(app.removeSlot(id))}
      />

      {pastSlots.length > 0 && (
        <div className="mt-10 opacity-65">
          <SlotSection
            title={`歷史時段 (${pastSlots.length})`}
            slots={pastSlots.slice(0, 5)}
            deleteId={deleteId}
            setDeleteId={setDeleteId}
            onToggle={async (id) => Promise.resolve(app.toggleSlot(id))}
            onRemove={async (id) => Promise.resolve(app.removeSlot(id))}
            compact
          />
        </div>
      )}
    </div>
  );
}

function SlotSection({
  title,
  slots,
  deleteId,
  setDeleteId,
  onToggle,
  onRemove,
  compact = false,
}: {
  title: string;
  slots: TimeSlot[];
  deleteId: string | null;
  setDeleteId: (id: string | null) => void;
  onToggle: (id: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  compact?: boolean;
}) {
  return (
    <section>
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-dark-700/40">
        {title}
      </h2>
      {slots.length === 0 ? (
        <div className="glass-card mb-8 p-8 text-center" style={{ cursor: 'default' }}>
          <div className="mb-3 text-3xl opacity-25">-</div>
          <p className="text-dark-700/35">目前沒有可顯示的時段。</p>
        </div>
      ) : (
        <div className="mb-8 space-y-2.5">
          {slots.map((slot, index) => (
            <div
              key={slot.id}
              className="glass-card animate-fade-in-up p-5"
              style={{ cursor: 'default', animationDelay: `${index * 0.04}s` }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`h-3 w-3 rounded-full transition-colors duration-300 ${
                      slot.is_active
                        ? 'bg-success-500 shadow-[0_0_8px_rgba(45,138,97,0.3)]'
                        : 'bg-surface-300'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold tracking-tight text-dark-900">
                      {formatDateLabel(slot.date)}
                    </p>
                    <p className="text-sm text-dark-700/50">
                      {formatTimeRange(slot)} · 已報名 {slot.booked_count}/{slot.max_capacity}
                    </p>
                  </div>
                </div>
                {!compact && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => void onToggle(slot.id)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-250 ${
                        slot.is_active
                          ? 'bg-success-500/10 text-success-600 hover:bg-success-500/18'
                          : 'bg-surface-100 text-dark-700/35 hover:bg-surface-200'
                      }`}
                    >
                      {slot.is_active ? '上架中' : '已暫停'}
                    </button>
                    <button
                      onClick={() => setDeleteId(slot.id)}
                      className="rounded-full px-3.5 py-2 text-xs text-danger-500 transition-colors duration-200 hover:bg-danger-400/8"
                    >
                      移除
                    </button>
                  </div>
                )}
              </div>

              {deleteId === slot.id && (
                <div className="mt-4 rounded-2xl border border-danger-400/15 bg-danger-400/6 p-4">
                  <p className="mb-3 text-sm text-dark-700/65">
                    移除後此時段不再出現在公開頁，也不能再被預約。
                  </p>
                  <div className="flex gap-2.5">
                    <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1 !py-2.5 text-sm">
                      取消
                    </button>
                    <button
                      onClick={() => {
                        void onRemove(slot.id);
                        setDeleteId(null);
                      }}
                      className="flex-1 rounded-full bg-danger-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-250 hover:bg-danger-600"
                    >
                      確認移除
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
