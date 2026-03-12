package com.example.chatterhub.controller;

import com.example.chatterhub.dto.LoginRequest;
import com.example.chatterhub.dto.RegisterRequest;
import com.example.chatterhub.model.User;
import com.example.chatterhub.repository.UserRepository;
import com.example.chatterhub.security.JwtService;
import com.example.chatterhub.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder passwordEncoder;

    public AuthController(AuthService authService, UserRepository userRepository, JwtService jwtService, BCryptPasswordEncoder passwordEncoder) {
        this.authService = authService;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequest request) {
        authService.register(request);
        return ResponseEntity.ok("Verification code sent to email");
    }

    @PostMapping("/login")
    public ResponseEntity<VerifyResponse> login(@RequestBody LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        if (!user.isVerified()) {
            throw new RuntimeException("Пользователь не подтвердил email");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Неверный пароль");
        }

        String token = jwtService.generateToken(user.getEmail());
        return ResponseEntity.ok(new VerifyResponse(token));
    }

    @PostMapping("/verify")
    public ResponseEntity<VerifyResponse> verifyCode(@RequestBody VerifyRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(new VerifyResponse("Пользователь не найден"));
        }

        User user = userOpt.get();

        if (user.isVerified()) {
            return ResponseEntity.badRequest().body(new VerifyResponse("Пользователь уже подтверждён"));
        }

        String savedCode = user.getVerificationCode().trim();
        String inputCode = request.getCode().trim();

        if (!savedCode.equals(inputCode)) {
            return ResponseEntity
                    .badRequest()
                    .body(new VerifyResponse("Неверный код"));
        }

        user.setVerified(true);
        user.setVerificationCode(null);
        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail());
        return ResponseEntity.ok(new VerifyResponse(token));
    }

    public static class VerifyRequest {
        private String email;
        private String code;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
    }

    public static class VerifyResponse {
        private String token;

        public VerifyResponse(String token) { this.token = token; }

        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
    }
}