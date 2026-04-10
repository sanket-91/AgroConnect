package com.agroseva.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ReviewDTO {
    private Long id;
    private Long shopId;
    private Long userId;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}

