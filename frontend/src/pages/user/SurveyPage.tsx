import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { EventItem } from '@/types/event.types';
import { eventService } from '@/services/eventService';
import { surveyService } from '@/services/surveyService';

export const SurveyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    eventService.getEventById(id || '2').then((ev) => setEvent(ev || null));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setErrorMsg('Vui lòng nhập nội dung góp ý trước khi gửi.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      await surveyService.submitSurvey(
        { eventId: Number(id || 2), rating, comment: comment.trim() },
        user?.fullName || 'Khách tham dự'
      );
      setSubmitted(true);
    } catch {
      setErrorMsg('Không thể gửi đánh giá lúc này, vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl w-full mx-auto flex flex-col gap-6">
      <Link
        to="/my-tickets"
        className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary"
      >
        <span className="material-symbols-outlined text-title-md">arrow_back</span>
        <span>Quay lại Vé của tôi</span>
      </Link>

      <div className="bg-surface-card border border-outline rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
        <header className="flex flex-col gap-1.5">
          <span className="inline-flex self-start items-center px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            Khảo sát sau sự kiện
          </span>
          <h1 className="font-display text-headline-lg text-on-surface">
            Đánh giá trải nghiệm của bạn
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            {event?.title || 'Sự kiện 1Zone'} — Ý kiến của bạn được Trợ lý AI tổng hợp giúp Ban tổ chức cải thiện chất lượng.
          </p>
        </header>

        {submitted ? (
          <div className="p-6 rounded-xl bg-success-container text-on-success-container flex flex-col items-center text-center gap-3">
            <span className="material-symbols-outlined text-display-lg">task_alt</span>
            <h2 className="font-headline text-title-lg">Cảm ơn bạn đã gửi đánh giá!</h2>
            <p className="font-body text-body-md">
              Phản hồi của bạn đã được ghi nhận vào báo cáo tổng hợp AI cho Ban tổ chức.
            </p>
            <Link
              to="/"
              className="mt-2 px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"
            >
              Về trang chủ
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface">
                1. Mức độ hài lòng tổng thể ({rating}/5)
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`w-11 h-11 rounded-md border flex items-center justify-center transition-colors ${
                      star <= rating
                        ? 'bg-warning-container border-warning text-on-warning-container'
                        : 'bg-surface border-outline text-on-surface-muted'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-lg">star</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="survey-comment" className="font-label text-label-md text-on-surface">
                2. Chia sẻ điểm ấn tượng hoặc góp ý cải thiện
              </label>
              <textarea
                id="survey-comment"
                required
                rows={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ví dụ: Check-in QR nhanh dưới 2 giây, âm thanh tốt, mong có thêm chỉ dẫn bãi giữ xe..."
                className="w-full p-4 rounded-md bg-surface border border-outline font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-md bg-error-container text-on-error-container font-label text-label-md">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover disabled:opacity-60"
            >
              <span>{submitting ? 'Đang gửi đánh giá...' : 'Gửi đánh giá'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
