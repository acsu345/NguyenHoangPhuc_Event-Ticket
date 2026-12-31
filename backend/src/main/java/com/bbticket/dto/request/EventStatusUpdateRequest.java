package com.bbticket.dto.request;

import com.bbticket.entity.enums.EventStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventStatusUpdateRequest {

    @NotNull(message = "Vui lòng chọn trạng thái sự kiện")
    private EventStatus status;
}
