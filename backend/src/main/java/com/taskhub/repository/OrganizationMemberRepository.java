package com.taskhub.repository;

import com.taskhub.model.OrganizationMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrganizationMemberRepository extends JpaRepository<OrganizationMember, Long> {

    boolean existsByOrganizationIdAndUserId(Long organizationId, Long userId);

    @Query("SELECT COUNT(m) FROM OrganizationMember m WHERE m.organization.id = :orgId")
    long countByOrganizationId(@Param("orgId") Long orgId);

    @Query("SELECT m FROM OrganizationMember m JOIN FETCH m.organization WHERE m.user.id = :userId")
    Optional<OrganizationMember> findByUserId(@Param("userId") Long userId);

    @Query("SELECT m FROM OrganizationMember m JOIN FETCH m.organization JOIN FETCH m.user " +
            "WHERE m.organization.id = :orgId AND m.user.id = :userId")
    Optional<OrganizationMember> findByOrganizationIdAndUserId(@Param("orgId") Long orgId,
                                                               @Param("userId") Long userId);

    @Query("SELECT m FROM OrganizationMember m JOIN FETCH m.user WHERE m.organization.id = :orgId " +
            "ORDER BY m.joinedAt ASC")
    List<OrganizationMember> findByOrganizationIdOrderByJoinedAtAsc(@Param("orgId") Long orgId);
}
