package com.inbooxai;

import com.inbooxai.controller.UserController;
import com.inbooxai.dto.AuthRequest;
import com.inbooxai.dto.GenerationRequest;
import com.inbooxai.model.User;
import com.inbooxai.repository.EmailDraftRepository;
import com.inbooxai.repository.UserRepository;
import com.inbooxai.service.AuthService;
import com.inbooxai.service.EmailDraftService;
import com.inbooxai.service.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.YearMonth;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ProductionRulesTest {

    @AfterEach
    void clearContext() {
        SecurityContextHolder.clearContext();
    }

    private static void signIn(User u) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(u, null, u.getAuthorities()));
    }

    private static AuthRequest request(String email, String password) {
        AuthRequest r = new AuthRequest();
        r.setEmail(email);
        r.setPassword(password);
        return r;
    }

    @Test
    void registerRejectsShortPasswordsAndMalformedEmails() {
        UserRepository repo = mock(UserRepository.class);
        AuthService s = new AuthService(repo, mock(PasswordEncoder.class), mock(JwtService.class), mock(AuthenticationManager.class));
        var shortPw = assertThrows(IllegalArgumentException.class, () -> s.register(request("a@example.com", "1234567")));
        assertEquals("Password must be 8 to 128 characters.", shortPw.getMessage());
        assertThrows(IllegalArgumentException.class, () -> s.register(request("not-an-email", "longenough")));
        verify(repo, never()).save(any());
    }

    private static EmailDraftService service() {
        return new EmailDraftService(mock(EmailDraftRepository.class), mock(UserRepository.class), "test-key");
    }

    @Test
    void generationIsRefusedOnceTheMonthsCreditsAreUsed() {
        User u = User.builder().email("a@example.com").build();
        u.setCreditsPeriod(YearMonth.now().toString());
        u.setUsedCredits(u.getTotalCredits());
        signIn(u);

        var e = assertThrows(ResponseStatusException.class,
                () -> service().generateReply(new GenerationRequest("Hi, can we meet?", "Friendly")));
        assertEquals(402, e.getStatusCode().value());
    }

    @Test
    void aNewMonthResetsUsedCredits() {
        User u = User.builder().email("a@example.com").build();
        u.setCreditsPeriod("2020-01");
        u.setUsedCredits(50);
        EmailDraftService.rollCreditPeriod(u);
        assertEquals(0, u.getUsedCredits());
        assertEquals(YearMonth.now().toString(), u.getCreditsPeriod());

        u.setUsedCredits(7);
        EmailDraftService.rollCreditPeriod(u);
        assertEquals(7, u.getUsedCredits(), "same month must keep the count");
    }

    @Test
    void generationRejectsEmptyAndOversizedEmails() {
        signIn(User.builder().email("a@example.com").build());
        assertEquals(400, assertThrows(ResponseStatusException.class,
                () -> service().generateReply(new GenerationRequest("  ", "Friendly"))).getStatusCode().value());
        assertEquals(400, assertThrows(ResponseStatusException.class,
                () -> service().generateReply(new GenerationRequest("x".repeat(10_001), "Friendly"))).getStatusCode().value());
    }

    @Test
    void passwordChangeNeedsTheCurrentPassword() {
        var encoder = new BCryptPasswordEncoder();
        User u = User.builder().email("a@example.com").password(encoder.encode("old-password")).build();
        signIn(u);
        UserRepository repo = mock(UserRepository.class);
        UserController c = new UserController();
        ReflectionTestUtils.setField(c, "userRepository", repo);
        ReflectionTestUtils.setField(c, "passwordEncoder", encoder);

        assertEquals(400, c.changePassword(Map.of("currentPassword", "wrong", "newPassword", "new-password")).getStatusCode().value());
        assertEquals(400, c.changePassword(Map.of("currentPassword", "old-password", "newPassword", "short")).getStatusCode().value());
        verify(repo, never()).save(any());

        assertEquals(200, c.changePassword(Map.of("currentPassword", "old-password", "newPassword", "new-password")).getStatusCode().value());
        assertTrue(encoder.matches("new-password", u.getPassword()));
    }

    @Test
    void repliesAreSignedWithTheProfileName() {
        User u = User.builder().email("a@example.com").firstName("Asha").lastName("Rao").role("Design Lead").build();
        assertEquals(" Sign off with the name Asha Rao and, on the line below it, Design Lead.", EmailDraftService.senderLine(u));
        u.setCompany("Northwind");
        assertEquals(" Sign off with the name Asha Rao and, on the line below it, Design Lead, Northwind.", EmailDraftService.senderLine(u));
        assertEquals("", EmailDraftService.senderLine(User.builder().email("a@example.com").build()));
    }

    @Test
    void avatarMustBeAnImageDataUrl() {
        signIn(User.builder().email("a@example.com").build());
        UserController c = new UserController();
        ReflectionTestUtils.setField(c, "userRepository", mock(UserRepository.class));
        User update = new User();
        update.setAvatarUrl("javascript:alert(1)");
        assertEquals(400, c.updateProfile(update).getStatusCode().value());
    }
}
