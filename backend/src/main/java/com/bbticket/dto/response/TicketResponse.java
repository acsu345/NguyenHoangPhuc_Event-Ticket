package com.bbticket.dto.response;

import com.bbticket.entity.Ticket;
import com.bbticket.entity.enums.TicketStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketResponse {

    private static final DateTimeFormatter DATE_TIME_FMT = DateTimeFormatter.ofPattern("dd/MM • HH:mm");

    private Long id;
    private Long orderId;
    private Long eventId;
    private String eventTitle;
    private String eventDateText;
    private String eventLocation;
    private String ticketTypeName;
    private String attendeeName;
    private String ticketCode;
    private String qrToken;
    private TicketStatus status;
    private String gateHint;
    private LocalDateTime checkedInAt;
    private LocalDateTime createdAt;

    public static TicketResponse from(Ticket ticket) {
        String dateText = ticket.getEvent().getStartTime() != null
                ? ticket.getEvent().getStartTime().format(DATE_TIME_FMT)
                : "";
        String hint = ticket.getStatus() == TicketStatus.CHECKED_IN
                ? "Đã xác thực"
                : "Quét tại cổng A";

        return TicketResponse.builder()
                .id(ticket.getId())
                .orderId(ticket.getOrder().getId())
                .eventId(ticket.getEvent().getId())
                .eventTitle(ticket.getEvent().getTitle())
                .eventDateText(dateText)
                .eventLocation(ticket.getEvent().getLocation())
                .ticketTypeName(ticket.getTicketType().getName())
                .attendeeName(ticket.getOrder().getBuyerName())
                .ticketCode(ticket.getTicketCode())
                .qrToken(ticket.getQrToken())
                .status(ticket.getStatus())
                .gateHint(hint)
                .checkedInAt(ticket.getCheckedInAt())
                .createdAt(ticket.getCreatedAt())
                .build();
    }
}
