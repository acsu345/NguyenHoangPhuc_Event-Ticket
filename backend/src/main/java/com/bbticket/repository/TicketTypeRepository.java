package com.bbticket.repository;

import com.bbticket.entity.TicketType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TicketTypeRepository extends JpaRepository<TicketType, Long> {

    List<TicketType> findByEventIdOrderByPriceAsc(Long eventId);

    /**
     * Trừ tồn kho nguyên tử (atomic conditional update) để chống bán quá số lượng vé (overselling).
     */
    @Modifying
    @Query("UPDATE TicketType t SET t.remainingQuantity = t.remainingQuantity - :qty "
            + "WHERE t.id = :id AND t.remainingQuantity >= :qty")
    int decrementRemainingQuantity(@Param("id") Long id, @Param("qty") int qty);
}
