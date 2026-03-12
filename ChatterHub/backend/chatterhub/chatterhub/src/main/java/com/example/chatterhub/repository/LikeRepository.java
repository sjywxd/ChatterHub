package com.example.chatterhub.repository;

import com.example.chatterhub.model.Like;
import com.example.chatterhub.model.Post;
import com.example.chatterhub.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface LikeRepository extends JpaRepository<Like, UUID> {

    Optional<Like> findByUserAndPost(User user, Post post);

    int countByPost(Post post);
}