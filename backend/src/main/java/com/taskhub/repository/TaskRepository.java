package com.taskhub.repository;

import com.taskhub.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByProjectIdOrderByStatusAscPositionAsc(Long projectId);
    List<Task> findByAssigneeIdAndStatusNot(Long assigneeId, Task.Status status);
    long countByProjectId(Long projectId);
}
