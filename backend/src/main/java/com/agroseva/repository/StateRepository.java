package com.agroseva.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.agroseva.entity.State;

@Repository
public interface StateRepository extends JpaRepository<State, Long> {

    boolean existsByNameIgnoreCase(String name);

    Optional<State> findByNameIgnoreCase(String name);

    @Query("select s.name from State s order by s.name")
    List<String> findStateNames();
}
