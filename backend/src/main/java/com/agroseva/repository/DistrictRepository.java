package com.agroseva.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.agroseva.entity.District;

@Repository
public interface DistrictRepository extends JpaRepository<District, Long> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndState_NameIgnoreCase(String name, String stateName);

    Optional<District> findByNameIgnoreCase(String name);

    Optional<District> findByNameIgnoreCaseAndState_NameIgnoreCase(String name, String stateName);

    @Query("select d.name from District d order by d.name")
    List<String> findDistrictNames();

    @Query("""
            select d.name
            from District d
            where lower(d.state.name) = lower(:stateName)
            order by d.name
            """)
    List<String> findDistrictNamesByState(@Param("stateName") String stateName);
}
