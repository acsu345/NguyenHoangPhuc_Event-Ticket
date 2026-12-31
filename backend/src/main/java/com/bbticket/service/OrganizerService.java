package com.bbticket.service;

import com.bbticket.dto.request.EventRequest;
import com.bbticket.dto.response.EventResponse;
import com.bbticket.dto.response.OrganizerDashboardResponse;
import com.bbticket.dto.response.OrganizerStatsResponse;

import java.util.List;

public interface OrganizerService {

    List<EventResponse> getOrganizerEvents(Long organizerId);

    EventResponse createEvent(Long organizerId, EventRequest request);

    EventResponse updateEvent(Long organizerId, Long eventId, EventRequest request);

    OrganizerStatsResponse getEventStats(Long organizerId, Long eventId);

    OrganizerDashboardResponse getOrganizerDashboard(Long organizerId);
}
