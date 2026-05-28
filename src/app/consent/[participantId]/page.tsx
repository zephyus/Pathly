'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CONSENT_STATUS_CONFIG } from '@/lib/constants';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';

export default function ConsentPage() {
  const params = useParams<{ participantId: string }>();
  const { profile } = useUser();
  const app = useAppData();
  const [note, setNote] = useState('');

  const participant = app.state.visitParticipants.find((item) => item.id === params.participantId) ?? null;
  const consent = app.state.consentRecords.find((item) => item.participant_id === params.participantId) ?? null;
  const visit = participant ? app.getVisitRequestDetail(participant.visit_request_id) : null;

  if (!participant || !consent || !visit) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface-50 px-4">
        <div className="glass-card max-w-md p-8 text-center" style={{ cursor: 'default' }}>
          <h1 className="mb-2 text-xl font-bold text-dark-900">找不到同意書</h1>
          <p className="mb-6 text-sm text-dark-700/55">這份同意書可能已不存在或連結已失效。</p>
          <Link href="/dashboard" className="btn-primary">
            回到工作台
          </Link>
        </div>
      </div>
    );
  }

  const status = CONSENT_STATUS_CONFIG[consent.status];
  const canRespond =
    profile?.role === 'parent' || profile?.role === 'staff_admin' || profile?.id === consent.parent_profile_id;

  const handleUpdate = async (nextStatus: 'approved' | 'declined') => {
    if (!profile && nextStatus === 'declined') return;
    await Promise.resolve(
      app.updateConsent({
        participant_id: participant.id,
        status: nextStatus,
        parent_profile_id: profile?.id || consent.parent_profile_id,
        note,
      })
    );
  };

  return (
    <div className="bg-gradient-mesh min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="glass-card p-6" style={{ cursor: 'default' }}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-dark-700/45">家長同意與參訪資訊</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-dark-900">
                {participant.student_name} 的參訪同意書
              </h1>
            </div>
            <span
              className="badge"
              style={{ backgroundColor: status.bgColor, color: status.color }}
            >
              {status.label}
            </span>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Info label="班級" value={visit.class_name} />
            <Info label="職人" value={visit.artisan_profile?.name || '-'} />
            <Info label="主題" value={visit.course_topic || '未填寫'} />
            <Info label="時段" value={`${visit.slot?.date || '-'} ${visit.slot?.start_time || ''}-${visit.slot?.end_time || ''}`} />
            <Info label="家長" value={participant.guardian_name} />
            <Info label="聯絡方式" value={participant.guardian_contact} />
          </div>
          {visit.safety_notes && (
            <div className="mt-5 rounded-2xl bg-surface-100 px-4 py-3 text-sm leading-relaxed text-dark-700/60">
              {visit.safety_notes}
            </div>
          )}
        </div>

        <div className="glass-card p-6" style={{ cursor: 'default' }}>
          <h2 className="text-lg font-semibold tracking-tight text-dark-900">回覆家長同意</h2>
          {!canRespond ? (
            <p className="mt-4 text-sm text-dark-700/45">
              目前登入帳號不是這份同意書的家長帳號。
            </p>
          ) : (
            <>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className="input-field mt-4"
                rows={4}
                placeholder="可選填補充說明，例如接送安排或健康提醒。"
              />
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => void handleUpdate('approved')}
                  className="btn-primary flex-1 !py-3"
                >
                  同意參加
                </button>
                <button
                  onClick={() => void handleUpdate('declined')}
                  className="btn-secondary flex-1 !py-3 !border-danger-200/60 !text-danger-500"
                >
                  不同意
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-dark-700/45">{label}</p>
      <p className="mt-1 text-sm font-semibold text-dark-900">{value}</p>
    </div>
  );
}
