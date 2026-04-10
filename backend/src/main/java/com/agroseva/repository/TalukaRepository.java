package com.agroseva.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.agroseva.entity.Taluka;

@Repository
public interface TalukaRepository extends JpaRepository<Taluka, Long> {

    boolean existsByNameIgnoreCaseAndDistrict_NameIgnoreCase(String name, String districtName);

    Optional<Taluka> findByNameIgnoreCaseAndDistrict_NameIgnoreCase(String name, String districtName);

    @Query("""
            select t.name
            from Taluka t
            where lower(t.district.name) = lower(:districtName)
            order by t.name
            """)
    List<String> findTalukaNamesByDistrict(@Param("districtName") String districtName);
}
