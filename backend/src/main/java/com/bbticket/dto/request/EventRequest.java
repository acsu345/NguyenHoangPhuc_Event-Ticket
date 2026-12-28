package com.bbticket.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EventRequest {

    @NotBlank(message = "Tên sự kiện không được để trống")
    @Size(max = 200)
    private String title;

    @NotNull(message = "Danh mục không được để trống")
    private Long categoryId;

    @NotBlank(message = "Mô tả sự kiện không được để trống")
    private String description;

    @Size(max = 500)
    private String bannerUrl;

    @NotBlank(message = "Khu vực/Thành phố không được để trống")
    @Size(max = 150)
    private String location;

    @NotBlank(message = "Địa chỉ chi tiết không được để trống")
    @Size(max = 255)
    private String address;

    @NotNull(message = "Thời gian bắt đầu không được để trống")
    private LocalDateTime startTime;

    @NotNull(message = "Thời gian kết thúc không được để trống")
    private LocalDateTime endTime;

    @NotEmpty(message = "Sự kiện cần ít nhất 1 hạng vé")
    @Valid
    private List<TicketTypeRequest> ticketTypes;
}
