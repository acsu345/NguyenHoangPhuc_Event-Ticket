package com.bbticket.repository;

import com.bbticket.entity.Ticket;
import com.bbticket.entity.enums.OrderStatus;
import com.bbticket.entity.enums.TicketStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @EntityGraph(attributePaths = {"event", "ticketType", "attendee", "order"})
    List<Ticket> findByAttendeeIdAndOrderStatusOrderByCreatedAtDesc(Long attendeeId, OrderStatus orderStatus);

    @EntityGraph(attributePaths = {"event", "ticketType", "attendee", "order"})
    @Query("SELECT t FROM Ticket t WHERE t.event.id = :eventId AND (UPPER(t.qrToken) = UPPER(:code) OR UPPER(t.ticketCode) = UPPER(:code))")
    Optional<Ticket> findByEventAndCode(@Param("eventId") Long eventId, @Param("code") String code);

    /**
     * Cập nhật nguyên tử trạng thái vé sang CHECKED_IN để chống quét trùng lặp khi kiểm soát cổng đồng thời.
     */
    @Modifying
    @Query("UPDATE Ticket t SET t.status = com.bbticket.entity.enums.TicketStatus.CHECKED_IN, t.checkedInAt = :now "
            + "WHERE t.id = :ticketId AND t.status = com.bbticket.entity.enums.TicketStatus.VALID")
    int markCheckedInAtomically(@Param("ticketId") Long ticketId, @Param("now") LocalDateTime now);

    long countByEventId(Long eventId);

    long countByEventIdAndStatus(Long eventId, TicketStatus status);
}
