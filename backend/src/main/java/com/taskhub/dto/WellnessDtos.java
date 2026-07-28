package com.taskhub.dto;

import com.taskhub.model.DailyWellnessLog;
import com.taskhub.model.UserPreferences;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class WellnessDtos {

    public record PreferencesDto(
            String theme,
            String dashboardLayout,
            List<String> widgets,
            Map<String, String> taskColors) {
        public static PreferencesDto of(UserPreferences p, List<String> widgets, Map<String, String> colors) {
            return new PreferencesDto(p.getTheme(), p.getDashboardLayout(), widgets, colors);
        }
    }

    public record UpdatePreferencesRequest(
            String theme,
            String dashboardLayout,
            List<String> widgets,
            Map<String, String> taskColors) {}

    public record HabitTodayDto(
            LocalDate date,
            boolean waterDone,
            boolean exerciseDone,
            boolean readingDone,
            boolean meditationDone,
            int completedCount,
            int dailyStreak) {}

    public record UpdateHabitsRequest(
            Boolean waterDone,
            Boolean exerciseDone,
            Boolean readingDone,
            Boolean meditationDone) {}

    public record MoodTodayDto(LocalDate date, String mood, int moodStreak) {}

    public record SetMoodRequest(@NotBlank String mood) {}

    public record ChartPointDto(String label, int value) {}

    public record MoodProductivityDto(String mood, int tasksCompleted, int avgHabits) {}

    public record AnalyticsDto(
            int completedTasks,
            List<ChartPointDto> weeklyProgress,
            List<ChartPointDto> monthlyProgress,
            List<ChartPointDto> categoryDistribution,
            List<ChartPointDto> timeSpentWeekly,
            List<MoodProductivityDto> moodProductivity) {}

    public record BadgeDto(String id, String title, String description, boolean unlocked) {}

    public record GamificationDto(
            int xp,
            int level,
            int achievementPoints,
            int dailyStreak,
            int longestStreak,
            List<BadgeDto> badges) {}

    public record SubGoalDto(String id, String title, boolean completed) {}

    public record GoalPlanDto(String mainGoal, List<SubGoalDto> subGoals, int successPercent) {}

    public record SetMainGoalRequest(@NotBlank @Size(max = 500) String mainGoal) {}

    public record ToggleSubGoalRequest(@NotBlank String subGoalId, boolean completed) {}

    public record AiChatRequest(@NotBlank @Size(max = 1000) String message) {}

    public record AiChatResponse(String reply, List<String> suggestions) {}

    public record DailyWellnessDto(LocalDate date, boolean waterDone, boolean exerciseDone,
                                   boolean readingDone, boolean meditationDone, String mood) {
        public static DailyWellnessDto of(DailyWellnessLog log) {
            return new DailyWellnessDto(
                    log.getLogDate(),
                    log.isWaterDone(),
                    log.isExerciseDone(),
                    log.isReadingDone(),
                    log.isMeditationDone(),
                    log.getMood() != null ? log.getMood().name() : null);
        }
    }
}
