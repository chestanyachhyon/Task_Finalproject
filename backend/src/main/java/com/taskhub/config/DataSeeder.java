package com.taskhub.config;

import com.taskhub.model.Project;
import com.taskhub.model.ProjectMember;
import com.taskhub.model.Task;
import com.taskhub.model.User;
import com.taskhub.repository.ProjectMemberRepository;
import com.taskhub.repository.ProjectRepository;
import com.taskhub.repository.TaskRepository;
import com.taskhub.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Seeds a demo user, a demo project and three sample tasks. Disable via SEED_ENABLED=false. */
@Component
public class DataSeeder implements CommandLineRunner {

    @Value("${app.seed.enabled:true}")
    private boolean enabled;

    private final UserRepository users;
    private final ProjectRepository projects;
    private final ProjectMemberRepository members;
    private final TaskRepository tasks;
    private final PasswordEncoder encoder;

    public DataSeeder(UserRepository users, ProjectRepository projects,
                      ProjectMemberRepository members, TaskRepository tasks,
                      PasswordEncoder encoder) {
        this.users = users; this.projects = projects;
        this.members = members; this.tasks = tasks; this.encoder = encoder;
    }

    @Override public void run(String... args) {
        if (!enabled) return;

        ensureAdminAccount();

        if (users.count() > 1) return; // demo + admin already seeded

        User demo = users.save(User.builder()
                .email("demo@taskhub.local")
                .name("Demo User")
                .passwordHash(encoder.encode("demo1234"))
                .role(User.Role.USER)
                .accountType(User.AccountType.ORGANIZATION)
                .build());

        Project p = projects.save(Project.builder()
                .key("DEMO").name("Demo Project")
                .description("A starter project so you have something to look at.")
                .owner(demo).build());

        members.save(ProjectMember.builder().project(p).user(demo)
                .role(ProjectMember.Role.OWNER).build());

        tasks.save(Task.builder().project(p).title("Set up project")
                .description("Read README.md and SETUP.md")
                .priority(Task.Priority.HIGH).reporter(demo)
                .status(Task.Status.DONE).position(0).build());

        tasks.save(Task.builder().project(p).title("Try the Kanban board")
                .description("Drag this card across columns.")
                .priority(Task.Priority.MEDIUM).reporter(demo)
                .status(Task.Status.IN_PROGRESS).position(1).build());

        tasks.save(Task.builder().project(p).title("Invite a teammate")
                .description("Use Projects → Settings → Add member")
                .priority(Task.Priority.LOW).reporter(demo)
                .status(Task.Status.TODO).position(2).build());

        System.out.println(">>> Seeded demo account: demo@taskhub.local / demo1234");
    }

    private void ensureAdminAccount() {
        if (users.findByEmail("admin@taskhub.local").isPresent()) return;
        users.save(User.builder()
                .email("admin@taskhub.local")
                .name("Admin")
                .passwordHash(encoder.encode("admin1234"))
                .role(User.Role.ADMIN)
                .accountType(User.AccountType.ORGANIZATION)
                .build());
        System.out.println(">>> Admin account: admin@taskhub.local / admin1234");
    }
}
