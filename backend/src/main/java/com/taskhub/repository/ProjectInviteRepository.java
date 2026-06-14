package com.taskhub.repository;

import com.taskhub.model.ProjectInvite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProjectInviteRepository extends JpaRepository<ProjectInvite, Long> {
    List<ProjectInvite> findByProjectIdOrderByCreatedAtDesc(Long projectId);
    @Query("select i from ProjectInvite i join fetch i.project where lower(i.email) = lower(:email)")
    List<ProjectInvite> findByEmailIgnoreCase(@Param("email") String email);
    Optional<ProjectInvite> findByProjectIdAndEmailIgnoreCase(Long projectId, String email);
    boolean existsByProjectIdAndEmailIgnoreCase(Long projectId, String email);
}
