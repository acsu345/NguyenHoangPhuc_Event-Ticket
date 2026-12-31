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
public class OrganizerStatsResponse {

    private Long eventId;
    private String eventTitle;
    private BigDecimal totalRevenue;
    private int ticketsSold;
    private int ticketsTotal;
    private long checkedInCount;
    private double checkinRatePercent;
    private List<TierStat> tierStats;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TierStat {
        private Long ticketTypeId;
        private String name;
        private BigDecimal price;
        private int sold;
        private int total;
        private int remaining;
    }
}
