package com.example.chatterhub.controller;

import com.example.chatterhub.dto.UserResponse;
import com.example.chatterhub.model.User;
import com.example.chatterhub.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserResponse>> searchUsers(@RequestParam String query) {
        List<User> users = userRepository.findByUsernameContainingIgnoreCase(query);
        List<UserResponse> result = users.stream()
                .map(u -> new UserResponse(u.getId(), u.getUsername(), u.getAvatar()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }
}