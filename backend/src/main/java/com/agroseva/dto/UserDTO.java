package com.agroseva.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String district;
    private String taluka;
    private String village;
    private String role;
    private Boolean verified;
    private Boolean active;
    private java.time.LocalDateTime createdAt;
}
