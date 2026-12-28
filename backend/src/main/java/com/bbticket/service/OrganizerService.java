package com.bbticket.service;

import com.bbticket.dto.request.EventRequest;
import com.bbticket.dto.response.EventResponse;

import java.util.List;

public interface OrganizerService {

    List<EventResponse> getOrganizerEvents(Long organizerId);

    EventResponse createEvent(Long organizerId, EventRequest request);

    EventResponse updateEvent(Long organizerId, Long eventId, EventRequest request);
}
