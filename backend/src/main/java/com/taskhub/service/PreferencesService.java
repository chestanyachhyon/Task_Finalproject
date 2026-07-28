package com.taskhub.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskhub.dto.WellnessDtos.*;
import com.taskhub.model.User;
import com.taskhub.model.UserPreferences;
import com.taskhub.repository.UserPreferencesRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class PreferencesService {

    private static final List<String> DEFAULT_WIDGETS = List.of(
            "tasks", "habits", "mood", "analytics", "streak", "gamification");
    private static final Map<String, String> DEFAULT_COLORS = Map.of(
            "ACCENT", "#6366f1",
            "WORK", "#3b82f6", "HOBBY", "#ec4899", "HEALTH", "#10b981",
            "LEARNING", "#f59e0b", "OTHER", "#64748b");

    private final UserPreferencesRepository repo;
    private final ObjectMapper mapper;

    public PreferencesService(UserPreferencesRepository repo, ObjectMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public PreferencesDto get(User user) {
        return toDto(requirePrefs(user));
    }

    @Transactional
    public PreferencesDto update(User user, UpdatePreferencesRequest req) {
        UserPreferences p = requirePrefs(user);
        if (req.theme() != null) p.setTheme(req.theme().toUpperCase());
        if (req.dashboardLayout() != null) p.setDashboardLayout(req.dashboardLayout().toUpperCase());
        if (req.widgets() != null) p.setWidgetsJson(writeJson(req.widgets()));
        if (req.taskColors() != null) p.setTaskColorsJson(writeJson(req.taskColors()));
        return toDto(repo.save(p));
    }

    @Transactional
    public UserPreferences requirePrefs(User user) {
        return repo.findByUserId(user.getId()).orElseGet(() ->
                repo.save(UserPreferences.builder().user(user).build()));
    }

    private PreferencesDto toDto(UserPreferences p) {
        return PreferencesDto.of(p, parseWidgets(p.getWidgetsJson()), parseColors(p.getTaskColorsJson()));
    }

    List<String> parseWidgets(String json) {
        try {
            if (json == null || json.isBlank()) return DEFAULT_WIDGETS;
            return mapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return DEFAULT_WIDGETS;
        }
    }

    Map<String, String> parseColors(String json) {
        try {
            if (json == null || json.isBlank()) return new LinkedHashMap<>(DEFAULT_COLORS);
            return mapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return new LinkedHashMap<>(DEFAULT_COLORS);
        }
    }

    private String writeJson(Object value) {
        try {
            return mapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize preferences", e);
        }
    }
}
