package com.taskhub.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskhub.dto.WellnessDtos.*;
import com.taskhub.model.DailyWellnessLog;
import com.taskhub.model.DailyWellnessLog.Mood;
import com.taskhub.model.PersonalTask;
import com.taskhub.model.User;
import com.taskhub.repository.DailyWellnessLogRepository;
import com.taskhub.repository.PersonalTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class WellnessService {

    private final DailyWellnessLogRepository wellnessRepo;
    private final PersonalTaskRepository taskRepo;
    private final PersonalPinService pinService;
    private final ObjectMapper mapper;

    public WellnessService(DailyWellnessLogRepository wellnessRepo,
                           PersonalTaskRepository taskRepo,
                           PersonalPinService pinService,
                           ObjectMapper mapper) {
        this.wellnessRepo = wellnessRepo;
        this.taskRepo = taskRepo;
        this.pinService = pinService;
        this.mapper = mapper;
    }

    @Transactional
    public HabitTodayDto getHabitsToday(User user, String pin) {
        pinService.requirePin(user, pin);
        DailyWellnessLog log = todayLog(user);
        return new HabitTodayDto(
                log.getLogDate(),
                log.isWaterDone(),
                log.isExerciseDone(),
                log.isReadingDone(),
                log.isMeditationDone(),
                habitCount(log),
                computeProductiveStreak(user.getId()));
    }

    @Transactional
    public HabitTodayDto updateHabits(User user, String pin, UpdateHabitsRequest req) {
        pinService.requirePin(user, pin);
        DailyWellnessLog log = todayLog(user);
        if (req.waterDone() != null) log.setWaterDone(req.waterDone());
        if (req.exerciseDone() != null) log.setExerciseDone(req.exerciseDone());
        if (req.readingDone() != null) log.setReadingDone(req.readingDone());
        if (req.meditationDone() != null) log.setMeditationDone(req.meditationDone());
        wellnessRepo.save(log);
        return getHabitsToday(user, pin);
    }

    @Transactional
    public MoodTodayDto getMoodToday(User user, String pin) {
        pinService.requirePin(user, pin);
        DailyWellnessLog log = todayLog(user);
        return new MoodTodayDto(
                log.getLogDate(),
                log.getMood() != null ? log.getMood().name() : null,
                computeMoodStreak(user.getId()));
    }

    @Transactional
    public MoodTodayDto setMood(User user, String pin, SetMoodRequest req) {
        pinService.requirePin(user, pin);
        DailyWellnessLog log = todayLog(user);
        log.setMood(Mood.valueOf(req.mood().toUpperCase()));
        wellnessRepo.save(log);
        return getMoodToday(user, pin);
    }

    @Transactional(readOnly = true)
    public AnalyticsDto analytics(User user, String pin) {
        pinService.requirePin(user, pin);
        Long uid = user.getId();
        List<PersonalTask> tasks = taskRepo.findByOwnerIdOrderByCreatedAtDesc(uid);
        long completed = tasks.stream().filter(t -> t.getStatus() == PersonalTask.Status.DONE).count();

        LocalDate today = LocalDate.now();
        List<ChartPointDto> weekly = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            int count = (int) tasks.stream()
                    .filter(t -> t.getStatus() == PersonalTask.Status.DONE)
                    .filter(t -> t.getCreatedAt() != null
                            && t.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toLocalDate().equals(d))
                    .count();
            weekly.add(new ChartPointDto(d.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH), count));
        }

        List<ChartPointDto> monthly = new ArrayList<>();
        YearMonth ym = YearMonth.now();
        for (int w = 1; w <= 4; w++) {
            LocalDate start = ym.atDay((w - 1) * 7 + 1);
            LocalDate end = start.plusDays(6);
            if (start.getMonth() != ym.getMonth()) continue;
            int count = (int) tasks.stream()
                    .filter(t -> t.getStatus() == PersonalTask.Status.DONE)
                    .filter(t -> {
                        if (t.getCreatedAt() == null) return false;
                        LocalDate cd = t.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toLocalDate();
                        return !cd.isBefore(start) && !cd.isAfter(end);
                    })
                    .count();
            monthly.add(new ChartPointDto("Week " + w, count));
        }

        Map<PersonalTask.Category, Long> byCat = tasks.stream()
                .filter(t -> t.getStatus() == PersonalTask.Status.DONE)
                .collect(Collectors.groupingBy(PersonalTask::getCategory, Collectors.counting()));
        List<ChartPointDto> categories = byCat.entrySet().stream()
                .map(e -> new ChartPointDto(e.getKey().name(), e.getValue().intValue()))
                .toList();

        List<DailyWellnessLog> logs = wellnessRepo.findByUserIdAndLogDateBetweenOrderByLogDateAsc(
                uid, today.minusDays(6), today);
        List<ChartPointDto> timeSpent = logs.stream()
                .map(l -> new ChartPointDto(
                        l.getLogDate().getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        l.getTimeSpentMinutes()))
                .toList();

        List<MoodProductivityDto> moodProd = buildMoodProductivity(uid, tasks);

        return new AnalyticsDto((int) completed, weekly, monthly, categories, timeSpent, moodProd);
    }

    @Transactional(readOnly = true)
    public GamificationDto gamification(User user, String pin) {
        pinService.requirePin(user, pin);
        Long uid = user.getId();
        List<PersonalTask> tasks = taskRepo.findByOwnerIdOrderByCreatedAtDesc(uid);
        int completed = (int) tasks.stream().filter(t -> t.getStatus() == PersonalTask.Status.DONE).count();
        int xp = completed * 10 + (int) wellnessRepo.countByUserIdAndMoodIsNotNull(uid) * 5;
        int level = Math.max(1, xp / 100 + 1);
        int achievementPoints = xp / 2;
        int streak = computeProductiveStreak(uid);
        int longest = Math.max(streak, computeLongestStreak(uid));

        List<BadgeDto> badges = List.of(
                badge("FIRST_TASK", "First Step", "Complete your first task", completed >= 1),
                badge("TASK_10", "Getting Started", "Complete 10 tasks", completed >= 10),
                badge("TASK_100", "Century Club", "Complete 100 tasks — unlock badge", completed >= 100),
                badge("STREAK_7", "Week Warrior", "7-day productive streak", streak >= 7),
                badge("STREAK_10", "10 Days Productive", "Maintain a 10-day streak", streak >= 10),
                badge("HABIT_HERO", "Habit Hero", "Complete all 4 habits today", allHabitsToday(uid)),
                badge("MOOD_7", "Mood Tracker", "Log mood 7 times", wellnessRepo.countByUserIdAndMoodIsNotNull(uid) >= 7),
                badge("LEVEL_5", "Rising Star", "Reach level 5", level >= 5)
        );

        return new GamificationDto(xp, level, achievementPoints, streak, longest, badges);
    }

    @Transactional
    public void addTimeSpent(User user, String pin, int minutes) {
        pinService.requirePin(user, pin);
        DailyWellnessLog log = todayLog(user);
        log.setTimeSpentMinutes(log.getTimeSpentMinutes() + minutes);
        wellnessRepo.save(log);
    }

    private DailyWellnessLog todayLog(User user) {
        LocalDate today = LocalDate.now();
        return wellnessRepo.findByUserIdAndLogDate(user.getId(), today)
                .orElseGet(() -> wellnessRepo.save(DailyWellnessLog.builder()
                        .user(user).logDate(today).build()));
    }

    private int habitCount(DailyWellnessLog log) {
        int c = 0;
        if (log.isWaterDone()) c++;
        if (log.isExerciseDone()) c++;
        if (log.isReadingDone()) c++;
        if (log.isMeditationDone()) c++;
        return c;
    }

    private boolean allHabitsToday(Long userId) {
        return wellnessRepo.findByUserIdAndLogDate(userId, LocalDate.now())
                .map(l -> l.isWaterDone() && l.isExerciseDone() && l.isReadingDone() && l.isMeditationDone())
                .orElse(false);
    }

    private int computeProductiveStreak(Long userId) {
        int streak = 0;
        LocalDate d = LocalDate.now();
        while (isProductiveDay(userId, d)) {
            streak++;
            d = d.minusDays(1);
        }
        return streak;
    }

    private int computeLongestStreak(Long userId) {
        LocalDate from = LocalDate.now().minusDays(90);
        List<DailyWellnessLog> logs = wellnessRepo.findByUserIdAndLogDateBetweenOrderByLogDateAsc(
                userId, from, LocalDate.now());
        int best = 0, current = 0;
        for (LocalDate d = from; !d.isAfter(LocalDate.now()); d = d.plusDays(1)) {
            LocalDate day = d;
            boolean productive = logs.stream().anyMatch(l -> l.getLogDate().equals(day)
                    && (habitCount(l) >= 2 || l.getMood() != null));
            if (productive) {
                current++;
                best = Math.max(best, current);
            } else {
                current = 0;
            }
        }
        return best;
    }

    private boolean isProductiveDay(Long userId, LocalDate date) {
        Optional<DailyWellnessLog> log = wellnessRepo.findByUserIdAndLogDate(userId, date);
        if (log.isPresent()) {
            DailyWellnessLog l = log.get();
            if (habitCount(l) >= 1 || l.getMood() != null) return true;
        }
        return taskRepo.findByOwnerIdOrderByCreatedAtDesc(userId).stream()
                .filter(t -> t.getStatus() == PersonalTask.Status.DONE)
                .anyMatch(t -> t.getCreatedAt() != null
                        && t.getCreatedAt().atZone(java.time.ZoneId.systemDefault()).toLocalDate().equals(date));
    }

    private int computeMoodStreak(Long userId) {
        int streak = 0;
        LocalDate d = LocalDate.now();
        while (true) {
            Optional<DailyWellnessLog> log = wellnessRepo.findByUserIdAndLogDate(userId, d);
            if (log.isEmpty() || log.get().getMood() == null) break;
            streak++;
            d = d.minusDays(1);
        }
        return streak;
    }

    private List<MoodProductivityDto> buildMoodProductivity(Long userId, List<PersonalTask> tasks) {
        List<DailyWellnessLog> logs = wellnessRepo.findByUserIdAndLogDateBetweenOrderByLogDateAsc(
                userId, LocalDate.now().minusDays(30), LocalDate.now());
        Map<Mood, List<DailyWellnessLog>> byMood = logs.stream()
                .filter(l -> l.getMood() != null)
                .collect(Collectors.groupingBy(DailyWellnessLog::getMood));
        List<MoodProductivityDto> result = new ArrayList<>();
        for (Mood m : Mood.values()) {
            List<DailyWellnessLog> moodLogs = byMood.getOrDefault(m, List.of());
            int avgHabits = moodLogs.isEmpty() ? 0
                    : (int) moodLogs.stream().mapToInt(this::habitCount).average().orElse(0);
            int taskCount = (int) tasks.stream()
                    .filter(t -> t.getStatus() == PersonalTask.Status.DONE)
                    .count() / Math.max(1, moodLogs.size());
            result.add(new MoodProductivityDto(m.name(), taskCount, avgHabits));
        }
        return result;
    }

    private BadgeDto badge(String id, String title, String desc, boolean unlocked) {
        return new BadgeDto(id, title, desc, unlocked);
    }
}
