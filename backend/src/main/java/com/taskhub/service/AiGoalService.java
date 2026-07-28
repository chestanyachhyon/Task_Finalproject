package com.taskhub.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskhub.dto.WellnessDtos.*;
import com.taskhub.model.User;
import com.taskhub.model.UserGoalPlan;
import com.taskhub.repository.UserGoalPlanRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AiGoalService {

    private final UserGoalPlanRepository goalRepo;
    private final PersonalPinService pinService;
    private final WellnessService wellnessService;
    private final ObjectMapper mapper;

    public AiGoalService(UserGoalPlanRepository goalRepo,
                         PersonalPinService pinService,
                         WellnessService wellnessService,
                         ObjectMapper mapper) {
        this.goalRepo = goalRepo;
        this.pinService = pinService;
        this.wellnessService = wellnessService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public GoalPlanDto getPlan(User user, String pin) {
        pinService.requirePin(user, pin);
        return goalRepo.findByUserId(user.getId())
                .map(this::toDto)
                .orElse(new GoalPlanDto(null, List.of(), 0));
    }

    @Transactional
    public GoalPlanDto setMainGoal(User user, String pin, SetMainGoalRequest req) {
        pinService.requirePin(user, pin);
        UserGoalPlan plan = goalRepo.findByUserId(user.getId())
                .orElseGet(() -> UserGoalPlan.builder().user(user).build());
        plan.setMainGoal(req.mainGoal().trim());
        plan.setSubGoalsJson(writeJson(suggestSubGoals(req.mainGoal())));
        return toDto(goalRepo.save(plan));
    }

    @Transactional
    public GoalPlanDto toggleSubGoal(User user, String pin, ToggleSubGoalRequest req) {
        pinService.requirePin(user, pin);
        UserGoalPlan plan = goalRepo.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalStateException("Set a main goal first"));
        List<SubGoalDto> subs = parseSubs(plan.getSubGoalsJson());
        List<SubGoalDto> updated = subs.stream()
                .map(s -> s.id().equals(req.subGoalId())
                        ? new SubGoalDto(s.id(), s.title(), req.completed())
                        : s)
                .toList();
        plan.setSubGoalsJson(writeJson(updated));
        return toDto(goalRepo.save(plan));
    }

    @Transactional(readOnly = true)
    public AiChatResponse chat(User user, String pin, AiChatRequest req) {
        pinService.requirePin(user, pin);
        GoalPlanDto plan = getPlan(user, pin);
        GamificationDto gam = wellnessService.gamification(user, pin);
        String msg = req.message().toLowerCase();

        String reply;
        List<String> suggestions = List.of(
                "How can I stay productive?",
                "Suggest habits for my goal",
                "What should I focus on this week?"
        );

        if (msg.contains("habit") || msg.contains("water") || msg.contains("exercise")) {
            reply = "Great focus on habits! Try completing Drink Water and Exercise daily — "
                    + "users with 2+ habits/day see better mood scores. Your current streak is "
                    + gam.dailyStreak() + " days.";
        } else if (msg.contains("mood") || msg.contains("sad") || msg.contains("happy")) {
            reply = "Mood tracking helps you spot patterns. Log your mood daily and check Analytics "
                    + "to see how productivity correlates. Happy days often align with more completed tasks!";
        } else if (msg.contains("goal") || msg.contains("focus")) {
            if (plan.mainGoal() != null) {
                reply = "Your main goal is: \"" + plan.mainGoal() + "\". Work through your short-term "
                        + "milestones one at a time. You're at " + plan.successPercent() + "% success rate.";
            } else {
                reply = "Set a main goal in the AI Goals tab — I'll break it into short-term milestones "
                        + "and track your progress on the success chart.";
            }
        } else if (msg.contains("streak") || msg.contains("badge") || msg.contains("xp")) {
            reply = "You're Level " + gam.level() + " with " + gam.xp() + " XP and a "
                    + gam.dailyStreak() + "-day streak. Complete tasks and habits to earn more XP and unlock badges!";
        } else {
            reply = "I'm your productivity assistant! I can help with goals, habits, mood tracking, and streaks. "
                    + "You have " + gam.xp() + " XP at Level " + gam.level() + ". "
                    + (plan.mainGoal() != null
                    ? "Keep pushing toward: " + plan.mainGoal()
                    : "Set a main goal to get personalized short-term suggestions.");
        }

        return new AiChatResponse(reply, suggestions);
    }

    private List<SubGoalDto> suggestSubGoals(String mainGoal) {
        String goal = mainGoal.trim();
        List<String> titles = new ArrayList<>();
        titles.add("Week 1: Define clear milestones for — " + truncate(goal, 40));
        titles.add("Week 2: Complete the first actionable step");
        titles.add("Week 3: Review progress and adjust your plan");
        titles.add("Week 4: Finish a major deliverable toward your goal");
        titles.add("Daily: Track habits (water, exercise, reading, meditation)");
        return titles.stream()
                .map(t -> new SubGoalDto(UUID.randomUUID().toString().substring(0, 8), t, false))
                .toList();
    }

    private GoalPlanDto toDto(UserGoalPlan plan) {
        List<SubGoalDto> subs = parseSubs(plan.getSubGoalsJson());
        int done = (int) subs.stream().filter(SubGoalDto::completed).count();
        int pct = subs.isEmpty() ? 0 : (done * 100) / subs.size();
        return new GoalPlanDto(plan.getMainGoal(), subs, pct);
    }

    private List<SubGoalDto> parseSubs(String json) {
        try {
            if (json == null || json.isBlank()) return List.of();
            return mapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private String writeJson(Object value) {
        try {
            return mapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize goals", e);
        }
    }

    private String truncate(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max) + "…";
    }
}
