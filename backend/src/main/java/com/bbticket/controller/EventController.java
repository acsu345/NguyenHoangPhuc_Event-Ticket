package com.bbticket.controller;

import com.bbticket.dto.response.ApiResponse;
import com.bbticket.dto.response.EventResponse;
import com.bbticket.service.EventService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
@Tag(name = "Public Events", description = "Khám phá, tìm kiếm, lọc sự kiện và xem hạng vé")
public class EventController {

    private final EventService eventService;

    @GetMapping
    @Operation(summary = "Danh sách sự kiện công khai kèm bộ lọc từ khóa, danh mục, địa điểm, thời gian, mức giá")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getPublicEvents(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String categorySlug,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String priceType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime toDate,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice
    ) {
        List<EventResponse> events = eventService.searchPublicEvents(
                keyword, categorySlug, categoryId, location, priceType, fromDate, toDate, minPrice, maxPrice
        );
        return ResponseEntity.ok(ApiResponse.ok(events));
    }

    @GetMapping("/{idOrSlug}")
    @Operation(summary = "Chi tiết sự kiện công khai và danh sách các hạng vé")
    public ResponseEntity<ApiResponse<EventResponse>> getEventDetail(@PathVariable String idOrSlug) {
        return ResponseEntity.ok(ApiResponse.ok(eventService.getPublicEventDetail(idOrSlug)));
    }
}
