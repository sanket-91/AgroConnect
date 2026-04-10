package com.agroseva.repository;

import com.agroseva.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByShopIdAndActiveTrue(Long shopId);

    List<Product> findByCategory(String category);

    List<Product> findByNameContainingIgnoreCase(String name);

    List<Product> findByShopId(Long shopId);

    List<Product> findByShopIdOrderByPriceAsc(Long shopId);

    List<Product> findByShopOwnerId(Long ownerId);

    List<Product> findByShopOwnerIdOrderByCreatedAtDesc(Long ownerId);

    long countByShopId(Long shopId);

    @EntityGraph(attributePaths = {"shop", "shop.owner"})
    @Query("""
            select p from Product p
            join p.shop s
            where (:shopkeeperId is null or s.owner.id = :shopkeeperId)
              and (:shopId is null or s.id = :shopId)
              and (
                :query is null
                or :query = ''
                or lower(p.name) like lower(concat('%', :query, '%'))
                or lower(coalesce(p.category, '')) like lower(concat('%', :query, '%'))
                or lower(coalesce(s.name, '')) like lower(concat('%', :query, '%'))
              )
            """)
    Page<Product> searchProducts(
            @Param("shopkeeperId") Long shopkeeperId,
            @Param("shopId") Long shopId,
            @Param("query") String query,
            Pageable pageable);
}
