'use client';

import { useEffect, useMemo, useState } from 'react';
import { ALL_CATEGORIES, ARTISAN_TAGS, CATEGORY_CONFIG } from '@/lib/constants';
import { useDemoData } from '@/lib/demo-store';
import { useUser } from '@/hooks/useUser';
import type { ArtisanCategory } from '@/lib/types';

export default function ProfilePage() {
  const { profile } = useUser();
  const demo = useDemoData();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const artisan = useMemo(() => {
    return demo.state.artisans.find((item) => item.user_id === profile?.id) ?? demo.state.artisans[0] ?? null;
  }, [demo.state.artisans, profile?.id]);

  const ownerProfile = artisan ? demo.getProfile(artisan.user_id) : profile;

  const [form, setForm] = useState({
    title: '',
    category: 'craft' as ArtisanCategory,
    bio: '',
    address: '',
    tags: [] as string[],
    years_experience: 0,
  });

  useEffect(() => {
    if (!artisan) return;
    setForm({
      title: artisan.title,
      category: artisan.category,
      bio: artisan.bio || '',
      address: artisan.address || '',
      tags: artisan.tags || [],
      years_experience: artisan.years_experience,
    });
  }, [artisan]);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!artisan) return;
    setSaving(true);
    demo.updateArtisanProfile(artisan.id, form);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2400);
    }, 250);
  };

  const toggleTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((item) => item !== tag)
        : [...prev.tags, tag],
    }));
  };

  if (!artisan) {
    return (
      <div className="p-10">
        <div className="glass-card p-10 text-center" style={{ cursor: 'default' }}>
          <p className="text-dark-700/45">找不到可編輯的 demo 職人資料</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 md:p-10 max-w-2xl">
      <h1 className="text-2xl md:text-3xl font-bold text-dark-900 mb-2 tracking-tight">個人資料</h1>
      <p className="text-dark-700/45 text-sm mb-10">
        編輯會立即反映在地圖卡片與職人詳情頁。
      </p>

      <form onSubmit={handleSave} className="space-y-7">
        {/* Profile card */}
        <div className="glass-card p-5 flex items-center gap-4" style={{ cursor: 'default' }}>
          <div
            className="grid h-14 w-14 place-items-center rounded-2xl text-lg"
            style={{
              background: 'linear-gradient(135deg, rgba(185,135,45,0.15), rgba(185,135,45,0.05))',
            }}
          >
            🎨
          </div>
          <div>
            <p className="font-bold text-dark-900 text-lg tracking-tight">{ownerProfile?.name}</p>
            <p className="text-sm text-dark-700/45">{ownerProfile?.email}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-dark-900 mb-2">
            職稱 <span className="text-danger-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            className="input-field"
            placeholder="例如：木工藝術家、烘焙師傅"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-dark-900 mb-3">
            職業類別 <span className="text-danger-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {ALL_CATEGORIES.map((category) => {
              const config = CATEGORY_CONFIG[category];
              const isActive = form.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setForm({ ...form, category })}
                  className={`p-4 rounded-2xl text-center transition-all duration-300 border-2 ${
                    isActive ? 'shadow-sm scale-[1.02]' : 'border-surface-200/60 hover:border-current/25'
                  }`}
                  style={{
                    color: config.color,
                    borderColor: isActive ? config.color : undefined,
                    backgroundColor: isActive ? config.bgColor : 'rgba(255,255,255,0.7)',
                  }}
                >
                  <div className="text-xl mb-1.5">{config.icon}</div>
                  <div className="text-xs font-semibold">{config.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-dark-900 mb-2">年資</label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={0}
              max={50}
              value={form.years_experience}
              onChange={(event) => setForm({ ...form, years_experience: Number(event.target.value) || 0 })}
              className="input-field w-28"
            />
            <span className="text-dark-700/55">年</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-dark-900 mb-2">
            自我介紹
          </label>
          <textarea
            value={form.bio}
            onChange={(event) => setForm({ ...form, bio: event.target.value })}
            className="input-field"
            rows={4}
            maxLength={220}
            placeholder="用輕鬆的語氣，告訴國中生你在做什麼、他們來可以體驗什麼。"
          />
          <p className="text-xs text-dark-700/35 mt-1.5 text-right">{form.bio.length}/220</p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-dark-900 mb-2">地址</label>
          <input
            type="text"
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
            className="input-field"
            placeholder="高雄市苓雅區..."
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-dark-900 mb-3">特色標籤</label>
          <div className="flex flex-wrap gap-2.5">
            {ARTISAN_TAGS.map((tag) => (
              <button
                key={tag.value}
                type="button"
                onClick={() => toggleTag(tag.value)}
                className={`chip transition-all duration-250 ${
                  form.tags.includes(tag.value)
                    ? 'bg-primary-100 text-primary-700 border-primary-300 shadow-sm'
                    : 'bg-surface-100 text-dark-700/55 border-surface-200 hover:bg-surface-200'
                }`}
                style={{ border: '1.5px solid' }}
              >
                {tag.icon} {tag.value}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-5 pt-2">
          <button type="submit" disabled={saving} className="btn-primary !py-3.5 px-10 disabled:opacity-40">
            {saving ? '儲存中...' : '儲存資料'}
          </button>
          {saved && (
            <span className="text-success-600 text-sm font-semibold animate-fade-in flex items-center gap-1.5">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M4 8L7 11L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              已儲存
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
