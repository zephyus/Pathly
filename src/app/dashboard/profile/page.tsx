'use client';

import { useEffect, useMemo, useState } from 'react';
import { AGE_RANGE_OPTIONS, ALL_CATEGORIES, ARTISAN_TAGS, CATEGORY_CONFIG } from '@/lib/constants';
import { useUser } from '@/hooks/useUser';
import { useAppData } from '@/lib/app-store';
import type { ArtisanCategory } from '@/lib/types';

export default function ProfilePage() {
  const { profile, organization } = useUser();
  const app = useAppData();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const artisan = useMemo(() => {
    return app.state.artisans.find((item) => item.user_id === profile?.id) ?? null;
  }, [app.state.artisans, profile?.id]);

  const [form, setForm] = useState<{
    title: string;
    category: ArtisanCategory;
    bio: string;
    address: string;
    tags: string[];
    years_experience: number;
    age_range: string;
    safety_notes: string;
    accepts_group_booking: boolean;
    requires_parent_consent: boolean;
    max_group_size: number;
  }>({
    title: '',
    category: 'craft' as ArtisanCategory,
    bio: '',
    address: '',
    tags: [] as string[],
    years_experience: 0,
    age_range: AGE_RANGE_OPTIONS[1],
    safety_notes: '',
    accepts_group_booking: true,
    requires_parent_consent: false,
    max_group_size: 12,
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
      age_range: artisan.age_range || AGE_RANGE_OPTIONS[1],
      safety_notes: artisan.safety_notes || '',
      accepts_group_booking: artisan.accepts_group_booking,
      requires_parent_consent: artisan.requires_parent_consent,
      max_group_size: artisan.max_group_size,
    });
  }, [artisan]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!artisan) return;
    setSaving(true);
    await Promise.resolve(app.updateArtisanProfile(artisan.id, form));
    setSaving(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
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
      <div className="max-w-3xl p-5 md:p-10">
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">
          帳號資訊
        </h1>
        <p className="mb-8 text-sm text-dark-700/45">
          此角色沒有公開職人頁，以下顯示目前登入的組織資訊。
        </p>
        <div className="glass-card p-6" style={{ cursor: 'default' }}>
          <p className="text-sm text-dark-700/45">姓名</p>
          <p className="mt-1 text-lg font-semibold text-dark-900">{profile?.name || '-'}</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-dark-700/45">Email</p>
              <p className="mt-1 text-dark-900">{profile?.email || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-dark-700/45">角色</p>
              <p className="mt-1 text-dark-900">{profile?.role || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-dark-700/45">組織</p>
              <p className="mt-1 text-dark-900">{organization?.name || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-dark-700/45">聯絡電話</p>
              <p className="mt-1 text-dark-900">{profile?.phone || '-'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl p-5 md:p-10">
      <h1 className="mb-2 text-2xl font-bold tracking-tight text-dark-900 md:text-3xl">
        公開頁設定
      </h1>
      <p className="mb-10 text-sm text-dark-700/45">
        更新職人介紹、接待條件與可見標籤，讓老師能快速判斷是否適合班級參訪。
      </p>

      <form onSubmit={handleSave} className="space-y-7">
        <div className="glass-card flex items-center gap-4 p-5" style={{ cursor: 'default' }}>
          <div
            className="grid h-14 w-14 place-items-center rounded-2xl text-lg"
            style={{
              background: 'linear-gradient(135deg, rgba(185,135,45,0.15), rgba(185,135,45,0.05))',
            }}
          >
            {profile?.name?.slice(0, 1) || 'P'}
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-dark-900">{profile?.name}</p>
            <p className="text-sm text-dark-700/45">{profile?.email}</p>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-dark-900">
            職人標題 <span className="text-danger-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            className="input-field"
            placeholder="例如：木工體驗設計師"
          />
        </div>

        <div>
          <label className="mb-3 block text-sm font-semibold text-dark-900">
            主要類別 <span className="text-danger-500">*</span>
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
                  className={`rounded-2xl border-2 p-4 text-center transition-all duration-300 ${
                    isActive ? 'scale-[1.02] shadow-sm' : 'border-surface-200/60 hover:border-current/25'
                  }`}
                  style={{
                    color: config.color,
                    borderColor: isActive ? config.color : undefined,
                    backgroundColor: isActive ? config.bgColor : 'rgba(255,255,255,0.7)',
                  }}
                >
                  <div className="mb-1.5 text-xl">{config.icon}</div>
                  <div className="text-xs font-semibold">{config.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-semibold text-dark-900">經驗年數</label>
            <input
              type="number"
              min={0}
              max={50}
              value={form.years_experience}
              onChange={(event) =>
                setForm({ ...form, years_experience: Number(event.target.value) || 0 })
              }
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-dark-900">適齡範圍</label>
            <select
              value={form.age_range}
              onChange={(event) => setForm({ ...form, age_range: event.target.value })}
              className="input-field"
            >
              {AGE_RANGE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-dark-900">最大容量</label>
            <input
              type="number"
              min={1}
              max={50}
              value={form.max_group_size}
              onChange={(event) =>
                setForm({ ...form, max_group_size: Number(event.target.value) || 1 })
              }
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-dark-900">介紹</label>
          <textarea
            value={form.bio}
            onChange={(event) => setForm({ ...form, bio: event.target.value })}
            className="input-field"
            rows={4}
            maxLength={220}
            placeholder="描述你可以帶給學生的觀察、實作與學習亮點。"
          />
          <p className="mt-1.5 text-right text-xs text-dark-700/35">{form.bio.length}/220</p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-dark-900">地址</label>
          <input
            type="text"
            value={form.address}
            onChange={(event) => setForm({ ...form, address: event.target.value })}
            className="input-field"
            placeholder="高雄市..."
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-dark-900">安全與接待說明</label>
          <textarea
            value={form.safety_notes}
            onChange={(event) => setForm({ ...form, safety_notes: event.target.value })}
            className="input-field"
            rows={3}
            placeholder="例如：需穿包鞋、現場有工具區、可提供雨備空間。"
          />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="glass-card flex items-center justify-between p-4" style={{ cursor: 'pointer' }}>
            <span className="text-sm font-semibold text-dark-900">接受班級參訪</span>
            <input
              type="checkbox"
              checked={form.accepts_group_booking}
              onChange={(event) =>
                setForm({ ...form, accepts_group_booking: event.target.checked })
              }
            />
          </label>
          <label className="glass-card flex items-center justify-between p-4" style={{ cursor: 'pointer' }}>
            <span className="text-sm font-semibold text-dark-900">需要家長同意</span>
            <input
              type="checkbox"
              checked={form.requires_parent_consent}
              onChange={(event) =>
                setForm({ ...form, requires_parent_consent: event.target.checked })
              }
            />
          </label>
        </div>

        <div>
          <label className="mb-3 block text-sm font-semibold text-dark-900">標籤</label>
          <div className="flex flex-wrap gap-2.5">
            {ARTISAN_TAGS.map((tag) => (
              <button
                key={tag.value}
                type="button"
                onClick={() => toggleTag(tag.value)}
                className={`chip transition-all duration-250 ${
                  form.tags.includes(tag.value)
                    ? 'border-primary-300 bg-primary-100 text-primary-700 shadow-sm'
                    : 'border-surface-200 bg-surface-100 text-dark-700/55 hover:bg-surface-200'
                }`}
                style={{ border: '1.5px solid' }}
              >
                {tag.icon} {tag.value}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-5 pt-2">
          <button type="submit" disabled={saving} className="btn-primary px-10 !py-3.5 disabled:opacity-40">
            {saving ? '儲存中...' : '儲存設定'}
          </button>
          {saved && (
            <span className="animate-fade-in flex items-center gap-1.5 text-sm font-semibold text-success-600">
              已更新
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
