package com.agroseva.repository;

import com.agroseva.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ShopRepository extends JpaRepository<Shop, Long> {

    List<Shop> findByDistrict(String district);

    List<Shop> findByDistrictAndTaluka(String district, String taluka);

    List<Shop> findByDistrictIgnoreCase(String district);

    List<Shop> findByDistrictIgnoreCaseAndTalukaIgnoreCase(String district, String taluka);

    List<Shop> findByDistrictIgnoreCaseAndTalukaIgnoreCaseAndVillageIgnoreCase(String district, String taluka, String village);

    List<Shop> findByTalukaIgnoreCase(String taluka);

    List<Shop> findByVillageIgnoreCase(String village);

    long countByDistrictIgnoreCaseAndTalukaIgnoreCaseAndVillageIgnoreCase(String district, String taluka, String village);

    @Query("""
            select s from Shop s
            where (:district is null or :district = '' or lower(s.district) = lower(:district))
              and (:taluka is null or :taluka = '' or lower(s.taluka) = lower(:taluka))
              and (:village is null or :village = '' or lower(s.village) = lower(:village))
              and (:category is null or :category = '' or lower(s.category) = lower(:category))
            order by s.rating desc, s.name asc
            """)
    List<Shop> filterShops(
            @Param("district") String district,
            @Param("taluka") String taluka,
            @Param("village") String village,
            @Param("category") String category);

    List<Shop> findByVerifiedTrue();

    List<Shop> findByVerifiedFalse();

    long countByVerifiedTrue();

    Optional<Shop> findByPhone(String phone);

    List<Shop> findByOwnerIdOrderByRatingDesc(Long ownerId);

    List<Shop> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    @EntityGraph(attributePaths = {"owner"})
    @Query("""
            select s from Shop s
            where (:ownerId is null or s.owner.id = :ownerId)
              and (:district is null or :district = '' or lower(s.district) = lower(:district))
              and (:taluka is null or :taluka = '' or lower(coalesce(s.taluka, '')) = lower(:taluka))
              and (:village is null or :village = '' or lower(coalesce(s.village, '')) = lower(:village))
              and (:verified is null or s.verified = :verified)
              and (
                :query is null
                or :query = ''
                or lower(s.name) like lower(concat('%', :query, '%'))
                or lower(coalesce(s.category, '')) like lower(concat('%', :query, '%'))
                or lower(coalesce(s.email, '')) like lower(concat('%', :query, '%'))
                or lower(coalesce(s.district, '')) like lower(concat('%', :query, '%'))
                or lower(coalesce(s.taluka, '')) like lower(concat('%', :query, '%'))
                or lower(coalesce(s.village, '')) like lower(concat('%', :query, '%'))
                or lower(coalesce(s.owner.name, '')) like lower(concat('%', :query, '%'))
                or lower(coalesce(s.owner.email, '')) like lower(concat('%', :query, '%'))
              )
            """)
    Page<Shop> searchShops(
            @Param("ownerId") Long ownerId,
            @Param("query") String query,
            @Param("district") String district,
            @Param("taluka") String taluka,
            @Param("village") String village,
            @Param("verified") Boolean verified,
            Pageable pageable);

    @Query("select distinct s.district from Shop s where s.district is not null and s.district <> '' order by s.district")
    List<String> findDistinctDistricts();

    @Query("select distinct s.taluka from Shop s where lower(s.district) = lower(?1) and s.taluka is not null and s.taluka <> '' order by s.taluka")
    List<String> findDistinctTalukasByDistrict(String district);

    @Query("select distinct s.village from Shop s where lower(s.district) = lower(?1) and lower(s.taluka) = lower(?2) and s.village is not null and s.village <> '' order by s.village")
    List<String> findDistinctVillagesByDistrictAndTaluka(String district, String taluka);

    @Query("""
            select s from Shop s
            left join Product p on p.shop = s and p.active = true
            where (:district is null or :district = '' or lower(s.district) = lower(:district))
              and (:taluka is null or :taluka = '' or lower(s.taluka) = lower(:taluka))
              and (:village is null or :village = '' or lower(s.village) = lower(:village))
            group by s
            order by coalesce(avg(p.price), 999999999.0) asc, s.rating desc
            """)
    List<Shop> findBestPriceShops(
            @Param("district") String district,
            @Param("taluka") String taluka,
            @Param("village") String village);

    @EntityGraph(attributePaths = {"owner"})
    @Query(
            value = """
                    select s from Shop s
                    left join Product p on p.shop = s and p.active = true
                    where (:district is null or :district = '' or lower(s.district) = lower(:district))
                      and (:taluka is null or :taluka = '' or lower(coalesce(s.taluka, '')) = lower(:taluka))
                      and (:village is null or :village = '' or lower(coalesce(s.village, '')) = lower(:village))
                    group by s
                    order by coalesce(avg(p.price), 999999999.0) asc, s.rating desc, s.name asc
                    """,
            countQuery = """
                    select count(s) from Shop s
                    where (:district is null or :district = '' or lower(s.district) = lower(:district))
                      and (:taluka is null or :taluka = '' or lower(coalesce(s.taluka, '')) = lower(:taluka))
                      and (:village is null or :village = '' or lower(coalesce(s.village, '')) = lower(:village))
                    """)
    Page<Shop> findBestPriceShopsPage(
            @Param("district") String district,
            @Param("taluka") String taluka,
            @Param("village") String village,
            Pageable pageable);
}
