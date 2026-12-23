package com.bbticket.repository;

import com.bbticket.entity.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @EntityGraph(attributePaths = {"event", "tickets", "tickets.ticketType"})
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

    @EntityGraph(attributePaths = {"event", "user", "tickets", "tickets.ticketType", "tickets.attendee"})
    Optional<Order> findWithDetailsById(Long id);
}
