package com.example.chatterhub.repository;

import com.example.chatterhub.model.Post;
import com.example.chatterhub.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PostRepository extends JpaRepository<Post, UUID> {

    List<Post> findByUser(User user);
    List<Post> findAllByOrderByCreatedAtDesc();
}