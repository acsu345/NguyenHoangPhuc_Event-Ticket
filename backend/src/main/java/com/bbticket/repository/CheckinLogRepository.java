package com.bbticket.repository;

import com.bbticket.entity.CheckinLog;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CheckinLogRepository extends JpaRepository<CheckinLog, Long> {

    @EntityGraph(attributePaths = {"ticket", "ticket.ticketType", "ticket.order", "event"})
    List<CheckinLog> findByEventIdOrderByScannedAtDesc(Long eventId);
}
