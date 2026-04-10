package com.agroseva.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderDTO {

    private Long id;
    private Long userId;
    private Long shopId;
    private String shopName;
    private Double totalAmount;
    private String status;
    private List<OrderItemDTO> items;
    private Integer totalItems;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
