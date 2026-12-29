package com.bbticket.service;

import com.bbticket.dto.request.CheckinVerifyRequest;
import com.bbticket.dto.response.CheckinResponse;
import com.bbticket.entity.CheckinLog;
import com.bbticket.entity.Event;
import com.bbticket.entity.Order;
import com.bbticket.entity.Ticket;
import com.bbticket.entity.TicketType;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.CheckinResult;
import com.bbticket.entity.enums.OrderStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.ScanMethod;
import com.bbticket.entity.enums.TicketStatus;
import com.bbticket.repository.CheckinLogRepository;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.TicketRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.impl.CheckinServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CheckinServiceTest {

    @Mock
    private TicketRepository ticketRepository;

    @Mock
    private CheckinLogRepository checkinLogRepository;

    @Mock
    private EventRepository eventRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CheckinServiceImpl checkinService;

    private Event sampleEvent() {
        return Event.builder().id(2L).title("Vietnam AI Summit").build();
    }

    private User sampleStaff() {
        return User.builder().id(2L).fullName("Staff").role(Role.ORGANIZER).build();
    }

    private Ticket paidTicket(TicketStatus status) {
        Order order = Order.builder()
                .id(10L)
                .buyerName("Nguyễn Minh Anh")
                .status(OrderStatus.PAID)
                .build();
        TicketType tier = TicketType.builder().id(1L).name("VIP Lounge").build();
        return Ticket.builder()
                .id(100L)
                .order(order)
                .event(sampleEvent())
                .ticketType(tier)
                .ticketCode("1Z-8492-VIP")
                .qrToken("qr-1z-8492")
                .status(status)
                .build();
    }

    @Test
    void verifyCheckin_firstValidScan_returnsSuccess() {
        Event event = sampleEvent();
        User staff = sampleStaff();
        Ticket ticket = paidTicket(TicketStatus.VALID);

        when(eventRepository.findById(2L)).thenReturn(Optional.of(event));
        when(userRepository.findById(2L)).thenReturn(Optional.of(staff));
        when(ticketRepository.findByEventAndCode(2L, "1Z-8492-VIP")).thenReturn(Optional.of(ticket));
        when(ticketRepository.markCheckedInAtomically(eq(100L), any())).thenReturn(1);
        when(checkinLogRepository.save(any(CheckinLog.class))).thenAnswer(inv -> {
            CheckinLog l = inv.getArgument(0);
            l.setId(1L);
            return l;
        });

        CheckinResponse res = checkinService.verifyCheckin(
                2L,
                new CheckinVerifyRequest(2L, "1Z-8492-VIP", ScanMethod.CAMERA)
        );

        assertThat(res.getResult()).isEqualTo(CheckinResult.SUCCESS);
        assertThat(res.getLog().getTicketCode()).isEqualTo("1Z-8492-VIP");
    }

    @Test
    void verifyCheckin_secondScan_whenAtomicUpdateReturnsZero_returnsDuplicate() {
        Event event = sampleEvent();
        User staff = sampleStaff();
        Ticket ticket = paidTicket(TicketStatus.CHECKED_IN);

        when(eventRepository.findById(2L)).thenReturn(Optional.of(event));
        when(userRepository.findById(2L)).thenReturn(Optional.of(staff));
        when(ticketRepository.findByEventAndCode(2L, "1Z-8492-VIP")).thenReturn(Optional.of(ticket));
        when(ticketRepository.markCheckedInAtomically(eq(100L), any())).thenReturn(0);
        when(checkinLogRepository.save(any(CheckinLog.class))).thenAnswer(inv -> {
            CheckinLog l = inv.getArgument(0);
            l.setId(2L);
            return l;
        });

        CheckinResponse res = checkinService.verifyCheckin(
                2L,
                new CheckinVerifyRequest(2L, "1Z-8492-VIP", ScanMethod.MANUAL)
        );

        assertThat(res.getResult()).isEqualTo(CheckinResult.DUPLICATE);
        assertThat(res.getMessage()).contains("đã được check-in trước đó");
    }

    @Test
    void verifyCheckin_unknownCode_returnsInvalid() {
        Event event = sampleEvent();
        User staff = sampleStaff();

        when(eventRepository.findById(2L)).thenReturn(Optional.of(event));
        when(userRepository.findById(2L)).thenReturn(Optional.of(staff));
        when(ticketRepository.findByEventAndCode(2L, "INVALID-999")).thenReturn(Optional.empty());
        when(checkinLogRepository.save(any(CheckinLog.class))).thenAnswer(inv -> {
            CheckinLog l = inv.getArgument(0);
            l.setId(3L);
            return l;
        });

        CheckinResponse res = checkinService.verifyCheckin(
                2L,
                new CheckinVerifyRequest(2L, "INVALID-999", ScanMethod.MANUAL)
        );

        assertThat(res.getResult()).isEqualTo(CheckinResult.INVALID);
    }
}
