package com.taskhub.repository;

import com.taskhub.model.OrganizationMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrganizationMemberRepository extends JpaRepository<OrganizationMember, Long> {

    List<OrganizationMember> findByOrganizationIdOrderByJoinedAtAsc(Long organizationId);

    Optional<OrganizationMember> findByOrganizationIdAndUserId(Long organizationId, Long userId);

    boolean existsByOrganizationIdAndUserId(Long organizationId, Long userId);

    @Query("SELECT COUNT(m) FROM OrganizationMember m WHERE m.organization.id = :orgId")
    long countByOrganizationId(@Param("orgId") Long orgId);

    Optional<OrganizationMember> findByUserId(Long userId);
}
