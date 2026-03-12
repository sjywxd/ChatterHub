package com.example.chatterhub.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class PostResponse {
    private UUID id;
    private String username;
    private String avatar;
    private String content;
    private LocalDateTime createdAt;

    private int likeCount;
    private boolean likedByCurrentUser;
    private List<CommentResponse> comments;

    public PostResponse(UUID id, String username, String avatar, String content, LocalDateTime createdAt,
                        int likeCount, boolean likedByCurrentUser, List<CommentResponse> comments) {
        this.id = id;
        this.username = username;
        this.avatar = avatar;
        this.content = content;
        this.createdAt = createdAt;
        this.likeCount = likeCount;
        this.likedByCurrentUser = likedByCurrentUser;
        this.comments = comments;
    }

    public UUID getId() { return id; }
    public String getUsername() { return username; }
    public String getAvatar() { return avatar; }
    public String getContent() { return content; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public int getLikeCount() { return likeCount; }
    public boolean isLikedByCurrentUser() { return likedByCurrentUser; }
    public List<CommentResponse> getComments() { return comments; }
}