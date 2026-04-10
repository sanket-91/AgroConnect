package com.agroseva.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItemDTO {

    private Long id;
    private Long productId;
    private String productName;
    private String category;
    private Integer quantity;
    private Double unitPrice;
    private Double totalPrice;
    private LocalDateTime addedAt;
}
