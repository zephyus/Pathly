'use client';

import { useMemo, useState } from 'react';
import { BOOKING_STATUS_CONFIG, VISIT_REQUEST_STATUS_CONFIG } from '@/lib/constants';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';

export default function InboxPage() {
  const { profile } = useUser();
  const app = useAppData();
  const artisan = useMemo(
    () => app.state.artisans.find((item) => item.user_id === profile?.id) ?? null,
    [app.state.artisans, profile?.id]
  );
  const [rejectNote, setRejectNote] = useState('');

  const visitRequests = useMemo(() => {
    if (!profile) return [];
    return app.getVisitRequestsForProfile(profile.id);
  }, [app, profile]);

  const bookings = useMemo(() => {
    if (!artisan) return [];
    return app.getBookingDetails().filter((item) => item.artisan.id === artisan.id);
  }, [app, artisan]);

  if (!artisan || !profile) {
    return (
      <div className="p-10">
        <div className="glass-card p-10 text-center" style={{ cursor: 'default' }}>
          <p className="text-dark-700/45">此帳號目前沒有職人收件匣可管理。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full p-5 md:px-10 md:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-dark-700/35">
            Artisan workflow
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">預約收件匣</h1>
          <p className="mt-1.5 text-sm text-dark-700/45">
            在這裡確認班級參訪與個人預約，並維持容量與狀態一致。
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-dark-900">班級參訪</h2>
            {visitRequests.length === 0 ? (
              <div className="glass-card p-8 text-center" style={{ cursor: 'default' }}>
                <p className="text-dark-700/45">目前沒有班級參訪案。</p>
              </div>
            ) : (
              visitRequests.map((visit) => {
                const detail = app.getVisitRequestDetail(visit.id);
                const status = VISIT_REQUEST_STATUS_CONFIG[visit.status];
                return (
                  <div key={visit.id} className="glass-card p-5" style={{ cursor: 'default' }}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold tracking-tight text-dark-900">{visit.class_name}</h3>
                        <p className="mt-1 text-sm text-dark-700/50">
                          {detail?.teacher_profile?.name || '-'} · {detail?.slot?.date || '-'}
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
                      <p>家長同意：{detail?.approved_count || 0}/{detail?.participants.length || 0}</p>
                    </div>

                    {visit.status === 'pending_artisan' ? (
                      <div className="mt-4 space-y-3">
                        <textarea
                          value={rejectNote}
                          onChange={(event) => setRejectNote(event.target.value)}
                          className="input-field"
                          rows={2}
                          placeholder="若要婉拒，可填寫原因"
                        />
                        <div className="flex gap-3">
                          <button
                            onClick={() =>
                              void Promise.resolve(
                                app.updateVisitRequestStatus(
                                  visit.id,
                                  'consent_pending',
                                  profile.id,
                                  'Artisan approved visit request'
                                )
                              )
                            }
                            className="btn-primary flex-1 !py-2.5 text-sm"
                          >
                            確認接待
                          </button>
                          <button
                            onClick={() =>
                              void Promise.resolve(
                                app.updateVisitRequestStatus(
                                  visit.id,
                                  'rejected',
                                  profile.id,
                                  rejectNote || '時段或條件不符'
                                )
                              )
                            }
                            className="btn-secondary flex-1 !py-2.5 text-sm !border-danger-200/60 !text-danger-500"
                          >
                            婉拒
                          </button>
                        </div>
                      </div>
                    ) : visit.status === 'confirmed' ? (
                      <button
                        onClick={() =>
                          void Promise.resolve(
                            app.updateVisitRequestStatus(
                              visit.id,
                              'completed',
                              profile.id,
                              'Artisan marked visit complete'
                            )
                          )
                        }
                        className="btn-secondary mt-4 w-full !py-2.5 text-sm"
                      >
                        標記完成
                      </button>
                    ) : null}
                  </div>
                );
              })
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-dark-900">個人預約</h2>
            {bookings.length === 0 ? (
              <div className="glass-card p-8 text-center" style={{ cursor: 'default' }}>
                <p className="text-dark-700/45">目前沒有個人預約。</p>
              </div>
            ) : (
              bookings.map((booking) => {
                const status = BOOKING_STATUS_CONFIG[booking.status];
                return (
                  <div key={booking.id} className="glass-card p-5" style={{ cursor: 'default' }}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold tracking-tight text-dark-900">
                          {booking.attendee_name}
                        </h3>
                        <p className="mt-1 text-sm text-dark-700/50">
                          {booking.slot.date} · {booking.slot.start_time.slice(0, 5)}-{booking.slot.end_time.slice(0, 5)}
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
                      <p>聯絡方式：{booking.contact}</p>
                      <p>人數：{booking.group_size}</p>
                    </div>

                    {booking.status === 'pending' ? (
                      <div className="mt-4 flex gap-3">
                        <button
                          onClick={() =>
                            void Promise.resolve(app.updateBookingStatus(booking.id, 'confirmed'))
                          }
                          className="btn-primary flex-1 !py-2.5 text-sm"
                        >
                          確認
                        </button>
                        <button
                          onClick={() =>
                            void Promise.resolve(
                              app.updateBookingStatus(booking.id, 'rejected', '時段已無法接待')
                            )
                          }
                          className="btn-secondary flex-1 !py-2.5 text-sm !border-danger-200/60 !text-danger-500"
                        >
                          婉拒
                        </button>
                      </div>
                    ) : booking.status === 'confirmed' ? (
                      <button
                        onClick={() =>
                          void Promise.resolve(app.updateBookingStatus(booking.id, 'completed'))
                        }
                        className="btn-secondary mt-4 w-full !py-2.5 text-sm"
                      >
                        標記完成
                      </button>
                    ) : null}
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
