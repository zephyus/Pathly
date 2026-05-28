'use client';

import { useMemo } from 'react';
import { CATEGORY_CONFIG, VERIFICATION_STATUS_CONFIG } from '@/lib/constants';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const { profile } = useUser();
  const app = useAppData();
  const pendingVerifications = app.listPendingVerifications();
  const metrics = app.summarizeDashboardMetrics();

  const supplyByCategory = useMemo(() => {
    return Object.entries(CATEGORY_CONFIG).map(([key, config]) => ({
      key,
      label: config.label,
      count: app.state.artisans.filter((artisan) => artisan.category === key).length,
    }));
  }, [app.state.artisans]);

  const metricsCsv = [
    ['metric', 'value'],
    ['total_completed_visits', String(metrics.total_completed_visits)],
    ['total_students', String(metrics.total_students)],
    ['consent_pending_count', String(metrics.consent_pending_count)],
    ['active_artisans', String(metrics.active_artisans)],
    ['review_completion_rate', String(metrics.review_completion_rate)],
  ]
    .map((row) => row.join(','))
    .join('\n');

  if (profile?.role !== 'staff_admin') {
    return (
      <div className="p-10">
        <div className="glass-card p-10 text-center" style={{ cursor: 'default' }}>
          <p className="text-dark-700/45">只有平台管理員可以查看這個頁面。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full p-5 md:px-10 md:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-dark-700/35">
              Platform operations
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">
              平台管理中心
            </h1>
            <p className="mt-1.5 text-sm text-dark-700/45">
              審核職人、盤點區域供給、追蹤回收率與輸出 pilot 報表。
            </p>
          </div>
          <button onClick={() => downloadText('pathly-platform-metrics.csv', metricsCsv)} className="btn-primary !py-2.5 text-sm">
            匯出聚合 CSV
          </button>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-5">
          {[
            { label: '完成參訪', value: metrics.total_completed_visits },
            { label: '學生參與', value: metrics.total_students },
            { label: '待家長同意', value: metrics.consent_pending_count },
            { label: '活躍職人', value: metrics.active_artisans },
            { label: '心得回收率', value: `${Math.round(metrics.review_completion_rate * 100)}%` },
          ].map((item) => (
            <div key={item.label} className="glass-card p-5" style={{ cursor: 'default' }}>
              <p className="text-xs font-semibold uppercase tracking-wider text-dark-700/35">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-dark-900">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-dark-900">職人審核台</h2>
            {pendingVerifications.length === 0 ? (
              <div className="glass-card p-8 text-center" style={{ cursor: 'default' }}>
                <p className="text-dark-700/45">目前沒有待處理的職人。</p>
              </div>
            ) : (
              pendingVerifications.map((verification) => {
                const artisan = app.getArtisan(verification.artisan_id);
                const owner = artisan ? app.getProfile(artisan.user_id) : null;
                const status = VERIFICATION_STATUS_CONFIG[verification.status];
                return (
                  <div key={verification.id} className="glass-card p-5" style={{ cursor: 'default' }}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold tracking-tight text-dark-900">
                          {owner?.name || '未知職人'}
                        </h3>
                        <p className="mt-1 text-sm text-dark-700/50">{artisan?.title || '-'}</p>
                      </div>
                      <span
                        className="badge"
                        style={{ backgroundColor: status.bgColor, color: status.color }}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-dark-700/55">
                      {verification.note || '尚未填寫審核備註'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          void Promise.resolve(
                            app.updateArtisanVerification(
                              verification.artisan_id,
                              'approved',
                              profile.id,
                              'Approved by staff admin'
                            )
                          )
                        }
                        className="btn-primary !py-2.5 text-sm"
                      >
                        通過
                      </button>
                      <button
                        onClick={() =>
                          void Promise.resolve(
                            app.updateArtisanVerification(
                              verification.artisan_id,
                              'needs_review',
                              profile.id,
                              'Need more documentation'
                            )
                          )
                        }
                        className="btn-secondary !py-2.5 text-sm"
                      >
                        要求補件
                      </button>
                      <button
                        onClick={() =>
                          void Promise.resolve(
                            app.updateArtisanVerification(
                              verification.artisan_id,
                              'suspended',
                              profile.id,
                              'Suspended due to risk review'
                            )
                          )
                        }
                        className="rounded-full bg-danger-500 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        停權
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          <section className="space-y-4">
            <div className="glass-card p-5" style={{ cursor: 'default' }}>
              <h2 className="text-lg font-semibold tracking-tight text-dark-900">區域供給盤點</h2>
              <div className="mt-4 space-y-3">
                {supplyByCategory.map((item) => (
                  <div key={item.key} className="flex items-center justify-between rounded-2xl bg-surface-50 px-4 py-3">
                    <span className="text-sm font-medium text-dark-900">{item.label}</span>
                    <span className="text-sm font-semibold text-dark-700">{item.count} 位</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-5 print:block" style={{ cursor: 'default' }}>
              <h2 className="text-lg font-semibold tracking-tight text-dark-900">Printable summary</h2>
              <div className="mt-4 space-y-3 text-sm text-dark-700/60">
                <p>本月完成參訪數：{metrics.total_completed_visits}</p>
                <p>學生參與總數：{metrics.total_students}</p>
                <p>待家長同意：{metrics.consent_pending_count}</p>
                <p>活躍職人：{metrics.active_artisans}</p>
                <p>心得回收率：{Math.round(metrics.review_completion_rate * 100)}%</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
