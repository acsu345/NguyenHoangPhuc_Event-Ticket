import React, { useState } from 'react';
import { EmailPurpose, EmailTone } from '@/types/ai.types';
import { aiService } from '@/services/aiService';

interface InvitationEmailComposerProps {
  eventId?: number;
}

const GUEST_SEGMENTS = [
  { id: 'vip', label: 'Khách VIP đã tham dự (142)', value: 'Khách VIP đã tham dự' },
  { id: 'tech', label: 'Quan tâm Công nghệ (480)', value: 'Người quan tâm Công nghệ' },
  { id: 'early', label: 'Khách Early Bird (215)', value: 'Khách mua vé Early Bird' },
];

const TONES: EmailTone[] = ['Thân thiện', 'Trang trọng', 'Sôi nổi'];

export const InvitationEmailComposer: React.FC<InvitationEmailComposerProps> = ({
  eventId = 2,
}) => {
  const [purpose, setPurpose] = useState<EmailPurpose>('INVITATION');
  const [segment, setSegment] = useState(GUEST_SEGMENTS[0].value);
  const [tone, setTone] = useState<EmailTone>('Thân thiện');
  const [recipientName, setRecipientName] = useState('Minh Anh');
  const [subject, setSubject] = useState('Lời mời đặc biệt từ 1Zone dành cho Minh Anh');
  const [body, setBody] = useState(
    `Chào Minh Anh,\nLà khách mời VIP từng đồng hành cùng 1Zone, chúng tôi trân trọng dành riêng cho bạn mã ưu đãi 25% khi đặt vé tham dự Vietnam AI & Product Summit 2026 tại GEM Center.\nNhận vé QR ưu tiên ngay trong 1 chạm — hẹn gặp bạn tại hàng ghế đầu!`
  );
  const [usedFallback, setUsedFallback] = useState<boolean | undefined>(undefined);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState('');

  const handleGenerate = async (
    nextSegment: string,
    nextTone: EmailTone,
    nextPurpose: EmailPurpose = purpose,
    nextName: string = recipientName
  ) => {
    setGenerating(true);
    try {
      const res = await aiService.composeInvitationEmail({
        eventId,
        guestSegment: nextSegment,
        tone: nextTone,
        recipientName: nextName,
        purpose: nextPurpose,
      });
      setSubject(res.subject);
      setBody(res.body);
      setUsedFallback(res.usedFallback);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(`Tiêu đề: ${subject}\n\n${body}`);
    setNotice('Đã sao chép tiêu đề & nội dung email vào bộ nhớ tạm!');
    setTimeout(() => setNotice(''), 3000);
  };

  return (
    <article className="bg-surface-card border border-outline rounded-lg p-6 shadow-sm flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              auto_awesome
            </span>
          </span>
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">AI Soạn Email Mời</h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Tạo thư mời hoặc nhắc lịch cá nhân hóa bằng Gemini 2.5 Flash.
            </p>
          </div>
        </div>
        {usedFallback !== undefined && (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
              usedFallback
                ? 'bg-surface-muted text-on-surface-muted'
                : 'bg-success-container text-on-success-container'
            }`}
          >
            {usedFallback ? 'Mẫu ngữ cảnh' : 'Gemini 2.5 Flash'}
          </span>
        )}
      </header>

      {/* Purpose & Recipient Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-muted">Mục đích email</span>
          <div className="grid grid-cols-2 gap-1.5 bg-surface p-1 rounded-md border border-outline">
            <button
              type="button"
              onClick={() => {
                setPurpose('INVITATION');
                handleGenerate(segment, tone, 'INVITATION', recipientName);
              }}
              className={`px-2.5 py-1.5 rounded font-label text-label-sm transition-colors ${
                purpose === 'INVITATION'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Thư mời
            </button>
            <button
              type="button"
              onClick={() => {
                setPurpose('REMINDER');
                handleGenerate(segment, tone, 'REMINDER', recipientName);
              }}
              className={`px-2.5 py-1.5 rounded font-label text-label-sm transition-colors ${
                purpose === 'REMINDER'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Nhắc lịch
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="ai-recipient-name" className="font-label text-label-sm text-on-surface-muted">
            Tên khách mời (cá nhân hóa)
          </label>
          <input
            id="ai-recipient-name"
            type="text"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="VD: Minh Anh"
            className="px-3 py-1.5 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Guest Segment Selection */}
      <div className="flex flex-col gap-2">
        <span className="font-label text-label-md text-on-surface">1. Chọn nhóm / vai trò khách mời</span>
        <div className="flex flex-wrap gap-2">
          {GUEST_SEGMENTS.map((seg) => {
            const active = segment === seg.value;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => {
                  setSegment(seg.value);
                  handleGenerate(seg.value, tone);
                }}
                className={`inline-flex items-center px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors duration-state-change ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface border-outline hover:bg-surface-muted'
                }`}
              >
                {seg.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tone Selection */}
      <div className="flex flex-col gap-2">
        <span className="font-label text-label-md text-on-surface">2. Giọng điệu</span>
        <div className="grid grid-cols-3 gap-2">
          {TONES.map((t) => {
            const active = tone === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTone(t);
                  handleGenerate(segment, t);
                }}
                className={`px-3 py-2 rounded-md border font-label text-label-md transition-colors duration-state-change ${
                  active
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline bg-surface text-on-surface hover:bg-surface-muted'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editable Subject & Preview */}
      <div className="flex flex-col gap-2">
        <label htmlFor="ai-email-subject" className="font-label text-label-md text-on-surface">
          Tiêu đề gợi ý
        </label>
        <input
          id="ai-email-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3.5 py-2 rounded-md bg-surface border border-outline font-label text-label-md text-on-surface focus:outline-none focus:border-primary"
        />

        <label htmlFor="ai-email-preview" className="font-label text-label-md text-on-surface mt-1">
          3. Xem trước &amp; chỉnh sửa nội dung
        </label>
        <textarea
          id="ai-email-preview"
          rows={6}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full p-4 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </div>

      {notice && (
        <div className="p-3 rounded-md bg-success-container text-on-success-container font-label text-label-sm">
          {notice}
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-end gap-3 pt-1">
        <button
          type="button"
          disabled={generating}
          onClick={() => handleGenerate(segment, tone, purpose, recipientName)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-surface-card text-on-surface border border-outline font-label text-label-md hover:bg-surface-muted disabled:opacity-60 transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            refresh
          </span>
          <span>{generating ? 'AI đang soạn...' : 'Viết lại bằng AI'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            content_copy
          </span>
          <span>Sao chép nhanh</span>
        </button>
      </footer>
    </article>
  );
};
