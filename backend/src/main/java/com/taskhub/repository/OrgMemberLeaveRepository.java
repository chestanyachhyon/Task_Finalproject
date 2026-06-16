package com.taskhub.repository;

import com.taskhub.model.OrgMemberLeave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrgMemberLeaveRepository extends JpaRepository<OrgMemberLeave, Long> {

    @Query("""
        SELECT l FROM OrgMemberLeave l
        JOIN FETCH l.member
        LEFT JOIN FETCH l.reviewedBy
        WHERE l.organization.id = :orgId
        ORDER BY l.createdAt DESC
        """)
    List<OrgMemberLeave> findByOrganizationIdWithMember(@Param("orgId") Long orgId);

    long countByOrganizationIdAndMemberIdAndStatus(Long organizationId, Long memberId,
                                                   OrgMemberLeave.Status status);
}
