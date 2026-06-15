package com.taskhub.repository;

import com.taskhub.model.ProjectInvite;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ProjectInviteRepository extends JpaRepository<ProjectInvite, Long> {
    List<ProjectInvite> findByProjectIdOrderByCreatedAtDesc(Long projectId);

    @Query("""
        select i from ProjectInvite i
        join fetch i.invitedBy
        where i.project.id = :projectId
        order by i.createdAt desc
        """)
    List<ProjectInvite> findByProjectIdWithInvitedBy(@Param("projectId") Long projectId);

    @Query("""
        select i from ProjectInvite i
        join fetch i.project
        join fetch i.invitedBy
        where i.project.id = :projectId and i.status = :status
        order by i.createdAt desc
        """)
    List<ProjectInvite> findByProjectIdAndStatus(@Param("projectId") Long projectId,
                                                 @Param("status") ProjectInvite.Status status);

    @Query("""
        select i from ProjectInvite i
        join fetch i.project
        join fetch i.invitedBy
        where lower(i.email) = lower(:email)
        and i.status = :status
        and i.expiresAt > :now
        order by i.createdAt desc
        """)
    List<ProjectInvite> findActivePendingForEmail(@Param("email") String email,
                                                   @Param("status") ProjectInvite.Status status,
                                                   @Param("now") Instant now);

    @Query("""
        select i from ProjectInvite i
        join fetch i.project
        join fetch i.invitedBy
        where i.token = :token
        """)
    Optional<ProjectInvite> findByToken(@Param("token") String token);

    Optional<ProjectInvite> findByProjectIdAndEmailIgnoreCase(Long projectId, String email);

    boolean existsByProjectIdAndEmailIgnoreCase(Long projectId, String email);

    @Query("""
        select i from ProjectInvite i
        where i.status = :status and i.expiresAt < :now
        """)
    List<ProjectInvite> findExpiredPending(@Param("status") ProjectInvite.Status status,
                                           @Param("now") Instant now);

    @Query("""
        select i from ProjectInvite i
        join fetch i.project
        join fetch i.invitedBy
        order by i.createdAt desc
        """)
    List<ProjectInvite> findRecentForAdmin(Pageable pageable);
}
