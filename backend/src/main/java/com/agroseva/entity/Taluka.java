package com.agroseva.entity;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "talukas",
        uniqueConstraints = {
            @UniqueConstraint(name = "uk_talukas_name_district", columnNames = {"name", "district_id"})
        },
        indexes = {
            @Index(name = "idx_talukas_district_id", columnList = "district_id"),
            @Index(name = "idx_talukas_name", columnList = "name"),
            @Index(name = "idx_talukas_district_name", columnList = "district_id,name")
        })
@Getter
@Setter
@NoArgsConstructor
public class Taluka {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "district_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_talukas_district"))
    private District district;

    @JsonIgnore
    @OneToMany(mappedBy = "taluka", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Village> villages = new ArrayList<>();
}
