package com.inbooxai.controller;

import com.inbooxai.model.User;
import com.inbooxai.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import org.springframework.security.crypto.password.PasswordEncoder;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private static boolean tooLong(String s, int max) {
        return s != null && s.length() > max;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User)) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(auth.getPrincipal());
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody User profileUpdate) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User)) {
            return ResponseEntity.status(401).build();
        }
        
        if (tooLong(profileUpdate.getFirstName(), 60) || tooLong(profileUpdate.getLastName(), 60)
                || tooLong(profileUpdate.getRole(), 80) || tooLong(profileUpdate.getCompany(), 80)
                || tooLong(profileUpdate.getBio(), 1000)) {
            return ResponseEntity.badRequest().body(Map.of("message", "One of the fields is too long."));
        }
        // a 2 MB image is about 2.8 million characters as a data URL
        if (tooLong(profileUpdate.getAvatarUrl(), 3_000_000)
                || (profileUpdate.getAvatarUrl() != null && !profileUpdate.getAvatarUrl().isEmpty() && !profileUpdate.getAvatarUrl().startsWith("data:image/"))) {
            return ResponseEntity.badRequest().body(Map.of("message", "The avatar must be an image under 2 MB."));
        }

        User user = (User) auth.getPrincipal();
        user.setFirstName(profileUpdate.getFirstName());
        user.setLastName(profileUpdate.getLastName());
        user.setBio(profileUpdate.getBio());
        user.setRole(profileUpdate.getRole());
        user.setCompany(profileUpdate.getCompany());
        user.setAvatarUrl(profileUpdate.getAvatarUrl());
        
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/settings")
    public ResponseEntity<?> updateSettings(@RequestBody User settingsUpdate) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User)) {
            return ResponseEntity.status(401).build();
        }

        User user = (User) auth.getPrincipal();
        user.setDefaultTone(settingsUpdate.getDefaultTone());
        user.setAiModel(settingsUpdate.getAiModel());
        user.setResponseLength(settingsUpdate.getResponseLength());
        if (settingsUpdate.getSettings() != null) {
            user.setSettings(settingsUpdate.getSettings());
        }
        user.setTwoFactorEnabled(settingsUpdate.isTwoFactorEnabled());
        
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @PostMapping("/me/password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> body) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User)) {
            return ResponseEntity.status(401).build();
        }
        User user = (User) auth.getPrincipal();
        String current = body.get("currentPassword");
        String next = body.get("newPassword");
        if (current == null || !passwordEncoder.matches(current, user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Your current password is not correct."));
        }
        if (next == null || next.length() < 8 || next.length() > 128) {
            return ResponseEntity.badRequest().body(Map.of("message", "Your new password must be 8 to 128 characters."));
        }
        user.setPassword(passwordEncoder.encode(next));
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Password changed."));
    }

    @PostMapping("/billing/upgrade")
    public ResponseEntity<?> upgradePlan(@RequestBody Map<String, String> planRequest) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User)) {
            return ResponseEntity.status(401).build();
        }

        // No payment step exists yet, so a client must never be able to grant itself a paid plan
        return ResponseEntity.status(501).body(Map.of("message", "Plan upgrades are not available yet."));
    }
}
