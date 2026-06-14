package com.taskhub.repository;

import com.taskhub.model.ProjectInvite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectInviteRepository extends JpaRepository<ProjectInvite, Long> {
    List<ProjectInvite> findByProjectIdOrderByCreatedAtDesc(Long projectId);
    List<ProjectInvite> findByEmailIgnoreCase(String email);
    Optional<ProjectInvite> findByProjectIdAndEmailIgnoreCase(Long projectId, String email);
    boolean existsByProjectIdAndEmailIgnoreCase(Long projectId, String email);
}
