package com.example.chatterhub.dto;

import java.util.UUID;

public class UserResponse {
    private final UUID id;
    private final String username;
    private final String avatar;

    public UserResponse(UUID id, String username, String avatar) {
        this.id = id;
        this.username = username;
        this.avatar = avatar;
    }

    public UUID getId() { return id; }
    public String getUsername() { return username; }
    public String getAvatar() { return avatar; }
}