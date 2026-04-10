package com.agroseva.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ProfileUpdateRequest {
    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name must be under 100 characters")
    private String name;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be a 10-digit number")
    private String phone;

    @Size(max = 100, message = "District must be under 100 characters")
    private String district;

    @Size(max = 100, message = "Taluka must be under 100 characters")
    private String taluka;

    @Size(max = 100, message = "Village must be under 100 characters")
    private String village;
}
