'use client';

import { useEffect, useMemo, useState } from 'react';
import { VISIT_REQUEST_STATUS_CONFIG } from '@/lib/constants';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';

function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function VisitsPage() {
  const { profile, organization } = useUser();
  const app = useAppData();

  const artisans = useMemo(
    () =>
      app.state.artisans.filter(
        (artisan) => artisan.verification_status === 'approved' && artisan.accepts_group_booking
      ),
    [app.state.artisans]
  );

  const visitRequests = useMemo(
    () => (profile ? app.getVisitRequestsForProfile(profile.id) : []),
    [app, profile]
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selectedArtisanId, setSelectedArtisanId] = useState(artisans[0]?.id || '');
  const [form, setForm] = useState({
    class_name: '',
    student_count: 12,
    course_topic: '',
    transport_notes: '',
    safety_notes: '',
    consent_deadline: '',
    participants:
      '王小明,林家長,parent.demo@pathly.local,八年三班\n張小涵,張家長,parent2.demo@pathly.local,八年三班',
  });

  const selectedSlots = useMemo(
    () => (selectedArtisanId ? app.getSlotsForArtisan(selectedArtisanId) : []),
    [app, selectedArtisanId]
  );
  const [selectedSlotId, setSelectedSlotId] = useState(selectedSlots[0]?.id || '');

  useEffect(() => {
    if (!selectedArtisanId && artisans[0]?.id) {
      setSelectedArtisanId(artisans[0].id);
    }
  }, [artisans, selectedArtisanId]);

  useEffect(() => {
    if (!selectedSlots.length) return;
    if (!selectedSlots.some((slot) => slot.id === selectedSlotId)) {
      setSelectedSlotId(selectedSlots[0].id);
    }
  }, [selectedSlotId, selectedSlots]);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!profile || !organization || !selectedArtisanId || !selectedSlotId) return;

    setSubmitting(true);
    setError('');
    try {
      const participants = form.participants
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [student_name = '', guardian_name = '', guardian_contact = '', grade_label = ''] =
            line.split(',').map((item) => item.trim());
          return { student_name, guardian_name, guardian_contact, grade_label };
        });

      await Promise.resolve(
        app.createVisitRequest({
          organization_id: organization.id,
          teacher_id: profile.id,
          artisan_id: selectedArtisanId,
          slot_id: selectedSlotId,
          class_name: form.class_name,
          student_count: form.student_count,
          course_topic: form.course_topic,
          transport_notes: form.transport_notes,
          safety_notes: form.safety_notes,
          consent_deadline: form.consent_deadline || null,
          participants,
        })
      );

      setForm({
        class_name: '',
        student_count: 12,
        course_topic: '',
        transport_notes: '',
        safety_notes: '',
        consent_deadline: '',
        participants: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : '建立參訪案失敗。');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = (visitRequestId: string) => {
    const csv = app.exportVisitRequestCsv(visitRequestId);
    downloadCsv(`pathly-visit-${visitRequestId}.csv`, csv);
  };

  return (
    <div className="min-h-screen w-full p-5 md:px-10 md:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-dark-700/35">
            Teacher workflow
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">
            參訪案管理
          </h1>
          <p className="mt-1.5 text-sm text-dark-700/45">
            建立班級參訪案、整理學生名單、發送家長同意並追蹤完成狀態。
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="glass-card p-6" style={{ cursor: 'default' }}>
            <h2 className="text-lg font-semibold tracking-tight text-dark-900">新增參訪案</h2>
            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark-900">班級名稱</label>
                  <input
                    value={form.class_name}
                    onChange={(event) => setForm({ ...form, class_name: event.target.value })}
                    className="input-field"
                    placeholder="例如：八年三班"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark-900">學生人數</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={form.student_count}
                    onChange={(event) =>
                      setForm({ ...form, student_count: Number(event.target.value) || 1 })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark-900">職人</label>
                  <select
                    value={selectedArtisanId}
                    onChange={(event) => {
                      setSelectedArtisanId(event.target.value);
                      const nextSlots = app.getSlotsForArtisan(event.target.value);
                      setSelectedSlotId(nextSlots[0]?.id || '');
                    }}
                    className="input-field"
                    required
                  >
                    <option value="">請選擇職人</option>
                    {artisans.map((artisan) => {
                      const owner = app.getProfile(artisan.user_id);
                      return (
                        <option key={artisan.id} value={artisan.id}>
                          {owner?.name} · {artisan.title}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark-900">時段</label>
                  <select
                    value={selectedSlotId}
                    onChange={(event) => setSelectedSlotId(event.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="">請選擇時段</option>
                    {selectedSlots.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        {slot.date} {slot.start_time.slice(0, 5)}-{slot.end_time.slice(0, 5)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-dark-900">課程主題</label>
                <input
                  value={form.course_topic}
                  onChange={(event) => setForm({ ...form, course_topic: event.target.value })}
                  className="input-field"
                  placeholder="例如：地方工藝與職涯探索"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark-900">交通備註</label>
                  <textarea
                    value={form.transport_notes}
                    onChange={(event) => setForm({ ...form, transport_notes: event.target.value })}
                    className="input-field"
                    rows={3}
                    placeholder="例如：遊覽車 1 台，09:10 抵達"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-dark-900">安全提醒</label>
                  <textarea
                    value={form.safety_notes}
                    onChange={(event) => setForm({ ...form, safety_notes: event.target.value })}
                    className="input-field"
                    rows={3}
                    placeholder="例如：全班需穿包鞋，自備水壺"
                  />
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-dark-900">家長同意截止</label>
                <input
                  type="datetime-local"
                  value={form.consent_deadline}
                  onChange={(event) =>
                    setForm({ ...form, consent_deadline: event.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-dark-900">
                  學生名單
                </label>
                <textarea
                  value={form.participants}
                  onChange={(event) => setForm({ ...form, participants: event.target.value })}
                  className="input-field"
                  rows={6}
                  placeholder="每行一位學生，格式：學生姓名, 家長姓名, 家長聯絡方式, 班級"
                  required
                />
              </div>

              {error && (
                <p className="rounded-2xl border border-danger-400/20 bg-danger-400/8 px-4 py-3 text-sm font-medium text-danger-600">
                  {error}
                </p>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full !py-3.5 disabled:opacity-40">
                {submitting ? '建立中...' : '建立參訪案'}
              </button>
            </form>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight text-dark-900">現有參訪案</h2>
              <span className="text-sm text-dark-700/45">{visitRequests.length} 筆</span>
            </div>

            {visitRequests.length === 0 ? (
              <div className="glass-card p-8 text-center" style={{ cursor: 'default' }}>
                <p className="text-dark-700/45">還沒有建立參訪案。</p>
              </div>
            ) : (
              visitRequests.map((visit) => {
                const detail = app.getVisitRequestDetail(visit.id);
                const status = VISIT_REQUEST_STATUS_CONFIG[visit.status];
                const allApproved =
                  detail?.consents.length &&
                  detail.consents.every((consent) => consent.status === 'approved');
                return (
                  <div key={visit.id} className="glass-card p-5" style={{ cursor: 'default' }}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold tracking-tight text-dark-900">
                          {visit.class_name}
                        </h3>
                        <p className="mt-1 text-sm text-dark-700/50">
                          {detail?.artisan_profile?.name || '-'} · {detail?.slot?.date || '-'}
                        </p>
                      </div>
                      <span
                        className="badge"
                        style={{ backgroundColor: status.bgColor, color: status.color }}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-2 text-sm text-dark-700/55">
                      <p>主題：{visit.course_topic || '未填寫'}</p>
                      <p>學生：{visit.student_count} 人</p>
                      <p>
                        家長同意：{detail?.approved_count || 0}/{detail?.participants.length || 0}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() => handleExport(visit.id)}
                        className="btn-secondary !py-2.5 text-sm"
                      >
                        匯出 CSV
                      </button>
                      {visit.status === 'confirmed' || (visit.status === 'consent_pending' && allApproved) ? (
                        <button
                          onClick={() =>
                            void Promise.resolve(
                              app.updateVisitRequestStatus(
                                visit.id,
                                'completed',
                                profile?.id || '',
                                'Teacher marked visit complete'
                              )
                            )
                          }
                          className="btn-primary !py-2.5 text-sm"
                        >
                          標記完成
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
