package com.example.chatterhub.service;

import com.example.chatterhub.dto.RegisterRequest;
import com.example.chatterhub.model.User;
import com.example.chatterhub.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Random;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final MailService mailService;
    private final Random random = new Random();
    private final BCryptPasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, MailService mailService) {
        this.userRepository = userRepository;
        this.mailService = mailService;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    public void register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email уже зарегистрирован");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username уже занят");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setUsername(request.getUsername());
        user.setAvatar(request.getAvatar());
        user.setVerified(false);

        String hashedPassword = passwordEncoder.encode(request.getPassword());
        user.setPassword(hashedPassword);

        String code = String.format("%06d", random.nextInt(900000) + 100000);
        user.setVerificationCode(code);

        userRepository.save(user);

        mailService.sendCode(user.getEmail(), code);
    }

    public boolean checkPassword(String rawPassword, String hashedPassword) {
        return passwordEncoder.matches(rawPassword, hashedPassword);
    }
}
