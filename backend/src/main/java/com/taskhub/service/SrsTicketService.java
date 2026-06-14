package com.taskhub.service;

import com.taskhub.dto.SrsDtos.*;
import com.taskhub.dto.TaskDtos.TaskDto;
import com.taskhub.exception.ApiException;
import com.taskhub.model.Notification;
import com.taskhub.model.Project;
import com.taskhub.model.ProjectMember;
import com.taskhub.model.Task;
import com.taskhub.model.User;
import com.taskhub.repository.ProjectMemberRepository;
import com.taskhub.repository.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class SrsTicketService {

    private final SrsParserService parser;
    private final TaskRepository tasks;
    private final ProjectService projects;
    private final ProjectMemberRepository members;
    private final NotificationService notifications;

    public SrsTicketService(SrsParserService parser, TaskRepository tasks,
                            ProjectService projects, ProjectMemberRepository members,
                            NotificationService notifications) {
        this.parser = parser;
        this.tasks = tasks;
        this.projects = projects;
        this.members = members;
        this.notifications = notifications;
    }

    @Transactional
    public SrsImportResponse importFromSrs(User actor, Long projectId, SrsImportRequest req) {
        Project p = projects.getOrThrow(projectId);
        projects.requireMember(actor, p);

        int defaultDays = req.defaultDueDays() == null ? 14 : Math.max(0, req.defaultDueDays());
        List<SrsParserService.ParsedRequirement> parsed =
                parser.parse(req.content(), defaultDays);

        if (parsed.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "No requirements found in SRS. Use lines like REQ-001: …, FR-1: …, bullets, or 'The system shall …'. " +
                    "Add priority tags: [HIGH], [URGENT], [LOW], or keywords like must/shall/optional.");
        }

        long basePosition = tasks.countByProjectId(projectId);
        List<TaskDto> created = new ArrayList<>();
        List<ParsedRequirementDto> parsedDtos = new ArrayList<>();

        for (int i = 0; i < parsed.size(); i++) {
            SrsParserService.ParsedRequirement r = parsed.get(i);
            String labels = "srs,auto-generated";
            if (r.requirementId() != null) labels += "," + r.requirementId();

            Task t = tasks.save(Task.builder()
                    .project(p)
                    .title(r.title())
                    .description(r.description())
                    .priority(r.priority())
                    .reporter(actor)
                    .dueDate(r.dueDate())
                    .labels(labels)
                    .status(Task.Status.TODO)
                    .position((int) basePosition + i)
                    .build());

            created.add(TaskDto.of(t));
            parsedDtos.add(new ParsedRequirementDto(
                    r.requirementId(), r.title(), r.priority().name(), r.dueDate()));

            notifyTicketCreated(actor, p, t);
        }

        notifyProjectMembers(actor, p, created.size());
        return new SrsImportResponse(created.size(), created, parsedDtos);
    }

    private void notifyTicketCreated(User actor, Project p, Task t) {
        String link = "/projects/" + p.getId();
        String body = "Priority " + t.getPriority().name()
                + (t.getDueDate() != null ? " · due " + t.getDueDate() : "")
                + " · from SRS import by " + actor.getName();

        notifications.notify(actor, Notification.Type.SRS_TICKETS_CREATED,
                "Ticket created: " + t.getTitle(), body, link);

        if (t.getAssignee() != null && !t.getAssignee().getId().equals(actor.getId())) {
            notifications.notify(t.getAssignee(), Notification.Type.TASK_ASSIGNED,
                    "SRS ticket: " + t.getTitle(), body, link);
        }
    }

    private void notifyProjectMembers(User actor, Project p, int count) {
        String link = "/projects/" + p.getId();
        String summary = actor.getName() + " imported " + count + " ticket(s) from SRS into " + p.getName();

        for (ProjectMember m : members.findByProjectId(p.getId())) {
            User member = m.getUser();
            if (member.getId().equals(actor.getId())) continue;
            try {
                notifications.notify(member, Notification.Type.SRS_TICKETS_CREATED,
                        count + " SRS tickets added", summary, link);
            } catch (Exception ignored) { }
        }
    }
}
