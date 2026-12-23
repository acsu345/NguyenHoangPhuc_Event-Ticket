package com.bbticket.service.impl;

import com.bbticket.dto.response.TicketResponse;
import com.bbticket.entity.enums.OrderStatus;
import com.bbticket.repository.TicketRepository;
import com.bbticket.service.TicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TicketServiceImpl implements TicketService {

    private final TicketRepository ticketRepository;

    @Override
    @Transactional(readOnly = true)
    public List<TicketResponse> getMyTickets(Long userId) {
        return ticketRepository.findByAttendeeIdAndOrderStatusOrderByCreatedAtDesc(userId, OrderStatus.PAID)
                .stream()
                .map(TicketResponse::from)
                .toList();
    }
}
