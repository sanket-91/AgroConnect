package com.agroseva.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "villages",
        uniqueConstraints = {
            @UniqueConstraint(name = "uk_villages_name_taluka", columnNames = {"name", "taluka_id"})
        },
        indexes = {
            @Index(name = "idx_villages_taluka_id", columnList = "taluka_id"),
            @Index(name = "idx_villages_name", columnList = "name"),
            @Index(name = "idx_villages_taluka_name", columnList = "taluka_id,name")
        })
@Getter
@Setter
@NoArgsConstructor
public class Village {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "taluka_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_villages_taluka"))
    private Taluka taluka;
}
