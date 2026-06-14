package com.taskhub.service;

import com.taskhub.model.Notification;
import com.taskhub.model.Task;
import com.taskhub.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Sends TASK_DUE_SOON (due today/tomorrow) and TASK_OVERDUE alerts once per day per ticket.
 */
@Component
public class TaskDueScheduler {

    private static final Logger log = LoggerFactory.getLogger(TaskDueScheduler.class);

    private final TaskRepository tasks;
    private final NotificationService notifications;

    public TaskDueScheduler(TaskRepository tasks, NotificationService notifications) {
        this.tasks = tasks;
        this.notifications = notifications;
    }

    @Scheduled(fixedRate = 300_000)
    @Transactional
    public void run() {
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);

        notifyDueSoon(today, tomorrow);
        notifyOverdue(today);
    }

    private void notifyDueSoon(LocalDate today, LocalDate tomorrow) {
        List<Task> dueSoon = tasks.findDueSoonNotDone(today, tomorrow, today, Task.Status.DONE);
        for (Task t : dueSoon) {
            try {
                String when = t.getDueDate().equals(today) ? "today" : "tomorrow";
                String body = "Ticket \"" + t.getTitle() + "\" is due " + when
                        + " in " + t.getProject().getName();
                notifyTaskStakeholders(t, Notification.Type.TASK_DUE_SOON,
                        "Due soon: " + t.getTitle(), body);
                t.setLastDelayNotifiedOn(today);
                tasks.save(t);
            } catch (Exception e) {
                log.warn("Due-soon notify failed for task {}: {}", t.getId(), e.getMessage());
            }
        }
    }

    private void notifyOverdue(LocalDate today) {
        List<Task> overdue = tasks.findOverdueNotDone(today, today, Task.Status.DONE);
        for (Task t : overdue) {
            try {
                long daysLate = today.toEpochDay() - t.getDueDate().toEpochDay();
                String body = "Ticket \"" + t.getTitle() + "\" is " + daysLate + " day(s) overdue in "
                        + t.getProject().getName();
                notifyTaskStakeholders(t, Notification.Type.TASK_OVERDUE,
                        "Delayed: " + t.getTitle(), body);
                t.setLastDelayNotifiedOn(today);
                tasks.save(t);
            } catch (Exception e) {
                log.warn("Overdue notify failed for task {}: {}", t.getId(), e.getMessage());
            }
        }
    }

    private void notifyTaskStakeholders(Task t, Notification.Type type, String title, String body) {
        String link = "/projects/" + t.getProject().getId();
        if (t.getAssignee() != null) {
            notifications.notify(t.getAssignee(), type, title, body, link);
        }
        if (t.getReporter() != null &&
                (t.getAssignee() == null || !t.getReporter().getId().equals(t.getAssignee().getId()))) {
            notifications.notify(t.getReporter(), type, title, body, link);
        }
    }
}
