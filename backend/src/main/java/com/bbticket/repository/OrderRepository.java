package com.bbticket.repository;

import com.bbticket.entity.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @EntityGraph(attributePaths = {"event", "tickets", "tickets.ticketType"})
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

    @EntityGraph(attributePaths = {"event", "user", "tickets", "tickets.ticketType", "tickets.attendee"})
    Optional<Order> findWithDetailsById(Long id);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o "
            + "WHERE o.event.id = :eventId AND o.status = com.bbticket.entity.enums.OrderStatus.PAID")
    BigDecimal sumPaidRevenueByEventId(@Param("eventId") Long eventId);
}
