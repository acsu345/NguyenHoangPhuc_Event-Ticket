import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/auth.types';
import { SurveyItem, SurveyRequest } from '@/types/ai.types';
import { MOCK_SURVEYS } from '@/data/mockData';
import { STORAGE_KEYS } from '@/utils/constants';

function loadSurveys(): SurveyItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_SURVEYS);
    return raw ? (JSON.parse(raw) as SurveyItem[]) : MOCK_SURVEYS;
  } catch {
    return MOCK_SURVEYS;
  }
}

export const surveyService = {
  async submitSurvey(payload: SurveyRequest, userName: string): Promise<SurveyItem> {
    try {
      const { data } = await axiosClient.post<ApiResponse<SurveyItem>>('/surveys', payload);
      return data.data;
    } catch {
      const existing = loadSurveys();
      const item: SurveyItem = {
        id: Date.now(),
        eventId: payload.eventId,
        userName,
        rating: payload.rating,
        comment: payload.comment,
        submittedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEYS.MOCK_SURVEYS, JSON.stringify([item, ...existing]));
      return item;
    }
  },

  async getEventSurveys(eventId: number): Promise<SurveyItem[]> {
    try {
      const { data } = await axiosClient.get<ApiResponse<SurveyItem[]>>(
        `/surveys/event/${eventId}`
      );
      return data.data;
    } catch {
      return loadSurveys().filter((s) => s.eventId === eventId);
    }
  },
};
