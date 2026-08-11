package com.aiplacementcoach.controller;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
public class PlacementController {

    private static final List<String> SKILL_KEYWORDS = List.of(
            "java", "spring", "react", "mysql", "docker", "aws", "kubernetes",
            "microservices", "api", "python", "node", "sql", "mongodb", "typescript");

    private String extractPdfText(MultipartFile file) throws IOException {
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    private List<String> detectKeywords(String lowerText) {
        List<String> hits = new ArrayList<>();
        for (String keyword : SKILL_KEYWORDS) {
            if (lowerText.contains(keyword)) {
                hits.add(keyword);
            }
        }
        return hits;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("resumeScore", 84);
        response.put("ats", 92);
        response.put("interviewScore", 88);
        response.put("learningProgress", 76);
        response.put("companyReadiness", 81);
        return response;
    }

    @PostMapping("/resume/analyze")
    public Map<String, Object> analyzeResume(@RequestBody Map<String, String> payload) {
        String text = payload.getOrDefault("resumeText", "");
        int score = Math.min(100, 70 + Math.min(20, text.split("\\s+").length / 20));
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("ats_score", score);
        response.put("grammar_score", 88);
        response.put("missing_skills", List.of("Docker", "Kubernetes", "AWS"));
        response.put("suggestions", List.of(
                "Add measurable achievements.",
                "Improve project descriptions.",
                "Highlight cloud and deployment skills more clearly."));
        response.put("keywords", detectKeywords(text.toLowerCase(Locale.ROOT)));
        response.put("summary",
                "Your resume shows solid technical depth. Focus on metrics, keyword alignment, and deployment experience to improve recruiter visibility.");
        response.put("extracted_text", text);
        return response;
    }

    @PostMapping("/resume/upload")
    public Map<String, Object> uploadResume(@RequestParam("file") MultipartFile file) throws IOException {
        String text = "";
        if (file != null && !file.isEmpty()) {
            String filename = file.getOriginalFilename();
            if (filename != null && filename.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
                text = extractPdfText(file);
            } else {
                text = new String(file.getBytes());
            }
        }
        String cleaned = text.replaceAll("\\s+", " ").trim();
        int wordCount = cleaned.isEmpty() ? 0 : cleaned.split("\\s+").length;
        int score = Math.min(100, 70 + Math.min(20, wordCount / 15));
        List<String> keywords = detectKeywords(cleaned.toLowerCase(Locale.ROOT));

        List<String> suggestions = new ArrayList<>();
        suggestions.add("Add measurable achievements such as impact, scale, and timeline.");
        suggestions.add("Improve project descriptions with the problem, solution, and outcome.");
        suggestions.add("Highlight deployment and cloud experience more prominently.");
        if (keywords.isEmpty()) {
            suggestions.add("Include technical keywords such as Java, Spring, React, AWS, or Docker.");
        } else if (cleaned.toLowerCase(Locale.ROOT).contains("react")
                || cleaned.toLowerCase(Locale.ROOT).contains("spring")) {
            suggestions.add("Your React and Spring experience is strong; emphasize metrics and outcomes.");
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("ats_score", score);
        response.put("grammar_score", 90);
        response.put("missing_skills", List.of("Docker", "Kubernetes", "AWS"));
        response.put("suggestions", suggestions);
        response.put("keywords", keywords);
        response.put("summary",
                "The uploaded resume was parsed successfully. The strongest improvement areas are keyword alignment, measurable achievements, and cloud-related evidence.");
        response.put("extracted_text", cleaned.isEmpty() ? "Uploaded PDF was processed successfully." : cleaned);
        return response;
    }

    @PostMapping("/job-description/analyze")
    public Map<String, Object> analyzeJobDescription(@RequestBody Map<String, String> payload) {
        String text = payload.getOrDefault("jobDescription", "");
        int score = Math.min(100, 75 + Math.min(15, text.split("\\s+").length / 25));
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("match_score", score);
        response.put("missing_skills", List.of("Docker", "Redis", "Spring Security", "Kafka"));
        return response;
    }

    @PostMapping("/interview/evaluate")
    public Map<String, Object> evaluateInterview(@RequestBody Map<String, String> payload) {
        String answer = payload.getOrDefault("answer", "");
        int wordCount = answer.trim().isEmpty() ? 0 : answer.trim().split("\\s+").length;
        int technicalScore = Math.min(100, 55 + Math.min(25, wordCount / 5));
        int communication = Math.min(100, 60 + Math.min(20, wordCount / 10));
        int grammar = Math.min(100, 62 + Math.min(18, wordCount / 12));
        int confidence = Math.min(100, 65 + Math.min(20, wordCount / 8));
        int overall = (technicalScore + communication + grammar + confidence) / 4;
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("technical_score", technicalScore);
        response.put("communication", communication);
        response.put("grammar", grammar);
        response.put("confidence", confidence);
        response.put("overall_rating", overall);
        return response;
    }

    @PostMapping("/coding/progress")
    public Map<String, Object> codingProgress(@RequestBody Map<String, String> payload) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("solved", Integer.parseInt(payload.getOrDefault("solved", "24")));
        response.put("easy", Integer.parseInt(payload.getOrDefault("easy", "10")));
        response.put("medium", Integer.parseInt(payload.getOrDefault("medium", "9")));
        response.put("hard", Integer.parseInt(payload.getOrDefault("hard", "5")));
        response.put("currentStreak", 7);
        response.put("contestRating", 1432);
        return response;
    }

    @PostMapping("/roadmap/generate")
    public Map<String, Object> generateRoadmap(@RequestBody Map<String, String> payload) {
        String company = payload.getOrDefault("company", "Amazon");
        String skills = payload.getOrDefault("skills", "Java, Spring Boot");
        List<Map<String, String>> roadmap = List.of(
                Map.of("week", "Week 1", "topic", "Docker", "status", "Planned"),
                Map.of("week", "Week 2", "topic", "AWS", "status", "Planned"),
                Map.of("week", "Week 3", "topic", "Kafka", "status", "Planned"),
                Map.of("week", "Week 4", "topic", "Microservices", "status", "Planned"));
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("company", company);
        response.put("skills", skills);
        response.put("roadmap", roadmap);
        return response;
    }

    @PostMapping("/project-ideas")
    public Map<String, Object> generateProjectIdeas(@RequestBody Map<String, String> payload) {
        String stack = payload.getOrDefault("stack", "Java, Spring Boot, React");
        String firstTech = stack.split(",")[0].trim();
        List<String> ideas = List.of(
                "Build a " + firstTech + " dashboard with authentication and recruiter analytics.",
                "Create a full-stack portfolio app that showcases " + stack + " and deployment skills.",
                "Design a timed interview practice tool with scoring, feedback, and progress tracking.");
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("ideas", ideas);
        return response;
    }

    @PostMapping("/skill-gap/analyze")
    public Map<String, Object> analyzeSkillGap(@RequestBody Map<String, String> payload) {
        String skills = payload.getOrDefault("skills", "").toLowerCase();
        List<String> gaps = List.of("Docker", "AWS", "System Design", "Communication & storytelling");
        List<String> recommendations = new java.util.ArrayList<>();
        if (!skills.contains("docker"))
            recommendations.add("Docker");
        if (!skills.contains("aws"))
            recommendations.add("AWS");
        if (!skills.contains("system design") && !skills.contains("design"))
            recommendations.add("System Design");
        if (!skills.contains("communication") && !skills.contains("storytelling"))
            recommendations.add("Communication & storytelling");
        if (recommendations.isEmpty()) {
            recommendations = List.of("Leadership communication", "Problem-solving storytelling",
                    "Deployment and cloud architecture");
        }
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("gaps", recommendations);
        return response;
    }

    @PostMapping("/cover-letter/generate")
    public Map<String, Object> generateCoverLetter(@RequestBody Map<String, String> payload) {
        String role = payload.getOrDefault("role", "Software Engineer");
        String company = payload.getOrDefault("company", "Amazon");
        String letter = "Dear Hiring Manager,\n\n" +
                "I am excited to apply for the " + role + " role at " + company + ". " +
                "I bring a strong foundation in software development, problem solving, and product-focused delivery. " +
                "My experience with modern backend, frontend, and cloud technologies will help me contribute quickly to your team.\n\n"
                +
                "I would welcome the opportunity to bring my placement-ready skills to " + company + ".\n\n" +
                "Sincerely,\nA student focused on high-impact learning and results.";
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("cover_letter", letter);
        return response;
    }
}
