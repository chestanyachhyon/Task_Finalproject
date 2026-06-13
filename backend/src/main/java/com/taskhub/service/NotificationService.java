package com.taskhub.service;

import com.taskhub.model.Notification;
import com.taskhub.model.User;
import com.taskhub.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repo;
    public NotificationService(NotificationRepository repo) { this.repo = repo; }

    @Transactional
    public Notification notify(User user, Notification.Type type,
                               String title, String body, String link) {
        return repo.save(Notification.builder()
                .user(user).type(type).title(title).body(body).link(link).read(false).build());
    }

    public List<Notification> list(User u, boolean unreadOnly) {
        return unreadOnly
                ? repo.findByUserIdAndReadFalseOrderByCreatedAtDesc(u.getId())
                : repo.findByUserIdOrderByCreatedAtDesc(u.getId());
    }

    public long unreadCount(User u) { return repo.countByUserIdAndReadFalse(u.getId()); }

    @Transactional
    public void markRead(User u, Long id) {
        repo.findById(id).filter(n -> n.getUser().getId().equals(u.getId()))
                .ifPresent(n -> { n.setRead(true); repo.save(n); });
    }

    @Transactional
    public int markAllRead(User u) { return repo.markAllRead(u.getId()); }

    @Transactional
    public void delete(User u, Long id) {
        repo.findById(id).filter(n -> n.getUser().getId().equals(u.getId()))
                .ifPresent(repo::delete);
    }
}
