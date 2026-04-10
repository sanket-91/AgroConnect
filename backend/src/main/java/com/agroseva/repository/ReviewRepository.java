package com.agroseva.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.agroseva.entity.Review;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    Optional<Review> findByShopIdAndUserId(Long shopId, Long userId);

    List<Review> findByShopIdOrderByCreatedAtDesc(Long shopId);

    long countByShopId(Long shopId);

    @Query("select avg(r.rating) from Review r where r.shop.id = :shopId")
    Double findAverageRatingByShopId(@Param("shopId") Long shopId);
}

