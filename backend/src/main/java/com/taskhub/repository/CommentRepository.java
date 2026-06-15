package com.taskhub.repository;

import com.taskhub.model.Comment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByTaskIdOrderByCreatedAtAsc(Long taskId);

    @Query("""
        select c from Comment c
        join fetch c.author
        join fetch c.task t
        join fetch t.project
        order by c.createdAt desc
        """)
    List<Comment> findRecentForAdmin(Pageable pageable);
}
