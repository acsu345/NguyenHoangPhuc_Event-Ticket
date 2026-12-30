package com.bbticket.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiEmailRequest {

    @NotNull(message = "Sự kiện không được để trống")
    private Long eventId;

    @NotBlank(message = "Nhóm/vai trò khách mời không được để trống")
    private String guestSegment;

    @NotBlank(message = "Giọng điệu không được để trống")
    private String tone;

    private String recipientName;

    @Builder.Default
    private String purpose = "INVITATION";
}
