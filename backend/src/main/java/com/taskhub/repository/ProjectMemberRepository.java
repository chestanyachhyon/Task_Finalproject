package com.taskhub.repository;

import com.taskhub.model.ProjectMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProjectMemberRepository extends JpaRepository<ProjectMember, Long> {
    List<ProjectMember> findByProjectId(Long projectId);
    Optional<ProjectMember> findByProjectIdAndUserId(Long projectId, Long userId);
    boolean existsByProjectIdAndUserId(Long projectId, Long userId);

    @Query("select m from ProjectMember m join fetch m.user join fetch m.project")
    List<ProjectMember> findAllWithUserAndProject();

    @Query("""
        select m from ProjectMember m join fetch m.user
        where m.project.id = :projectId
        order by m.role asc, m.user.name asc
        """)
    List<ProjectMember> findByProjectIdWithUser(@Param("projectId") Long projectId);
}
