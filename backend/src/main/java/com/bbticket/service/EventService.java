package com.bbticket.service;

import com.bbticket.dto.response.EventResponse;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface EventService {

    List<EventResponse> searchPublicEvents(
            String keyword,
            String categorySlug,
            Long categoryId,
            String location,
            String priceType,
            LocalDateTime fromDate,
            LocalDateTime toDate,
            BigDecimal minPrice,
            BigDecimal maxPrice
    );

    EventResponse getPublicEventDetail(String idOrSlug);
}
