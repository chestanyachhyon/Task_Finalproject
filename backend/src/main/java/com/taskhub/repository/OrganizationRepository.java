package com.taskhub.repository;

import com.taskhub.model.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    Optional<Organization> findByOwnerId(Long ownerId);

    @Query("SELECT o FROM Organization o JOIN FETCH o.owner ORDER BY o.createdAt DESC")
    List<Organization> findAllWithOwner();

    Optional<Organization> findByJoinCodeIgnoreCase(String joinCode);
}
