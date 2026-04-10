package com.agroseva.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthUserResponse {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String token;
    private String phone;
    private String district;
    private String taluka;
    private String village;
}
