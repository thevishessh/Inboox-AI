package com.inbooxai.service;

import com.inbooxai.dto.GenerationRequest;
import com.inbooxai.model.EmailDraft;
import com.inbooxai.model.User;
import com.inbooxai.repository.EmailDraftRepository;
import com.inbooxai.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;

@Service
public class EmailDraftService {

    static final int MAX_EMAIL_CHARS = 10_000;
    static final int MAX_TONE_CHARS = 40;
    // llama-3.3-70b-versatile was shut down on Groq on 2026-08-16
    private static final String MODEL = "openai/gpt-oss-120b";

    private final EmailDraftRepository repository;
    private final UserRepository userRepository;
    private final RestClient restClient;

    public EmailDraftService(
            EmailDraftRepository repository,
            UserRepository userRepository,
            @Value("${groq.api.key}") String groqApiKey
    ) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.restClient = RestClient.builder()
                .baseUrl("https://api.groq.com/openai/v1/chat/completions")
                .defaultHeader("Authorization", "Bearer " + groqApiKey)
                .build();
    }

    private static User currentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getPrincipal() instanceof User u ? u : null;
    }

    /** Starts a fresh allowance when a new calendar month begins. */
    public static void rollCreditPeriod(User user) {
        String month = YearMonth.now().toString();
        if (!month.equals(user.getCreditsPeriod())) {
            user.setCreditsPeriod(month);
            user.setUsedCredits(0);
        }
    }

    /** Who signs the reply, from the profile; empty when the profile has no name. */
    public static String senderLine(User user) {
        String name = String.join(" ",
                user.getFirstName() == null ? "" : user.getFirstName().trim(),
                user.getLastName() == null ? "" : user.getLastName().trim()).trim();
        if (name.isEmpty()) return "";
        String role = user.getRole() == null || user.getRole().isBlank() ? "" : user.getRole().trim();
        String company = user.getCompany() == null || user.getCompany().isBlank() ? "" : user.getCompany().trim();
        String title = role.isEmpty() ? company : company.isEmpty() ? role : role + ", " + company;
        return " Sign off with the name " + name + (title.isEmpty() ? "" : " and, on the line below it, " + title) + ".";
    }

    public String generateReply(GenerationRequest request) {
        String content = request.getEmailContent();
        if (content == null || content.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Paste the email you want to reply to.");
        }
        if (content.length() > MAX_EMAIL_CHARS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "That email is too long. Keep it under 10,000 characters.");
        }
        String tone = request.getTone() == null || request.getTone().isBlank() ? "Professional" : request.getTone().trim();
        if (tone.length() > MAX_TONE_CHARS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a shorter tone.");
        }

        User user = currentUser();
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in again.");
        }
        rollCreditPeriod(user);
        if (user.getUsedCredits() >= user.getTotalCredits()) {
            throw new ResponseStatusException(HttpStatus.PAYMENT_REQUIRED,
                    "You have used all " + user.getTotalCredits() + " replies for this month.");
        }

        String length = user.getResponseLength() == null ? "Keep it as short as the email allows." : "Length: " + user.getResponseLength() + ".";
        String system = "You write email replies on the user's behalf. Write the reply in a " + tone + " tone. " + length
                + senderLine(user)
                + " Never invent facts such as dates, amounts, names or commitments; where one is needed, write a placeholder in square brackets, like [date]."
                + " Output only the reply email, ready to send: no preamble, no notes, no options.";

        String reply;
        try {
            Map<String, Object> body = Map.of(
                "model", MODEL,
                "messages", List.of(
                    Map.of("role", "system", "content", system),
                    Map.of("role", "user", "content", "Write a reply to this email:\n\n" + content)
                ),
                "temperature", 0.7
            );

            Map<String, Object> response = restClient.post()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            if (response == null || !response.containsKey("choices")) {
                throw new RuntimeException("Empty or invalid response from Groq API");
            }

            List<Map<String, Object>> choices = (List<Map<String, Object>>) response.get("choices");
            Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
            reply = (String) message.get("content");
            if (reply == null || reply.isBlank()) {
                throw new RuntimeException("Groq returned an empty reply");
            }
            // the model ends some lines with markdown hard breaks ("  "); an email has no use for them
            reply = reply.replaceAll("[ \\t]+(\\r?\\n)", "$1").trim();
        } catch (Exception e) {
            System.err.println("ERROR: Failed to generate reply via Groq: " + e.getMessage());
            // A canned reply here looked like a real draft and hid every outage; fail visibly instead
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The AI service could not generate a reply. Please try again.");
        }

        try {
            user.setUsedCredits(user.getUsedCredits() + 1);
            userRepository.save(user);
            EmailDraft draft = EmailDraft.builder()
                    .content(reply)
                    .tone(tone)
                    .createdAt(LocalDateTime.now())
                    .user(user)
                    .build();
            draft.setOriginalEmail(content);
            repository.save(draft);
        } catch (Exception e) {
            // The reply is still good; losing its history entry must not lose the reply
            System.err.println("WARNING: Could not save draft or credit use: " + e.getMessage());
        }
        return reply;
    }

    public List<EmailDraft> getHistory() {
        User user = currentUser();
        return user == null ? List.of() : repository.findByUserOrderByCreatedAtDesc(user);
    }
}
