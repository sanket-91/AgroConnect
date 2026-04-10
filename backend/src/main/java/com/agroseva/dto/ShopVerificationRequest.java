package com.agroseva.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ShopVerificationRequest {
    @NotNull(message = "Verified flag is required")
    private Boolean verified;
}
