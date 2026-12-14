package com.inbooxai.service;

import com.inbooxai.dto.AuthRequest;
import com.inbooxai.dto.AuthResponse;
import com.inbooxai.model.User;
import com.inbooxai.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository repository, PasswordEncoder passwordEncoder, JwtService jwtService, AuthenticationManager authenticationManager) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    public AuthResponse register(AuthRequest request) {
        System.out.println("Attempting to register user: " + request.getEmail());
        if (isBlank(request.getEmail()) || isBlank(request.getPassword())) {
            throw new IllegalArgumentException("Email and password are required.");
        }
        request.setEmail(request.getEmail().trim());
        if (request.getEmail().length() > 254 || !request.getEmail().matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+")) {
            throw new IllegalArgumentException("Enter a valid email address.");
        }
        if (request.getPassword().length() < 8 || request.getPassword().length() > 128) {
            throw new IllegalArgumentException("Password must be 8 to 128 characters.");
        }
        // the unique index on email is not created (auto-index-creation is off), so check here
        if (repository.findFirstByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }
        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();
        try {
            repository.save(user);
            System.out.println("User saved successfully to MongoDB");
        } catch (Exception e) {
            System.err.println("CRITICAL: Failed to save user to MongoDB: " + e.getMessage());
            throw new RuntimeException("Database connection failed. Please check if your IP is whitelisted in MongoDB Atlas.");
        }
        var jwtToken = jwtService.generateToken(user);
        return AuthResponse.builder()
                .token(jwtToken)
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .build();
    }


    public AuthResponse authenticate(AuthRequest request) {
        var auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );
        var user = (User) auth.getPrincipal();
        var jwtToken = jwtService.generateToken(user);
        return AuthResponse.builder()
                .token(jwtToken)
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .build();
    }
}
