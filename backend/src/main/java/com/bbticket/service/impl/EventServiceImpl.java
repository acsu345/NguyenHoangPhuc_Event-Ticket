package com.bbticket.service.impl;

import com.bbticket.dto.response.EventResponse;
import com.bbticket.entity.Event;
import com.bbticket.entity.TicketType;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.exception.ResourceNotFoundException;
import com.bbticket.repository.EventRepository;
import com.bbticket.service.EventService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;

    @Override
    @Transactional(readOnly = true)
    public List<EventResponse> searchPublicEvents(
            String keyword,
            String categorySlug,
            Long categoryId,
            String location,
            String priceType,
            LocalDateTime fromDate,
            LocalDateTime toDate,
            BigDecimal minPrice,
            BigDecimal maxPrice
    ) {
        List<Event> approved = eventRepository.findByStatusOrderByStartTimeAsc(EventStatus.APPROVED);

        return approved.stream()
                .filter(ev -> matchesKeyword(ev, keyword))
                .filter(ev -> matchesCategory(ev, categorySlug, categoryId))
                .filter(ev -> matchesLocation(ev, location))
                .filter(ev -> matchesDateRange(ev, fromDate, toDate))
                .filter(ev -> matchesPrice(ev, priceType, minPrice, maxPrice))
                .map(EventResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public EventResponse getPublicEventDetail(String idOrSlug) {
        Optional<Event> found = isNumeric(idOrSlug)
                ? eventRepository.findWithDetailsById(Long.parseLong(idOrSlug))
                : eventRepository.findWithDetailsBySlug(idOrSlug);

        Event event = found.filter(e -> e.getStatus() == EventStatus.APPROVED)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện"));

        return EventResponse.from(event);
    }

    private boolean matchesKeyword(Event ev, String keyword) {
        if (!StringUtils.hasText(keyword)) {
            return true;
        }
        String kw = keyword.trim().toLowerCase();
        return ev.getTitle().toLowerCase().contains(kw)
                || ev.getLocation().toLowerCase().contains(kw)
                || ev.getCategory().getName().toLowerCase().contains(kw)
                || ev.getDescription().toLowerCase().contains(kw);
    }

    private boolean matchesCategory(Event ev, String categorySlug, Long categoryId) {
        if (categoryId != null) {
            return ev.getCategory().getId().equals(categoryId);
        }
        if (StringUtils.hasText(categorySlug) && !"all".equalsIgnoreCase(categorySlug)) {
            return ev.getCategory().getSlug().equalsIgnoreCase(categorySlug.trim());
        }
        return true;
    }

    private boolean matchesLocation(Event ev, String location) {
        if (!StringUtils.hasText(location) || "ALL".equalsIgnoreCase(location)) {
            return true;
        }
        String loc = location.trim().toLowerCase();
        return ev.getLocation().toLowerCase().contains(loc)
                || ev.getAddress().toLowerCase().contains(loc);
    }

    private boolean matchesDateRange(Event ev, LocalDateTime fromDate, LocalDateTime toDate) {
        if (fromDate != null && ev.getStartTime().isBefore(fromDate)) {
            return false;
        }
        if (toDate != null && ev.getStartTime().isAfter(toDate)) {
            return false;
        }
        return true;
    }

    private boolean matchesPrice(Event ev, String priceType, BigDecimal minPrice, BigDecimal maxPrice) {
        List<TicketType> tiers = ev.getTicketTypes();
        if (tiers == null || tiers.isEmpty()) {
            return minPrice == null && maxPrice == null;
        }
        if ("FREE".equalsIgnoreCase(priceType)) {
            return tiers.stream().anyMatch(t -> t.getPrice().compareTo(BigDecimal.ZERO) == 0);
        }
        if ("PAID".equalsIgnoreCase(priceType)) {
            return tiers.stream().allMatch(t -> t.getPrice().compareTo(BigDecimal.ZERO) > 0);
        }
        BigDecimal lowest = tiers.stream()
                .map(TicketType::getPrice)
                .min(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        if (minPrice != null && lowest.compareTo(minPrice) < 0) {
            return false;
        }
        if (maxPrice != null && lowest.compareTo(maxPrice) > 0) {
            return false;
        }
        return true;
    }

    private boolean isNumeric(String val) {
        if (!StringUtils.hasText(val)) {
            return false;
        }
        for (int i = 0; i < val.length(); i++) {
            if (!Character.isDigit(val.charAt(i))) {
                return false;
            }
        }
        return true;
    }
}
