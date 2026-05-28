'use client';

import { useEffect, useMemo, useState } from 'react';
import { BOOKING_STATUS_CONFIG } from '@/lib/constants';
import { formatDateLabel, formatTimeRange } from '@/lib/demo-data';
import type { BookingDetail } from '@/lib/demo-data';
import { resetDemoState, useDemoData } from '@/lib/demo-store';
import type { BookingStatus, UserRole } from '@/lib/types';

const tabs: { key: BookingStatus; label: string }[] = [
  { key: 'pending', label: '待確認' },
  { key: 'confirmed', label: '已確認' },
  { key: 'completed', label: '已完成' },
  { key: 'rejected', label: '已婉拒' },
];

export default function DashboardPage() {
  const demo = useDemoData();
  const [activeTab, setActiveTab] = useState<BookingStatus>('pending');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [incomingParams, setIncomingParams] = useState<URLSearchParams | null>(null);
  const [incomingStatus, setIncomingStatus] = useState<BookingStatus>('pending');
  const [incomingNote, setIncomingNote] = useState<string | null>(null);

  useEffect(() => {
    setIncomingParams(new URLSearchParams(window.location.search));
  }, []);

  const bookings = useMemo(() => demo.getBookingDetails(), [demo]);
  const incomingBooking = useMemo<BookingDetail | null>(() => {
    if (incomingParams?.get('demoBooking') !== '1') return null;
    const slotId = incomingParams.get('slotId');
    const slot = demo.state.slots.find((item) => item.id === slotId);
    if (!slot) return null;

    const artisan = demo.state.artisans.find((item) => item.id === slot.artisan_id);
    if (!artisan) return null;

    const artisanProfile = demo.getProfile(artisan.user_id);
    if (!artisanProfile) return null;

    const attendeeName = incomingParams.get('name') || 'Demo 參訪者';
    const contact = incomingParams.get('contact') || 'demo@pathly.local';
    const role = (incomingParams.get('role') as UserRole | null) || 'student';
    const groupSize = Math.max(1, Number(incomingParams.get('group')) || 1);
    const bookingId = `incoming-${slot.id}-${attendeeName}-${contact}`;

    return {
      id: bookingId,
      slot_id: slot.id,
      user_id: 'incoming-demo-user',
      attendee_name: attendeeName,
      contact,
      group_size: groupSize,
      grade: incomingParams.get('grade'),
      course_topic: incomingParams.get('topic'),
      status: incomingStatus,
      note: incomingStatus === 'rejected' ? incomingNote : null,
      created_at: `${slot.date}T08:00:00.000Z`,
      updated_at: `${slot.date}T08:00:00.000Z`,
      slot,
      artisan,
      artisanProfile,
      attendeeProfile: {
        id: 'incoming-demo-user',
        email: contact.includes('@') ? contact : 'demo@pathly.local',
        name: attendeeName,
        role,
        phone: contact.includes('@') ? null : contact,
        avatar_url: null,
        created_at: `${slot.date}T08:00:00.000Z`,
        updated_at: `${slot.date}T08:00:00.000Z`,
      },
    };
  }, [demo, incomingNote, incomingParams, incomingStatus]);
  const bookingRows = useMemo(() => {
    if (!incomingBooking || bookings.some((booking) => booking.id === incomingBooking.id)) {
      return bookings;
    }
    return [incomingBooking, ...bookings];
  }, [bookings, incomingBooking]);
  const filteredBookings = bookingRows.filter((booking) => booking.status === activeTab);

  const handleReject = (bookingId: string) => {
    if (incomingBooking?.id === bookingId) {
      setIncomingStatus('rejected');
      setIncomingNote(rejectNote || '職人本週已有其他安排，歡迎改約其他時段。');
      setRejectingId(null);
      setRejectNote('');
      setActiveTab('rejected');
      return;
    }
    demo.updateBookingStatus(bookingId, 'rejected', rejectNote || '職人本週已有其他安排，歡迎改約其他時段。');
    setRejectingId(null);
    setRejectNote('');
  };

  const handleConfirm = (bookingId: string) => {
    if (incomingBooking?.id === bookingId) {
      setIncomingStatus('confirmed');
      setActiveTab('confirmed');
      return;
    }
    demo.updateBookingStatus(bookingId, 'confirmed');
  };

  const handleComplete = (bookingId: string) => {
    if (incomingBooking?.id === bookingId) {
      setIncomingStatus('completed');
      setActiveTab('completed');
      return;
    }
    demo.updateBookingStatus(bookingId, 'completed');
  };

  const handleReset = () => {
    resetDemoState();
    demo.refresh();
    setActiveTab('pending');
    setIncomingParams(null);
  };

  return (
    <div className="min-h-screen w-full p-5 md:px-10 md:py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold text-dark-700/35 uppercase tracking-wider mb-1">Pathly Studio</p>
            <h1 className="text-2xl md:text-3xl font-bold text-dark-900 tracking-tight">預約管理</h1>
            <p className="mt-1.5 text-sm text-dark-700/45">
              查看申請、回覆預約，安排下一次職涯參訪。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleReset} className="btn-secondary !py-2.5 text-sm">
              重置 Demo
            </button>
            <div className="rounded-full border border-success-500/15 bg-success-500/8 px-5 py-2.5 text-sm font-semibold text-success-600">
              🔔 {demo.state.notifications.length} 則通知
            </div>
          </div>
        </div>

        {/* Segmented Control Tabs */}
        <div className="mb-7 flex gap-1 overflow-x-auto rounded-2xl border border-surface-200/60 bg-surface-100/60 p-1 shadow-sm backdrop-blur-xl">
          {tabs.map((tab) => {
            const count = bookingRows.filter((booking) => booking.status === tab.key).length;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'bg-white text-dark-900 shadow-sm font-semibold'
                    : 'text-dark-700/50 hover:text-dark-800'
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.key ? 'bg-dark-900 text-white' : 'bg-surface-200 text-dark-700'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {filteredBookings.length === 0 ? (
          <div className="glass-card p-12 text-center" style={{ cursor: 'default' }}>
            <div className="text-4xl mb-4 opacity-30">📭</div>
            <p className="text-dark-700/45">目前沒有{tabs.find((tab) => tab.key === activeTab)?.label}的預約</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredBookings.map((booking, index) => {
              const statusConfig = BOOKING_STATUS_CONFIG[booking.status];
              return (
                <div
                  key={booking.id}
                  className="glass-card p-6 animate-fade-in-up"
                  style={{ cursor: 'default', animationDelay: `${index * 0.04}s` }}
                >
                  {/* Left color accent bar */}
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-dark-900 text-lg tracking-tight">{booking.attendee_name}</h3>
                        <span
                          className="badge"
                          style={{ backgroundColor: statusConfig.bgColor, color: statusConfig.color }}
                        >
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-sm text-dark-700/55">
                        {roleLabel(booking.attendeeProfile.role)}
                        {' · '}
                        {booking.group_size} 人
                        {booking.grade && ` · ${booking.grade}`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2.5 text-sm text-dark-700/50 md:grid-cols-3">
                    <span className="flex items-center gap-2">
                      <span className="opacity-60">👨‍🔧</span> {booking.artisanProfile.name}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="opacity-60">📅</span> {formatDateLabel(booking.slot.date)} {formatTimeRange(booking.slot)}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="opacity-60">📞</span> {booking.contact}
                    </span>
                  </div>

                  {booking.course_topic && (
                    <p className="text-sm text-dark-700/45 mt-3.5">
                      📚 課程主題：{booking.course_topic}
                    </p>
                  )}

                  {booking.note && (
                    <p className="text-sm text-dark-700/40 italic mt-3.5">
                      婉拒理由：{booking.note}
                    </p>
                  )}

                  {booking.status === 'pending' && (
                    <div className="flex gap-3 mt-5 pt-5 border-t border-surface-200/50">
                      <button
                        onClick={() => handleConfirm(booking.id)}
                        className="btn-primary flex-1 !py-2.5 text-sm"
                      >
                        確認
                      </button>
                      <button
                        onClick={() => setRejectingId(booking.id)}
                        className="btn-secondary flex-1 !py-2.5 text-sm !text-danger-500 !border-danger-200/60 hover:!bg-danger-400/8"
                      >
                        婉拒
                      </button>
                    </div>
                  )}

                  {booking.status === 'confirmed' && (
                    <div className="mt-5 pt-5 border-t border-surface-200/50">
                      <button
                        onClick={() => handleComplete(booking.id)}
                        className="btn-secondary w-full !py-2.5 text-sm"
                      >
                        標記為已完成
                      </button>
                    </div>
                  )}

                  {rejectingId === booking.id && (
                    <div className="mt-5 rounded-2xl border border-danger-400/15 bg-danger-400/6 p-5 animate-fade-in">
                      <p className="text-sm font-semibold text-dark-900 mb-3">婉拒理由</p>
                      <textarea
                        value={rejectNote}
                        onChange={(event) => setRejectNote(event.target.value)}
                        className="input-field !text-sm mb-3"
                        rows={2}
                        placeholder="例如：該時段已有其他安排，建議改約下週。"
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setRejectingId(null);
                            setRejectNote('');
                          }}
                          className="btn-secondary flex-1 !py-2.5 text-sm"
                        >
                          取消
                        </button>
                        <button
                          onClick={() => handleReject(booking.id)}
                          className="flex-1 px-4 py-2.5 rounded-full bg-danger-500 text-white text-sm font-semibold hover:bg-danger-600 transition-colors duration-250"
                        >
                          確定婉拒
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function roleLabel(role: string) {
  if (role === 'teacher') return '老師';
  if (role === 'parent') return '家長';
  if (role === 'artisan') return '職人';
  return '學生';
}
