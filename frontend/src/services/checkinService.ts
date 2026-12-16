import axiosClient from './axiosClient';
import { ApiResponse } from '@/types/auth.types';
import {
  CheckinLog,
  CheckinVerifyRequest,
  CheckinVerifyResponse,
} from '@/types/checkin.types';
import { MOCK_CHECKIN_LOGS } from '@/data/mockData';
import { STORAGE_KEYS } from '@/utils/constants';
import { ticketService } from './ticketService';

function loadLocalLogs(): CheckinLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOCK_CHECKIN_LOGS);
    return raw ? (JSON.parse(raw) as CheckinLog[]) : MOCK_CHECKIN_LOGS;
  } catch {
    return MOCK_CHECKIN_LOGS;
  }
}

function saveLocalLogs(logs: CheckinLog[]) {
  localStorage.setItem(STORAGE_KEYS.MOCK_CHECKIN_LOGS, JSON.stringify(logs));
}

export const checkinService = {
  async getEventCheckinLogs(eventId: number): Promise<CheckinLog[]> {
    try {
      const { data } = await axiosClient.get<ApiResponse<CheckinLog[]>>(
        `/organizer/events/${eventId}/checkin-logs`
      );
      return data.data;
    } catch {
      const all = loadLocalLogs();
      return all.filter((l) => l.eventId === eventId || eventId === 2);
    }
  },

  async verifyCheckin(payload: CheckinVerifyRequest): Promise<CheckinVerifyResponse> {
    try {
      const { data } = await axiosClient.post<ApiResponse<CheckinVerifyResponse>>(
        '/checkin/verify',
        payload
      );
      return data.data;
    } catch {
      const cleanCode = payload.code.trim().toUpperCase();
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

      const tickets = ticketService.getLocalTickets();
      const logs = loadLocalLogs();
      const matchedTicket = tickets.find(
        (t) =>
          t.ticketCode.toUpperCase() === cleanCode || t.qrToken.toUpperCase() === cleanCode
      );

      if (!matchedTicket) {
        const invalidLog: CheckinLog = {
          id: Date.now(),
          eventId: payload.eventId,
          attendeeName: 'Không xác định',
          ticketCode: cleanCode || 'TRỐNG',
          ticketTypeName: 'N/A',
          scannedTimeText: timeStr,
          scanMethod: payload.scanMethod,
          result: 'INVALID',
          message: 'Mã vé không tồn tại hoặc không thuộc sự kiện này.',
        };
        saveLocalLogs([invalidLog, ...logs]);
        return {
          result: 'INVALID',
          message: invalidLog.message,
          log: invalidLog,
        };
      }

      const alreadySucceededInLogs = logs.some(
        (l) => l.ticketCode.toUpperCase() === cleanCode && l.result === 'SUCCESS'
      );

      if (matchedTicket.status === 'CHECKED_IN' || alreadySucceededInLogs) {
        const dupLog: CheckinLog = {
          id: Date.now(),
          eventId: payload.eventId,
          attendeeName: matchedTicket.attendeeName,
          ticketCode: matchedTicket.ticketCode,
          ticketTypeName: matchedTicket.ticketTypeName,
          scannedTimeText: timeStr,
          scanMethod: payload.scanMethod,
          result: 'DUPLICATE',
          message: `Vé ${matchedTicket.ticketCode} đã được check-in trước đó!`,
        };
        saveLocalLogs([dupLog, ...logs]);
        return {
          result: 'DUPLICATE',
          message: dupLog.message,
          log: dupLog,
        };
      }

      // Cập nhật nguyên tử giả lập sang CHECKED_IN
      const updatedTickets = tickets.map((t) =>
        t.id === matchedTicket.id
          ? {
              ...t,
              status: 'CHECKED_IN' as const,
              gateHint: 'Đã xác thực',
              checkedInAt: now.toISOString(),
            }
          : t
      );
      localStorage.setItem(STORAGE_KEYS.MOCK_TICKETS, JSON.stringify(updatedTickets));

      const successLog: CheckinLog = {
        id: Date.now(),
        eventId: payload.eventId,
        attendeeName: matchedTicket.attendeeName,
        ticketCode: matchedTicket.ticketCode,
        ticketTypeName: matchedTicket.ticketTypeName,
        scannedTimeText: timeStr,
        scanMethod: payload.scanMethod,
        result: 'SUCCESS',
        message: `${matchedTicket.ticketCode} • ${matchedTicket.attendeeName} (${matchedTicket.ticketTypeName})`,
      };
      saveLocalLogs([successLog, ...logs]);
      return {
        result: 'SUCCESS',
        message: successLog.message,
        log: successLog,
      };
    }
  },
};
