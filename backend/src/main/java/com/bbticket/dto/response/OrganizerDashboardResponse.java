package com.bbticket.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizerDashboardResponse {

    private DashboardStats stats;
    private List<EventRow> rows;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DashboardStats {
        private BigDecimal totalRevenue;
        private double revenueTrendPercent;
        private int ticketsSold;
        private int ticketsTotal;
        private double checkinRatePercent;
        private double avgCheckinSeconds;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EventRow {
        private Long id;
        private String title;
        private String dateText;
        private int ticketsSold;
        private int ticketsTotal;
        private BigDecimal revenue;
        private String statusLabel;
        private String statusTone;
    }
}
