package com.agroseva.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.agroseva.entity.User;
import com.agroseva.entity.UserRole;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByPhone(String phone);

    Boolean existsByEmail(String email);

    Boolean existsByPhone(String phone);

    Boolean existsByNameIgnoreCase(String name);

    Optional<User> findByResetToken(String resetToken);

    long countByRole(UserRole role);

    long countByActiveTrue();

    @Query("""
            select u from User u
            where (:role is null or u.role = :role)
              and (
                :query is null
                or :query = ''
                or lower(u.name) like lower(concat('%', :query, '%'))
                or lower(u.email) like lower(concat('%', :query, '%'))
                or lower(coalesce(u.district, '')) like lower(concat('%', :query, '%'))
              )
            """)
    Page<User> searchUsers(
            @Param("query") String query,
            @Param("role") UserRole role,
            Pageable pageable);
}
