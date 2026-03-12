package com.example.chatterhub.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public class CommentResponse {
    private UUID id;
    private String username;
    private String avatar;
    private String content;
    private LocalDateTime createdAt;

    public CommentResponse(UUID id, String username, String avatar, String content, LocalDateTime createdAt) {
        this.id = id;
        this.username = username;
        this.avatar = avatar;
        this.content = content;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public String getUsername() { return username; }
    public String getAvatar() { return avatar; }
    public String getContent() { return content; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}