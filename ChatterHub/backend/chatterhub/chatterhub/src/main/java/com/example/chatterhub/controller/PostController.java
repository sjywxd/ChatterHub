package com.example.chatterhub.controller;

import com.example.chatterhub.dto.PostRequest;
import com.example.chatterhub.dto.PostResponse;
import com.example.chatterhub.dto.UserResponse;
import com.example.chatterhub.model.Comment;
import com.example.chatterhub.model.Post;
import com.example.chatterhub.model.User;
import com.example.chatterhub.repository.PostRepository;
import com.example.chatterhub.repository.UserRepository;
import com.example.chatterhub.security.JwtService;
import com.example.chatterhub.service.PostService;
import com.example.chatterhub.service.LikeService;
import com.example.chatterhub.service.CommentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;
    private final JwtService jwtService;
    private final LikeService likeService;
    private final CommentService commentService;
    private final UserRepository userRepository;
    private final PostRepository postRepository;

    public PostController(PostService postService,
                          JwtService jwtService,
                          LikeService likeService,
                          CommentService commentService,
                          UserRepository userRepository,
                          PostRepository postRepository) {
        this.postService = postService;
        this.jwtService = jwtService;
        this.likeService = likeService;
        this.commentService = commentService;
        this.userRepository = userRepository;
        this.postRepository = postRepository;
    }

    @PostMapping
    public ResponseEntity<PostResponse> createPost(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody PostRequest request
    ) {
        String token = authHeader.replace("Bearer ", "");
        String userEmail = jwtService.extractEmail(token);

        PostResponse post = postService.createPost(userEmail, request);
        return ResponseEntity.ok(post);
    }

    @GetMapping
    public ResponseEntity<List<PostResponse>> getAllPosts(
            @RequestHeader("Authorization") String authHeader
    ) {
        String token = authHeader.replace("Bearer ", "");
        String userEmail = jwtService.extractEmail(token);

        List<PostResponse> posts = postService.getAllPosts(userEmail);
        return ResponseEntity.ok(posts);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PostResponse>> getPostsByUserId(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable String userId
    ) {
        String token = authHeader.replace("Bearer ", "");
        String currentUserEmail = jwtService.extractEmail(token);

        UUID targetUserId;
        try {
            targetUserId = UUID.fromString(userId);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Collections.emptyList());
        }

        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Пользователь не найден"));

        List<PostResponse> posts = postService.getPostsByUser(targetUser.getEmail(), currentUserEmail);

        return ResponseEntity.ok(posts);
    }

    @PostMapping("/{postId}/like")
    public ResponseEntity<?> likePost(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable UUID postId
    ) {
        String token = authHeader.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        boolean liked = likeService.toggleLike(user, post);
        int likeCount = likeService.countLikes(post);

        return ResponseEntity.ok(new LikeResponse(liked, likeCount));
    }

    @PostMapping("/{postId}/comment")
    public ResponseEntity<?> addComment(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable UUID postId,
            @RequestBody CommentRequest request
    ) {
        String token = authHeader.replace("Bearer ", "");
        String email = jwtService.extractEmail(token);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        Comment comment = commentService.addComment(user, post, request.getContent());

        return ResponseEntity.ok(comment);
    }

    public static class CommentRequest {
        private String content;
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
    }

    public static class LikeResponse {
        private boolean liked;
        private int likeCount;

        public LikeResponse(boolean liked, int likeCount) {
            this.liked = liked;
            this.likeCount = likeCount;
        }

        public boolean isLiked() { return liked; }
        public int getLikeCount() { return likeCount; }
    }
}