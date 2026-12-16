import React, { useState } from 'react';
import { Category, EventItem } from '@/types/event.types';
import { EditableTier, TicketTierFormList } from './TicketTierFormList';

interface EventFormProps {
  categories: Category[];
  initialEvent?: EventItem | null;
  onSubmit: (data: {
    title: string;
    categoryId: number;
    categoryName: string;
    categorySlug: string;
    description: string;
    bannerUrl: string;
    location: string;
    address: string;
    startTime: string;
    endTime: string;
    ticketTypes: EditableTier[];
  }) => Promise<void>;
  submitting?: boolean;
}

export const EventForm: React.FC<EventFormProps> = ({
  categories,
  initialEvent,
  onSubmit,
  submitting = false,
}) => {
  const defaultCategory = categories[0] || { id: 3, name: 'Công nghệ', slug: 'cong-nghe' };

  const [title, setTitle] = useState(initialEvent?.title || '');
  const [categoryId, setCategoryId] = useState<number>(
    initialEvent?.categoryId || defaultCategory.id
  );
  const [description, setDescription] = useState(initialEvent?.description || '');
  const [bannerUrl, setBannerUrl] = useState(
    initialEvent?.bannerUrl ||
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
  );
  const [location, setLocation] = useState(initialEvent?.location || 'Quận 1, TP.HCM');
  const [address, setAddress] = useState(
    initialEvent?.address || '08 Nguyễn Bỉnh Khiêm, Quận 1, TP.HCM'
  );
  const [startTime, setStartTime] = useState(
    initialEvent?.startTime?.slice(0, 16) || '2026-09-10T08:30'
  );
  const [endTime, setEndTime] = useState(
    initialEvent?.endTime?.slice(0, 16) || '2026-09-10T17:30'
  );
  const [tiers, setTiers] = useState<EditableTier[]>(
    initialEvent?.ticketTypes?.length
      ? initialEvent.ticketTypes
      : [
          {
            id: 1,
            name: 'Early Bird',
            description: 'Vé ưu đãi đặt sớm với số lượng giới hạn.',
            price: 350000,
            totalQuantity: 100,
            remainingQuantity: 100,
            maxPerOrder: 4,
            badgeText: 'Tiết kiệm 20%',
          },
        ]
  );

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCat = categories.find((c) => c.id === Number(categoryId)) || defaultCategory;
    await onSubmit({
      title,
      categoryId: selectedCat.id,
      categoryName: selectedCat.name,
      categorySlug: selectedCat.slug,
      description,
      bannerUrl,
      location,
      address,
      startTime,
      endTime,
      ticketTypes: tiers,
    });
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-surface-card border border-outline rounded-xl p-6 shadow-sm flex flex-col gap-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2 flex flex-col gap-1.5">
          <label htmlFor="ev-title" className="font-label text-label-md text-on-surface">
            Tên sự kiện
          </label>
          <input
            id="ev-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Vietnam AI & Product Summit 2026"
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ev-cat" className="font-label text-label-md text-on-surface">
            Danh mục
          </label>
          <select
            id="ev-cat"
            value={categoryId}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ev-loc" className="font-label text-label-md text-on-surface">
            Khu vực / Thành phố
          </label>
          <input
            id="ev-loc"
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="md:col-span-2 flex flex-col gap-1.5">
          <label htmlFor="ev-address" className="font-label text-label-md text-on-surface">
            Địa chỉ chi tiết
          </label>
          <input
            id="ev-address"
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ev-start" className="font-label text-label-md text-on-surface">
            Thời gian bắt đầu
          </label>
          <input
            id="ev-start"
            type="datetime-local"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-mono text-mono-md text-on-surface"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ev-end" className="font-label text-label-md text-on-surface">
            Thời gian kết thúc
          </label>
          <input
            id="ev-end"
            type="datetime-local"
            required
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-mono text-mono-md text-on-surface"
          />
        </div>

        <div className="md:col-span-2 flex flex-col gap-1.5">
          <label htmlFor="ev-banner" className="font-label text-label-md text-on-surface">
            Ảnh bìa sự kiện (URL)
          </label>
          <input
            id="ev-banner"
            type="url"
            value={bannerUrl}
            onChange={(e) => setBannerUrl(e.target.value)}
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface"
          />
        </div>

        <div className="md:col-span-2 flex flex-col gap-1.5">
          <label htmlFor="ev-desc" className="font-label text-label-md text-on-surface">
            Mô tả chi tiết sự kiện
          </label>
          <textarea
            id="ev-desc"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="px-3.5 py-2.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="border-t border-outline pt-6">
        <TicketTierFormList tiers={tiers} onChange={setTiers} />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-title-md">save</span>
          <span>{submitting ? 'Đang lưu...' : initialEvent ? 'Cập nhật sự kiện' : 'Phát hành sự kiện'}</span>
        </button>
      </div>
    </form>
  );
};
