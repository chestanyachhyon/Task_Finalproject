package com.taskhub.repository;

import com.taskhub.model.OrgWorkAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrgWorkAssignmentRepository extends JpaRepository<OrgWorkAssignment, Long> {

    @Query("""
        SELECT w FROM OrgWorkAssignment w
        JOIN FETCH w.assignee JOIN FETCH w.assignedBy
        WHERE w.organization.id = :orgId
        ORDER BY w.updatedAt DESC
        """)
    List<OrgWorkAssignment> findByOrganizationIdWithUsers(@Param("orgId") Long orgId);

    @Query("""
        SELECT w FROM OrgWorkAssignment w
        JOIN FETCH w.assignee JOIN FETCH w.assignedBy
        WHERE w.organization.id = :orgId AND w.assignee.id = :userId
        ORDER BY w.updatedAt DESC
        """)
    List<OrgWorkAssignment> findByOrganizationIdAndAssigneeId(@Param("orgId") Long orgId,
                                                               @Param("userId") Long userId);

    long countByOrganizationIdAndAssigneeId(Long organizationId, Long assigneeId);

    long countByOrganizationIdAndAssigneeIdAndStatus(Long organizationId, Long assigneeId,
                                                     OrgWorkAssignment.Status status);
}
