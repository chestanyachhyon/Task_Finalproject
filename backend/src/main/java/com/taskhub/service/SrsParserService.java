package com.taskhub.service;

import com.taskhub.model.Task;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class SrsParserService {

    public record ParsedRequirement(
            String requirementId,
            String title,
            String description,
            Task.Priority priority,
            LocalDate dueDate) {}

    private static final Pattern REQ_ID = Pattern.compile(
            "^(?:(REQ|FR|NFR|UC|SRS)-\\d+[A-Z]?|[0-9]+(?:\\.[0-9]+)+)[:.)\\-]?\\s*(.+)$",
            Pattern.CASE_INSENSITIVE);
    private static final Pattern BULLET = Pattern.compile("^[-*•]\\s+(.{10,})$");
    private static final Pattern SHALL = Pattern.compile(
            "(?i)^(?:the\\s+(?:system|application|user|software)\\s+shall\\s+)(.+)$");
    private static final Pattern PRIORITY_TAG = Pattern.compile(
            "\\[(URGENT|HIGH|MEDIUM|LOW)\\]|\\((P[1-4])\\)", Pattern.CASE_INSENSITIVE);
    private static final Pattern DUE_ISO = Pattern.compile(
            "(?i)(?:due|deadline)[:\\s]+(\\d{4}-\\d{2}-\\d{2})");
    private static final Pattern WITHIN_DAYS = Pattern.compile(
            "(?i)within\\s+(\\d+)\\s+days?");

    public List<ParsedRequirement> parse(String content, int defaultDueDays) {
        List<ParsedRequirement> out = new ArrayList<>();
        if (content == null || content.isBlank()) return out;

        String[] lines = content.replace("\r\n", "\n").split("\n");
        StringBuilder block = new StringBuilder();
        String blockId = null;

        for (String raw : lines) {
            String line = raw.strip();
            if (line.isEmpty()) {
                flushBlock(block, blockId, defaultDueDays, out);
                block = new StringBuilder();
                blockId = null;
                continue;
            }
            if (line.startsWith("#") && line.replace("#", "").strip().length() < 80) {
                continue;
            }

            ParsedRequirement single = parseLine(line, defaultDueDays);
            if (single != null) {
                flushBlock(block, blockId, defaultDueDays, out);
                block = new StringBuilder();
                blockId = null;
                out.add(single);
                continue;
            }

            Matcher idMatch = REQ_ID.matcher(line);
            if (idMatch.matches()) {
                flushBlock(block, blockId, defaultDueDays, out);
                block = new StringBuilder();
                blockId = idMatch.group(1) != null && idMatch.group(1).contains(".")
                        ? idMatch.group(1) : line.substring(0, line.indexOf(':') > 0 ? line.indexOf(':') : Math.min(8, line.length())).trim();
                block.append(idMatch.group(idMatch.groupCount()).strip());
            } else if (block.length() > 0) {
                block.append(' ').append(line);
            }
        }
        flushBlock(block, blockId, defaultDueDays, out);
        return out;
    }

    private void flushBlock(StringBuilder block, String blockId, int defaultDueDays, List<ParsedRequirement> out) {
        if (block == null || block.isEmpty()) return;
        ParsedRequirement p = buildRequirement(blockId, block.toString().strip(), defaultDueDays);
        if (p != null) out.add(p);
    }

    private ParsedRequirement parseLine(String line, int defaultDueDays) {
        Matcher bullet = BULLET.matcher(line);
        if (bullet.matches()) {
            return buildRequirement(null, bullet.group(1).strip(), defaultDueDays);
        }
        Matcher shall = SHALL.matcher(line);
        if (shall.matches()) {
            return buildRequirement(null, shall.group(1).strip(), defaultDueDays);
        }
        Matcher idMatch = REQ_ID.matcher(line);
        if (idMatch.matches()) {
            String id = line.split("[:.]")[0].strip();
            return buildRequirement(id, idMatch.group(idMatch.groupCount()).strip(), defaultDueDays);
        }
        return null;
    }

    private ParsedRequirement buildRequirement(String reqId, String text, int defaultDueDays) {
        if (text == null || text.length() < 8) return null;

        Task.Priority priority = detectPriority(text);
        text = PRIORITY_TAG.matcher(text).replaceAll("").strip();
        LocalDate due = detectDueDate(text, defaultDueDays);
        text = DUE_ISO.matcher(text).replaceAll("").strip();
        text = WITHIN_DAYS.matcher(text).replaceAll("").strip();

        String title = text.length() > 120 ? text.substring(0, 117) + "…" : text;
        String desc = reqId != null ? "SRS " + reqId + ": " + text : "SRS: " + text;

        return new ParsedRequirement(reqId, title, desc, priority, due);
    }

    private Task.Priority detectPriority(String text) {
        Matcher m = PRIORITY_TAG.matcher(text);
        if (m.find()) {
            String tag = m.group(1) != null ? m.group(1).toUpperCase() : m.group(2).toUpperCase();
            if ("URGENT".equals(tag) || "P1".equals(tag)) return Task.Priority.URGENT;
            if ("HIGH".equals(tag) || "P2".equals(tag)) return Task.Priority.HIGH;
            if ("LOW".equals(tag) || "P4".equals(tag)) return Task.Priority.LOW;
            return Task.Priority.MEDIUM;
        }
        String lower = text.toLowerCase();
        if (lower.contains("critical") || lower.contains("security") || lower.contains("urgent")
                || lower.contains("must ") || lower.contains("mandatory")) {
            return Task.Priority.URGENT;
        }
        if (lower.contains("shall ") || lower.contains("required") || lower.contains("important")) {
            return Task.Priority.HIGH;
        }
        if (lower.contains("should ") || lower.contains("recommended")) {
            return Task.Priority.MEDIUM;
        }
        if (lower.contains("may ") || lower.contains("optional") || lower.contains("nice to have")) {
            return Task.Priority.LOW;
        }
        return Task.Priority.MEDIUM;
    }

    private LocalDate detectDueDate(String text, int defaultDueDays) {
        Matcher iso = DUE_ISO.matcher(text);
        if (iso.find()) {
            return LocalDate.parse(iso.group(1));
        }
        Matcher within = WITHIN_DAYS.matcher(text);
        if (within.find()) {
            return LocalDate.now().plusDays(Integer.parseInt(within.group(1)));
        }
        if (defaultDueDays > 0) {
            return LocalDate.now().plusDays(defaultDueDays);
        }
        return null;
    }
}
