package com.example.chatterhub.controller;

import com.example.chatterhub.dto.PostResponse;
import com.example.chatterhub.model.User;
import com.example.chatterhub.repository.UserRepository;
import com.example.chatterhub.security.JwtService;
import com.example.chatterhub.service.PostService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PostService postService;

    public ProfileController(UserRepository userRepository, JwtService jwtService, PostService postService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.postService = postService;
    }

    @PostMapping("/header")
    public ResponseEntity<?> updateHeader(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody HeaderRequest request) {

        String token = authHeader.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        user.setHeaderImage(request.getHeaderImage());
        userRepository.save(user);

        return ResponseEntity.ok("Header updated");
    }

    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        return ResponseEntity.ok(user);
    }

    // Получаем посты текущего пользователя
    @GetMapping("/me/posts")
    public ResponseEntity<List<PostResponse>> getMyPosts(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        List<PostResponse> posts = postService.getPostsByUser(email, email);
        return ResponseEntity.ok(posts);
    }

    public static class HeaderRequest {
        private String headerImage;

        public String getHeaderImage() { return headerImage; }
        public void setHeaderImage(String headerImage) { this.headerImage = headerImage; }
    }
}