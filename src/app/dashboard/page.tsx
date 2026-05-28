'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { BOOKING_STATUS_CONFIG, CONSENT_STATUS_CONFIG, VISIT_REQUEST_STATUS_CONFIG } from '@/lib/constants';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';

export default function DashboardPage() {
  const { profile } = useUser();
  const app = useAppData();

  const visitRequests = useMemo(
    () => (profile ? app.getVisitRequestsForProfile(profile.id) : []),
    [app, profile]
  );
  const notifications = useMemo(
    () => (profile ? app.getNotificationsForProfile(profile.id) : []),
    [app, profile]
  );
  const bookings = useMemo(() => {
    if (!profile) return [];
    if (profile.role === 'artisan') {
      const artisan = app.state.artisans.find((item) => item.user_id === profile.id);
      return app.getBookingDetails().filter((item) => item.artisan.id === artisan?.id);
    }
    return app.getBookingDetails().filter((item) => item.user_id === profile.id);
  }, [app, profile]);

  const metrics = app.summarizeDashboardMetrics();

  return (
    <div className="min-h-screen w-full p-5 md:px-10 md:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-dark-700/35">
              Pathly Workspace
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">
              {profile?.name || 'Dashboard'}
            </h1>
            <p className="mt-1.5 text-sm text-dark-700/45">
              根據角色提供參訪、同意、回饋與審核的統一工作台。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/map" className="btn-secondary !py-2.5 text-sm">
              打開地圖
            </Link>
            <span className="rounded-full border border-success-500/15 bg-success-500/8 px-5 py-2.5 text-sm font-semibold text-success-600">
              {notifications.length} 則通知
            </span>
          </div>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-5">
          {[
            { label: '完成參訪', value: metrics.total_completed_visits },
            { label: '學生參與', value: metrics.total_students },
            { label: '待家長同意', value: metrics.consent_pending_count },
            { label: '活躍職人', value: metrics.active_artisans },
            {
              label: '心得回收率',
              value: `${Math.round(metrics.review_completion_rate * 100)}%`,
            },
          ].map((metric) => (
            <div key={metric.label} className="glass-card p-5" style={{ cursor: 'default' }}>
              <p className="text-xs font-semibold uppercase tracking-wider text-dark-700/35">
                {metric.label}
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-dark-900">
                {metric.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight text-dark-900">最新參訪案</h2>
              <Link href="/dashboard/visits" className="text-sm font-semibold text-primary-700">
                查看全部
              </Link>
            </div>

            {visitRequests.length === 0 ? (
              <div className="glass-card p-8 text-center" style={{ cursor: 'default' }}>
                <p className="text-dark-700/45">目前沒有可顯示的參訪案。</p>
              </div>
            ) : (
              visitRequests.slice(0, 4).map((visit) => {
                const status = VISIT_REQUEST_STATUS_CONFIG[visit.status];
                const detail = app.getVisitRequestDetail(visit.id);
                return (
                  <div key={visit.id} className="glass-card p-5" style={{ cursor: 'default' }}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold tracking-tight text-dark-900">
                          {visit.class_name}
                        </h3>
                        <p className="mt-1 text-sm text-dark-700/50">
                          {detail?.artisan_profile?.name || '未指定職人'} · {detail?.slot?.date || '-'}
                        </p>
                      </div>
                      <span
                        className="badge"
                        style={{ backgroundColor: status.bgColor, color: status.color }}
                      >
                        {status.label}
                      </span>
                    </div>
                    <div className="mt-4 grid gap-2 text-sm text-dark-700/50 md:grid-cols-3">
                      <p>學生 {visit.student_count} 人</p>
                      <p>已同意 {detail?.approved_count || 0} 人</p>
                      <p>心得 {detail?.review_count || 0} 則</p>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold tracking-tight text-dark-900">通知與待辦</h2>
            <div className="glass-card p-5" style={{ cursor: 'default' }}>
              <div className="space-y-4">
                {notifications.length === 0 ? (
                  <p className="text-sm text-dark-700/45">目前沒有新的通知。</p>
                ) : (
                  notifications.slice(0, 5).map((item) => (
                    <div key={item.id} className="border-b border-surface-200/60 pb-4 last:border-b-0 last:pb-0">
                      <p className="text-sm font-semibold text-dark-900">{item.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-dark-700/50">
                        {item.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="glass-card p-5" style={{ cursor: 'default' }}>
              <h3 className="text-sm font-semibold text-dark-900">個人預約</h3>
              <div className="mt-4 space-y-3">
                {bookings.length === 0 ? (
                  <p className="text-sm text-dark-700/45">目前沒有個人預約。</p>
                ) : (
                  bookings.slice(0, 4).map((booking) => {
                    const status = BOOKING_STATUS_CONFIG[booking.status];
                    return (
                      <div key={booking.id} className="rounded-2xl bg-surface-50 px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-dark-900">
                            {booking.attendee_name}
                          </p>
                          <span
                            className="badge"
                            style={{ backgroundColor: status.bgColor, color: status.color }}
                          >
                            {status.label}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-dark-700/45">
                          {booking.slot.date} · {booking.artisanProfile.name}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {profile?.role === 'parent' ? (
              <div className="glass-card p-5" style={{ cursor: 'default' }}>
                <h3 className="text-sm font-semibold text-dark-900">同意書狀態</h3>
                <div className="mt-4 space-y-3">
                  {visitRequests.map((visit) => {
                    const detail = app.getVisitRequestDetail(visit.id);
                    return (
                      <div key={visit.id} className="rounded-2xl bg-surface-50 px-4 py-3">
                        <p className="text-sm font-semibold text-dark-900">{visit.class_name}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {detail?.consents.map((consent) => {
                            const config = CONSENT_STATUS_CONFIG[consent.status];
                            return (
                              <span
                                key={consent.id}
                                className="badge"
                                style={{
                                  backgroundColor: config.bgColor,
                                  color: config.color,
                                }}
                              >
                                {config.label}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
