package com.taskhub.service;

import com.taskhub.model.Notification;
import com.taskhub.model.PersonalTask;
import com.taskhub.repository.PersonalTaskRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Runs every minute. Fires PERSONAL_REMINDER notifications for any personal
 * task whose `reminderAt` has passed and has not been notified yet.
 * Reschedules the next reminder if the task is recurring.
 */
@Component
public class ReminderScheduler {

    private final PersonalTaskRepository personal;
    private final NotificationService notifications;

    public ReminderScheduler(PersonalTaskRepository personal, NotificationService notifications) {
        this.personal = personal; this.notifications = notifications;
    }

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void run() {
        List<PersonalTask> due = personal.findByReminderAtLessThanEqualAndStatusNot(
                Instant.now(), PersonalTask.Status.ARCHIVED);

        for (PersonalTask t : due) {
            if (t.getLastRemindedAt() != null &&
                t.getLastRemindedAt().equals(t.getReminderAt())) continue;

            notifications.notify(t.getOwner(), Notification.Type.PERSONAL_REMINDER,
                    "Reminder: " + t.getTitle(),
                    t.getNotes() == null ? "" : t.getNotes(),
                    "/personal");

            t.setLastRemindedAt(t.getReminderAt());

            // Reschedule for recurring tasks
            switch (t.getRecurrence()) {
                case DAILY   -> t.setReminderAt(t.getReminderAt().plus(1, ChronoUnit.DAYS));
                case WEEKLY  -> t.setReminderAt(t.getReminderAt().plus(7, ChronoUnit.DAYS));
                case MONTHLY -> t.setReminderAt(t.getReminderAt().plus(30, ChronoUnit.DAYS));
                case NONE    -> { /* one-shot — leave alone */ }
            }
            personal.save(t);
        }
    }
}
