export type ScanMethod = 'CAMERA' | 'MANUAL';
export type CheckinResult = 'SUCCESS' | 'DUPLICATE' | 'INVALID';

export interface CheckinVerifyRequest {
  eventId: number;
  code: string;
  scanMethod: ScanMethod;
}

export interface CheckinLog {
  id: number;
  eventId: number;
  attendeeName: string;
  ticketCode: string;
  ticketTypeName: string;
  scannedTimeText: string;
  scanMethod: ScanMethod;
  result: CheckinResult;
  message: string;
}

export interface CheckinVerifyResponse {
  result: CheckinResult;
  message: string;
  log: CheckinLog;
}
