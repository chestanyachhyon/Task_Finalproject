package com.taskhub.controller;

import com.taskhub.dto.WellnessDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.AiGoalService;
import com.taskhub.service.PreferencesService;
import com.taskhub.service.WellnessService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/personal")
public class PersonalWellnessController {

    private final WellnessService wellness;
    private final AiGoalService aiGoals;
    private final PreferencesService preferences;
    private final CurrentUser current;

    public PersonalWellnessController(WellnessService wellness,
                                      AiGoalService aiGoals,
                                      PreferencesService preferences,
                                      CurrentUser current) {
        this.wellness = wellness;
        this.aiGoals = aiGoals;
        this.preferences = preferences;
        this.current = current;
    }

    @GetMapping("/preferences")
    public PreferencesDto preferences() {
        return preferences.get(current.get());
    }

    @PutMapping("/preferences")
    public PreferencesDto updatePreferences(@RequestBody UpdatePreferencesRequest req) {
        return preferences.update(current.get(), req);
    }

    @GetMapping("/habits/today")
    public HabitTodayDto habitsToday(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin) {
        return wellness.getHabitsToday(current.get(), pin);
    }

    @PatchMapping("/habits/today")
    public HabitTodayDto updateHabits(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin,
            @RequestBody UpdateHabitsRequest req) {
        return wellness.updateHabits(current.get(), pin, req);
    }

    @GetMapping("/mood/today")
    public MoodTodayDto moodToday(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin) {
        return wellness.getMoodToday(current.get(), pin);
    }

    @PostMapping("/mood/today")
    public MoodTodayDto setMood(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin,
            @Valid @RequestBody SetMoodRequest req) {
        return wellness.setMood(current.get(), pin, req);
    }

    @GetMapping("/analytics")
    public AnalyticsDto analytics(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin) {
        return wellness.analytics(current.get(), pin);
    }

    @GetMapping("/gamification")
    public GamificationDto gamification(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin) {
        return wellness.gamification(current.get(), pin);
    }

    @GetMapping("/goals")
    public GoalPlanDto goals(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin) {
        return aiGoals.getPlan(current.get(), pin);
    }

    @PostMapping("/goals/main")
    public GoalPlanDto setMainGoal(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin,
            @Valid @RequestBody SetMainGoalRequest req) {
        return aiGoals.setMainGoal(current.get(), pin, req);
    }

    @PatchMapping("/goals/sub")
    public GoalPlanDto toggleSubGoal(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin,
            @Valid @RequestBody ToggleSubGoalRequest req) {
        return aiGoals.toggleSubGoal(current.get(), pin, req);
    }

    @PostMapping("/ai/chat")
    public AiChatResponse chat(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin,
            @Valid @RequestBody AiChatRequest req) {
        return aiGoals.chat(current.get(), pin, req);
    }
}
