package com.bbticket.service.impl;

import com.bbticket.dto.request.CheckinVerifyRequest;
import com.bbticket.dto.response.CheckinResponse;
import com.bbticket.entity.CheckinLog;
import com.bbticket.entity.Event;
import com.bbticket.entity.Ticket;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.CheckinResult;
import com.bbticket.entity.enums.OrderStatus;
import com.bbticket.entity.enums.ScanMethod;
import com.bbticket.exception.ResourceNotFoundException;
import com.bbticket.repository.CheckinLogRepository;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.TicketRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.CheckinService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CheckinServiceImpl implements CheckinService {

    private final TicketRepository ticketRepository;
    private final CheckinLogRepository checkinLogRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public CheckinResponse verifyCheckin(Long staffId, CheckinVerifyRequest request) {
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện"));

        User staff = userRepository.findById(staffId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân sự kiểm soát cổng"));

        String cleanCode = request.getCode().trim();
        ScanMethod method = request.getScanMethod() != null ? request.getScanMethod() : ScanMethod.MANUAL;
        LocalDateTime now = LocalDateTime.now();

        Optional<Ticket> ticketOpt = ticketRepository.findByEventAndCode(event.getId(), cleanCode);
        if (ticketOpt.isEmpty() || ticketOpt.get().getOrder().getStatus() != OrderStatus.PAID) {
            CheckinLog invalidLog = checkinLogRepository.save(CheckinLog.builder()
                    .ticket(null)
                    .event(event)
                    .staff(staff)
                    .inputCode(cleanCode)
                    .scanMethod(method)
                    .result(CheckinResult.INVALID)
                    .note("Mã vé không tồn tại, chưa thanh toán hoặc không thuộc sự kiện này.")
                    .scannedAt(now)
                    .build());

            return CheckinResponse.builder()
                    .result(CheckinResult.INVALID)
                    .message(invalidLog.getNote())
                    .log(CheckinResponse.CheckinLogItem.from(invalidLog))
                    .build();
        }

        Ticket ticket = ticketOpt.get();
        int updatedRows = ticketRepository.markCheckedInAtomically(ticket.getId(), now);

        if (updatedRows == 0) {
            String dupMessage = "Vé " + ticket.getTicketCode() + " đã được check-in trước đó!";
            CheckinLog dupLog = checkinLogRepository.save(CheckinLog.builder()
                    .ticket(ticket)
                    .event(event)
                    .staff(staff)
                    .inputCode(cleanCode)
                    .scanMethod(method)
                    .result(CheckinResult.DUPLICATE)
                    .note(dupMessage)
                    .scannedAt(now)
                    .build());

            return CheckinResponse.builder()
                    .result(CheckinResult.DUPLICATE)
                    .message(dupMessage)
                    .log(CheckinResponse.CheckinLogItem.from(dupLog))
                    .build();
        }

        String successMessage = ticket.getTicketCode() + " • "
                + ticket.getOrder().getBuyerName() + " (" + ticket.getTicketType().getName() + ")";
        CheckinLog successLog = checkinLogRepository.save(CheckinLog.builder()
                .ticket(ticket)
                .event(event)
                .staff(staff)
                .inputCode(cleanCode)
                .scanMethod(method)
                .result(CheckinResult.SUCCESS)
                .note(successMessage)
                .scannedAt(now)
                .build());

        return CheckinResponse.builder()
                .result(CheckinResult.SUCCESS)
                .message(successMessage)
                .log(CheckinResponse.CheckinLogItem.from(successLog))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CheckinResponse.CheckinLogItem> getEventCheckinLogs(Long eventId) {
        return checkinLogRepository.findByEventIdOrderByScannedAtDesc(eventId)
                .stream()
                .map(CheckinResponse.CheckinLogItem::from)
                .toList();
    }
}
