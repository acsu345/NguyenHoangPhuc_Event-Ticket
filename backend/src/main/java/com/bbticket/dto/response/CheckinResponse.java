package com.bbticket.dto.response;

import com.bbticket.entity.CheckinLog;
import com.bbticket.entity.enums.CheckinResult;
import com.bbticket.entity.enums.ScanMethod;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.format.DateTimeFormatter;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckinResponse {

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm:ss");

    private CheckinResult result;
    private String message;
    private CheckinLogItem log;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CheckinLogItem {

        private Long id;
        private Long eventId;
        private String attendeeName;
        private String ticketCode;
        private String ticketTypeName;
        private String scannedTimeText;
        private ScanMethod scanMethod;
        private CheckinResult result;
        private String message;

        public static CheckinLogItem from(CheckinLog entity) {
            String attendee = entity.getTicket() != null
                    ? entity.getTicket().getOrder().getBuyerName()
                    : "Không xác định";
            String code = entity.getTicket() != null
                    ? entity.getTicket().getTicketCode()
                    : entity.getInputCode();
            String tier = entity.getTicket() != null
                    ? entity.getTicket().getTicketType().getName()
                    : "N/A";
            String timeText = entity.getScannedAt() != null
                    ? entity.getScannedAt().format(TIME_FMT)
                    : "";

            return CheckinLogItem.builder()
                    .id(entity.getId())
                    .eventId(entity.getEvent().getId())
                    .attendeeName(attendee)
                    .ticketCode(code)
                    .ticketTypeName(tier)
                    .scannedTimeText(timeText)
                    .scanMethod(entity.getScanMethod())
                    .result(entity.getResult())
                    .message(entity.getNote())
                    .build();
        }
    }
}
