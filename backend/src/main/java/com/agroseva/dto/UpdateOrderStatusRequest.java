package com.agroseva.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateOrderStatusRequest {

    private String status;  // PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED
}
