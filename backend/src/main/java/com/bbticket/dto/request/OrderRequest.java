package com.bbticket.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderRequest {

    @NotNull(message = "Sự kiện không được để trống")
    private Long eventId;

    @NotBlank(message = "Họ tên người nhận vé không được để trống")
    @Size(max = 120)
    private String buyerName;

    @NotBlank(message = "Email người nhận vé không được để trống")
    @Email(message = "Email không đúng định dạng")
    @Size(max = 150)
    private String buyerEmail;

    @NotBlank(message = "Số điện thoại người nhận vé không được để trống")
    @Size(max = 20)
    private String buyerPhone;

    @NotEmpty(message = "Vui lòng chọn ít nhất 1 hạng vé")
    @Valid
    private List<OrderItemRequest> items;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderItemRequest {

        @NotNull(message = "Hạng vé không được để trống")
        private Long ticketTypeId;

        @NotNull(message = "Số lượng không được để trống")
        @Min(value = 1, message = "Số lượng tối thiểu là 1")
        private Integer quantity;
    }
}
