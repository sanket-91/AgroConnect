package com.agroseva.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.agroseva.entity.Village;

@Repository
public interface VillageRepository extends JpaRepository<Village, Long> {

    Optional<Village> findByNameIgnoreCaseAndTaluka_NameIgnoreCase(String name, String talukaName);

    Optional<Village> findByNameIgnoreCaseAndTaluka_NameIgnoreCaseAndTaluka_District_NameIgnoreCase(
            String name, String talukaName, String districtName);

    @Query("""
            select v.name
            from Village v
            where lower(v.taluka.name) = lower(:talukaName)
            order by v.name
            """)
    List<String> findVillageNamesByTaluka(@Param("talukaName") String talukaName);

    @Query("""
            select v.name
            from Village v
            where lower(v.taluka.district.name) = lower(:districtName)
              and lower(v.taluka.name) = lower(:talukaName)
            order by v.name
            """)
    List<String> findVillageNamesByDistrictAndTaluka(
            @Param("districtName") String districtName,
            @Param("talukaName") String talukaName);
}
