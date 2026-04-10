package com.agroseva.repository;

import com.agroseva.entity.Feedback;
import com.agroseva.entity.FeedbackStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    List<Feedback> findByStatus(FeedbackStatus status);

    long countByStatus(FeedbackStatus status);

    @Query(value = "SELECT * FROM feedbacks WHERE CAST(status AS TEXT) = :status", nativeQuery = true)
    List<Feedback> findByStatusEnumValue(@Param("status") String status);

    @Query(value = "SELECT COUNT(*) FROM feedbacks WHERE CAST(status AS TEXT) = :status", nativeQuery = true)
    long countByStatusEnumValue(@Param("status") String status);

    List<Feedback> findByDistrict(String district);

    List<Feedback> findByEmailOrderByCreatedAtDesc(String email);
}
