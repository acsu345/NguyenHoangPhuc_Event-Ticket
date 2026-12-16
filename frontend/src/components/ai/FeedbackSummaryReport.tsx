import React, { useEffect, useState } from 'react';
import { AiFeedbackSummaryResponse } from '@/types/ai.types';
import { aiService } from '@/services/aiService';

interface FeedbackSummaryReportProps {
  eventId?: number;
}

export const FeedbackSummaryReport: React.FC<FeedbackSummaryReportProps> = ({ eventId = 2 }) => {
  const [summary, setSummary] = useState<AiFeedbackSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const res = await aiService.summarizeEventFeedback(eventId);
      setSummary(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, [eventId]);

  return (
    <article className="bg-surface-card border border-outline rounded-lg p-6 shadow-sm flex flex-col gap-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-md bg-success-container text-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              insights
            </span>
          </span>
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">AI Tóm tắt Khảo sát</h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Phân tích từ {summary?.totalResponses || 386} phản hồi sau sự kiện gần nhất.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={loadSummary}
          className="px-3 py-1.5 rounded-md bg-surface border border-outline font-label text-label-sm text-on-surface hover:bg-surface-muted disabled:opacity-50"
        >
          {loading ? 'Đang phân tích...' : 'Phân tích lại'}
        </button>
      </header>

      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Block 1: Điểm hài lòng */}
          <div className="p-4 rounded-md bg-surface border border-outline flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-muted">Điểm hài lòng</span>
              <span className="material-symbols-outlined text-warning text-title-md" aria-hidden="true">
                star
              </span>
            </div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {String(summary.averageRating).replace('.', ',')} / 5,0
            </p>
            <p className="font-body text-body-md text-on-success-container">
              {summary.returnRatePercent}% khách sẵn sàng quay lại
            </p>
          </div>

          {/* Block 2: Điểm nổi bật */}
          <div className="p-4 rounded-md bg-surface border border-outline flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-muted">Điểm nổi bật</span>
              <span className="material-symbols-outlined text-success text-title-md" aria-hidden="true">
                thumb_up
              </span>
            </div>
            <ul className="flex flex-col gap-1.5 font-body text-body-md text-on-surface">
              {summary.highlights.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>

          {/* Block 3: Vấn đề cần cải thiện */}
          <div className="p-4 rounded-md bg-surface border border-outline flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-muted">
                Vấn đề cần cải thiện
              </span>
              <span
                className="material-symbols-outlined text-coral-accent text-title-md"
                aria-hidden="true"
              >
                report_problem
              </span>
            </div>
            <ul className="flex flex-col gap-1.5 font-body text-body-md text-on-surface">
              {summary.improvements.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>

          {/* Block 4: Đề xuất từ AI */}
          <div className="p-4 rounded-md bg-primary-container border border-outline flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-primary-container">
                Đề xuất từ AI
              </span>
              <span
                className="material-symbols-outlined text-on-primary-container text-title-md"
                aria-hidden="true"
              >
                lightbulb
              </span>
            </div>
            <ul className="flex flex-col gap-1.5 font-body text-body-md text-on-primary-container">
              {summary.recommendations.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </article>
  );
};
