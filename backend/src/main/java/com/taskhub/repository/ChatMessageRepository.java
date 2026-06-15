package com.taskhub.repository;

import com.taskhub.model.ChatMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("""
        select m from ChatMessage m join fetch m.author
        where m.project.id = :projectId
        order by m.createdAt asc
        """)
    List<ChatMessage> findByProjectIdWithAuthor(@Param("projectId") Long projectId);

    @Query("""
        select m from ChatMessage m join fetch m.author
        where m.project.id = :projectId and m.createdAt > :since
        order by m.createdAt asc
        """)
    List<ChatMessage> findByProjectIdAndCreatedAtAfterWithAuthor(@Param("projectId") Long projectId,
                                                                  @Param("since") Instant since);

    @Query("""
        select m from ChatMessage m
        join fetch m.author
        join fetch m.project
        order by m.createdAt desc
        """)
    List<ChatMessage> findRecentForAdmin(Pageable pageable);
}
