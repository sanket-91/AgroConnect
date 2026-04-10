package com.agroseva.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "shops")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Shop {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne
  @JoinColumn(name = "owner_id", nullable = false)
  private User owner;

  @NotBlank(message = "Shop name is required")
  @Column(nullable = false)
  private String name;

  @Column(length = 500)
  private String description;

  @Column(length = 500)
  private String address;

  @NotBlank(message = "Shop location is required")
  @Column(nullable = false)
  private String location;

  @NotBlank(message = "Shop phone is required")
  @Column(nullable = false)
  private String phone;

  private String email;

  @NotBlank(message = "Shop district is required")
  @Column(nullable = false)
  private String district;

  private String taluka;

  private String village;

  private Double latitude;

  private Double longitude;

  private String category;

  @Column(nullable = false)
  private Double rating = 0.0;

  private Integer reviewCount = 0;

  @Column(nullable = false)
  private Boolean verified = false;

  @Column(nullable = false)
  private Boolean active = true;

  @Column(nullable = false)
  private LocalDateTime createdAt = LocalDateTime.now();

  private LocalDateTime updatedAt;
}
