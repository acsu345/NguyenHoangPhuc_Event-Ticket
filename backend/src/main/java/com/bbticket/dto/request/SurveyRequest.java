package com.bbticket.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SurveyRequest {

    @NotNull(message = "Vui lòng chọn sự kiện đánh giá")
    private Long eventId;

    @NotNull(message = "Vui lòng chọn mức độ hài lòng")
    @Min(value = 1, message = "Điểm đánh giá tối thiểu là 1")
    @Max(value = 5, message = "Điểm đánh giá tối đa là 5")
    private Integer rating;

    @NotBlank(message = "Vui lòng nhập nội dung phản hồi")
    @Size(max = 2000, message = "Nội dung phản hồi tối đa 2000 ký tự")
    private String comment;
}
