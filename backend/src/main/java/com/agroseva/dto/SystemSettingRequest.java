package com.agroseva.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SystemSettingRequest {
    @NotBlank(message = "Setting key is required")
    private String key;

    @NotNull(message = "Setting value is required")
    private String value;
}
