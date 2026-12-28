package com.bbticket.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TicketTypeRequest {

    private Long id;

    @NotBlank(message = "Tên hạng vé không được để trống")
    @Size(max = 100)
    private String name;

    @Size(max = 255)
    private String description;

    @NotNull(message = "Giá vé không được để trống")
    @DecimalMin(value = "0.0", message = "Giá vé không được âm")
    private BigDecimal price;

    @NotNull(message = "Tổng số lượng vé không được để trống")
    @Min(value = 1, message = "Số lượng phát hành tối thiểu là 1")
    private Integer totalQuantity;

    @NotNull(message = "Giới hạn mỗi đơn không được để trống")
    @Min(value = 1, message = "Giới hạn mỗi đơn tối thiểu là 1")
    private Integer maxPerOrder;
}
