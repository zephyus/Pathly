'use client';

import { useMemo, useState } from 'react';
import { demoDate, formatDateLabel, formatTimeRange } from '@/lib/demo-data';
import { useDemoData } from '@/lib/demo-store';
import { useUser } from '@/hooks/useUser';
import type { TimeSlot } from '@/lib/types';

export default function SlotsPage() {
  const { profile } = useUser();
  const demo = useDemoData();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const artisan = useMemo(() => {
    return demo.state.artisans.find((item) => item.user_id === profile?.id) ?? demo.state.artisans[0] ?? null;
  }, [demo.state.artisans, profile?.id]);

  const [form, setForm] = useState({
    date: demoDate(4),
    start_time: '09:00',
    end_time: '11:00',
    max_capacity: 8,
  });

  const slots = useMemo(() => {
    if (!artisan) return [];
    return demo.getSlotsForArtisan(artisan.id, true);
  }, [artisan, demo]);

  const today = demoDate(0);
  const futureSlots = slots.filter((slot) => slot.date >= today);
  const pastSlots = slots.filter((slot) => slot.date < today);

  const handleAddSlot = (event: React.FormEvent) => {
    event.preventDefault();
    if (!artisan) return;
    setFormError('');
    try {
      demo.addSlot({
        artisan_id: artisan.id,
        date: form.date,
        start_time: form.start_time,
        end_time: form.end_time,
        max_capacity: form.max_capacity,
      });
      setShowForm(false);
      setForm({ date: demoDate(4), start_time: '09:00', end_time: '11:00', max_capacity: 8 });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '新增時段失敗，請檢查欄位');
    }
  };

  if (!artisan) {
    return (
      <div className="p-10">
        <div className="glass-card p-10 text-center" style={{ cursor: 'default' }}>
          <p className="text-dark-700/45">找不到可管理的 demo 職人時段</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 md:p-10 max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-dark-900 tracking-tight">時段設定</h1>
          <p className="text-dark-700/45 text-sm mt-1.5">
            管理 {demo.getProfile(artisan.user_id)?.name} 的開放參訪時段
          </p>
        </div>
        <button
          onClick={() => {
            setFormError('');
            setShowForm(!showForm);
          }}
          className="btn-primary !py-2.5 text-sm"
        >
          {showForm ? '取消' : '+ 新增時段'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddSlot} className="glass-card p-6 mb-8 animate-slide-up" style={{ cursor: 'default' }}>
          <h3 className="font-bold text-dark-900 mb-5 text-lg tracking-tight">新增開放時段</h3>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="block text-sm font-semibold text-dark-900 mb-1.5">日期</label>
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
              <label className="block text-sm font-semibold text-dark-900 mb-1.5">最大人數</label>
              <input
                type="number"
                required
                min={1}
                max={50}
                value={form.max_capacity}
                onChange={(event) => setForm({ ...form, max_capacity: Number(event.target.value) || 1 })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-dark-900 mb-1.5">開始時間</label>
              <input
                type="time"
                required
                value={form.start_time}
                onChange={(event) => setForm({ ...form, start_time: event.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-dark-900 mb-1.5">結束時間</label>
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
            新增
          </button>
          {formError && (
            <p className="mt-3 rounded-xl border border-danger-400/20 bg-danger-400/8 px-4 py-2.5 text-sm font-medium text-danger-600">
              {formError}
            </p>
          )}
        </form>
      )}

      <SlotSection
        title={`即將到來 (${futureSlots.length})`}
        slots={futureSlots}
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        onToggle={demo.toggleSlot}
        onRemove={demo.removeSlot}
      />

      {pastSlots.length > 0 && (
        <div className="mt-10 opacity-65">
          <SlotSection
            title={`已過期 (${pastSlots.length})`}
            slots={pastSlots.slice(0, 5)}
            deleteId={deleteId}
            setDeleteId={setDeleteId}
            onToggle={demo.toggleSlot}
            onRemove={demo.removeSlot}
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
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  compact?: boolean;
}) {
  return (
    <section>
      <h2 className="text-xs font-semibold text-dark-700/40 mb-4 uppercase tracking-wider">{title}</h2>
      {slots.length === 0 ? (
        <div className="glass-card p-8 text-center mb-8" style={{ cursor: 'default' }}>
          <div className="text-3xl mb-3 opacity-25">📅</div>
          <p className="text-dark-700/35">還沒有設定時段，點擊「新增時段」開始</p>
        </div>
      ) : (
        <div className="space-y-2.5 mb-8">
          {slots.map((slot, i) => (
            <div
              key={slot.id}
              className="glass-card p-5 animate-fade-in-up"
              style={{ cursor: 'default', animationDelay: `${i * 0.04}s` }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-3 h-3 rounded-full transition-colors duration-300 ${slot.is_active ? 'bg-success-500 shadow-[0_0_8px_rgba(45,138,97,0.3)]' : 'bg-surface-300'}`} />
                  <div className="min-w-0">
                    <p className="font-semibold text-dark-900 tracking-tight">{formatDateLabel(slot.date)}</p>
                    <p className="text-sm text-dark-700/50">
                      {formatTimeRange(slot)}
                      {' · '}已預約 {slot.booked_count}/{slot.max_capacity}
                    </p>
                  </div>
                </div>
                {!compact && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggle(slot.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-250 ${
                        slot.is_active
                          ? 'bg-success-500/10 text-success-600 hover:bg-success-500/18'
                          : 'bg-surface-100 text-dark-700/35 hover:bg-surface-200'
                      }`}
                    >
                      {slot.is_active ? '開放中' : '已停用'}
                    </button>
                    <button
                      onClick={() => setDeleteId(slot.id)}
                      className="px-3.5 py-2 rounded-full text-xs text-danger-500 hover:bg-danger-400/8 transition-colors duration-200"
                    >
                      移除
                    </button>
                  </div>
                )}
              </div>

              {deleteId === slot.id && (
                <div className="mt-4 rounded-2xl border border-danger-400/15 bg-danger-400/6 p-4">
                  <p className="text-sm text-dark-700/65 mb-3">
                    確定要移除此時段？若已有預約，demo 會改為停用而不是刪除紀錄。
                  </p>
                  <div className="flex gap-2.5">
                    <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1 !py-2.5 text-sm">
                      取消
                    </button>
                    <button
                      onClick={() => {
                        onRemove(slot.id);
                        setDeleteId(null);
                      }}
                      className="flex-1 rounded-full bg-danger-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-danger-600 transition-colors duration-250"
                    >
                      確定移除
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
