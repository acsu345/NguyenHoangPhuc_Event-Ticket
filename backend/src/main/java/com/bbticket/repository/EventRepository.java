package com.bbticket.repository;

import com.bbticket.entity.Event;
import com.bbticket.entity.enums.EventStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EventRepository extends JpaRepository<Event, Long> {

    @EntityGraph(attributePaths = {"organizer", "category", "ticketTypes"})
    List<Event> findByStatusOrderByStartTimeAsc(EventStatus status);

    @EntityGraph(attributePaths = {"organizer", "category", "ticketTypes"})
    List<Event> findByOrganizerIdOrderByCreatedAtDesc(Long organizerId);

    @EntityGraph(attributePaths = {"organizer", "category", "ticketTypes"})
    List<Event> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"organizer", "category", "ticketTypes"})
    Optional<Event> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"organizer", "category", "ticketTypes"})
    Optional<Event> findWithDetailsBySlug(String slug);
}
