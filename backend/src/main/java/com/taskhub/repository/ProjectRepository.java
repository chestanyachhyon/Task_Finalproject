package com.taskhub.repository;

import com.taskhub.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    Optional<Project> findByKey(String key);

    @Query("""
        select distinct p from Project p
        left join ProjectMember m on m.project = p
        where p.owner.id = :userId or m.user.id = :userId
        order by p.createdAt desc
        """)
    List<Project> findAllForUser(@Param("userId") Long userId);

    @Query("select p from Project p join fetch p.owner order by p.createdAt desc")
    List<Project> findAllWithOwner();

    List<Project> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<Project> findByOrganizationIdOrderByCreatedAtDesc(Long organizationId);
}
