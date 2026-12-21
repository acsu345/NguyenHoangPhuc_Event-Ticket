package com.bbticket.dto.response;

import com.bbticket.entity.Event;
import com.bbticket.entity.enums.EventStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EventResponse {

    private Long id;
    private Long organizerId;
    private String organizerName;
    private Long categoryId;
    private String categoryName;
    private String categorySlug;
    private String title;
    private String slug;
    private String description;
    private String bannerUrl;
    private String location;
    private String address;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private EventStatus status;
    private List<TicketTypeResponse> ticketTypes;

    public static EventResponse from(Event event) {
        List<TicketTypeResponse> tiers = event.getTicketTypes() == null
                ? List.of()
                : event.getTicketTypes().stream().map(TicketTypeResponse::from).toList();

        return EventResponse.builder()
                .id(event.getId())
                .organizerId(event.getOrganizer().getId())
                .organizerName(event.getOrganizer().getFullName())
                .categoryId(event.getCategory().getId())
                .categoryName(event.getCategory().getName())
                .categorySlug(event.getCategory().getSlug())
                .title(event.getTitle())
                .slug(event.getSlug())
                .description(event.getDescription())
                .bannerUrl(event.getBannerUrl())
                .location(event.getLocation())
                .address(event.getAddress())
                .startTime(event.getStartTime())
                .endTime(event.getEndTime())
                .status(event.getStatus())
                .ticketTypes(tiers)
                .build();
    }
}
