package com.bbticket.dto.request;

import com.bbticket.entity.enums.ScanMethod;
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
public class CheckinVerifyRequest {

    @NotNull(message = "Sự kiện không được để trống")
    private Long eventId;

    @NotBlank(message = "Mã vé hoặc mã QR không được để trống")
    private String code;

    @Builder.Default
    private ScanMethod scanMethod = ScanMethod.MANUAL;
}
