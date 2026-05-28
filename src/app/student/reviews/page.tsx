'use client';

import { useMemo, useState } from 'react';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';
import StarRating from '@/components/shared/StarRating';

export default function StudentReviewsPage() {
  const { profile } = useUser();
  const app = useAppData();
  const [drafts, setDrafts] = useState<Record<string, { rating: number; comment: string }>>({});

  const visits = useMemo(() => {
    if (!profile) return [];
    return app
      .getVisitRequestsForProfile(profile.id)
      .filter((visit) => visit.status === 'completed');
  }, [app, profile]);

  const existingReviews = useMemo(
    () => app.state.reviews.filter((review) => review.reviewer_id === profile?.id),
    [app.state.reviews, profile?.id]
  );

  if (!profile) {
    return (
      <div className="p-10">
        <div className="glass-card p-10 text-center" style={{ cursor: 'default' }}>
          <p className="text-dark-700/45">請先登入學生帳號以填寫參訪心得。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full p-5 md:px-10 md:py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-dark-700/35">
            Student reflection
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">參訪心得</h1>
          <p className="mt-1.5 text-sm text-dark-700/45">
            完成參訪後，學生可以在這裡提交回饋，供老師與平台做成果回收。
          </p>
        </div>

        <div className="space-y-4">
          {visits.length === 0 ? (
            <div className="glass-card p-8 text-center" style={{ cursor: 'default' }}>
              <p className="text-dark-700/45">目前沒有可填寫心得的參訪。</p>
            </div>
          ) : (
            visits.map((visit) => {
              const detail = app.getVisitRequestDetail(visit.id);
              const existing = existingReviews.find((review) => review.visit_request_id === visit.id);
              const draft = drafts[visit.id] || { rating: existing?.rating || 5, comment: existing?.comment || '' };
              return (
                <div key={visit.id} className="glass-card p-6" style={{ cursor: 'default' }}>
                  <h2 className="text-lg font-semibold tracking-tight text-dark-900">{visit.class_name}</h2>
                  <p className="mt-1 text-sm text-dark-700/50">
                    {detail?.artisan_profile?.name || '-'} · {visit.course_topic || '未填寫主題'}
                  </p>
                  <div className="mt-5">
                    <StarRating
                      rating={draft.rating}
                      interactive={!existing}
                      onChange={(rating) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [visit.id]: { ...draft, rating },
                        }))
                      }
                    />
                  </div>
                  <textarea
                    value={draft.comment}
                    onChange={(event) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [visit.id]: { ...draft, comment: event.target.value },
                      }))
                    }
                    className="input-field mt-4"
                    rows={4}
                    placeholder="寫下你觀察到的工作內容、最有收穫的地方，或想再深入了解的問題。"
                    disabled={Boolean(existing)}
                  />
                  {existing ? (
                    <p className="mt-3 text-sm font-medium text-success-600">已提交心得</p>
                  ) : (
                    <button
                      onClick={() =>
                        void Promise.resolve(
                          app.addReview(profile.id, draft.rating, draft.comment, {
                            visit_request_id: visit.id,
                          })
                        )
                      }
                      className="btn-primary mt-4 !py-3"
                    >
                      提交心得
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
