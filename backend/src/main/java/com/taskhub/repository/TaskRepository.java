package com.taskhub.repository;

import com.taskhub.model.Task;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByProjectIdOrderByStatusAscPositionAsc(Long projectId);
    List<Task> findByAssigneeIdAndStatusNot(Long assigneeId, Task.Status status);
    long countByProjectId(Long projectId);

    @Query("""
        select t from Task t
        join fetch t.project p
        where t.dueDate between :from and :to
        and (p.owner.id = :userId or exists (
            select 1 from ProjectMember m where m.project = p and m.user.id = :userId))
        order by t.dueDate asc, t.title asc
        """)
    List<Task> findDueDatesForUser(@Param("userId") Long userId,
                                   @Param("from") LocalDate from,
                                   @Param("to") LocalDate to);

    @Query("""
        select t from Task t
        join fetch t.project p
        join fetch t.reporter
        left join fetch t.assignee
        where t.dueDate is not null
        and t.dueDate < :today
        and t.status <> :doneStatus
        and (t.lastDelayNotifiedOn is null or t.lastDelayNotifiedOn < :notifyDay)
        """)
    List<Task> findOverdueNotDone(@Param("today") LocalDate today,
                                  @Param("notifyDay") LocalDate notifyDay,
                                  @Param("doneStatus") Task.Status doneStatus);

    @Query("""
        select t from Task t
        join fetch t.project p
        join fetch t.reporter
        left join fetch t.assignee
        where t.dueDate is not null
        and t.dueDate >= :today and t.dueDate <= :tomorrow
        and t.status <> :doneStatus
        and (t.lastDelayNotifiedOn is null or t.lastDelayNotifiedOn < :notifyDay)
        """)
    List<Task> findDueSoonNotDone(@Param("today") LocalDate today,
                                  @Param("tomorrow") LocalDate tomorrow,
                                  @Param("notifyDay") LocalDate notifyDay,
                                  @Param("doneStatus") Task.Status doneStatus);

    @Query("""
        select t from Task t
        join fetch t.project
        join fetch t.reporter
        left join fetch t.assignee
        order by t.updatedAt desc
        """)
    List<Task> findRecentForAdmin(Pageable pageable);
}
