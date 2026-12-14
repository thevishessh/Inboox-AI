package com.inbooxai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.inbooxai.controller.UserController;
import com.inbooxai.dto.AuthRequest;
import com.inbooxai.model.User;
import com.inbooxai.repository.UserRepository;
import com.inbooxai.service.AuthService;
import com.inbooxai.service.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SecurityFixesTest {

    @AfterEach
    void clearContext() {
        SecurityContextHolder.clearContext();
    }

    private static User user(String role) {
        return User.builder().email("a@example.com").password("$2a$10$hash").role(role).build();
    }

    @Test
    void passwordHashIsNeverSerialized() throws Exception {
        String json = new ObjectMapper().writeValueAsString(user("USER"));
        assertFalse(json.contains("password"), json);
        assertFalse(json.contains("$2a$10$hash"), json);
    }

    @Test
    void jobTitleInRoleNeverBecomesAnAuthority() {
        var authorities = user("ADMIN").getAuthorities();
        assertEquals(1, authorities.size());
        assertEquals("USER", authorities.iterator().next().getAuthority());
    }

    private static AuthService authService(UserRepository repo) {
        return new AuthService(repo, mock(PasswordEncoder.class), mock(JwtService.class), mock(AuthenticationManager.class));
    }

    private static AuthRequest request(String email, String password) {
        AuthRequest r = new AuthRequest();
        r.setEmail(email);
        r.setPassword(password);
        return r;
    }

    @Test
    void registerRejectsAnEmailThatAlreadyExists() {
        UserRepository repo = mock(UserRepository.class);
        when(repo.findFirstByEmail("a@example.com")).thenReturn(Optional.of(user("USER")));

        var e = assertThrows(IllegalArgumentException.class,
                () -> authService(repo).register(request("a@example.com", "secret123")));
        assertEquals("An account with this email already exists.", e.getMessage());
        verify(repo, never()).save(any());
    }

    @Test
    void registerRejectsBlankEmailOrPassword() {
        UserRepository repo = mock(UserRepository.class);
        assertThrows(IllegalArgumentException.class, () -> authService(repo).register(request(" ", "secret123")));
        assertThrows(IllegalArgumentException.class, () -> authService(repo).register(request("a@example.com", null)));
        verify(repo, never()).save(any());
    }

    @Test
    void upgradeIsRefusedWithoutAPaymentStep() {
        User u = user("USER");
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(u, null, u.getAuthorities()));

        var res = new UserController().upgradePlan(Map.of("plan", "Enterprise"));

        assertEquals(501, res.getStatusCode().value());
        assertEquals("Free Starter", u.getCurrentPlan());
    }
}
