package com.bbticket.service;

import com.bbticket.dto.response.TicketResponse;

import java.util.List;

public interface TicketService {

    List<TicketResponse> getMyTickets(Long userId);
}
