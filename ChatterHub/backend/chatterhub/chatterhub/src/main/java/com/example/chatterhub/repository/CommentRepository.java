package com.example.chatterhub.repository;

import com.example.chatterhub.model.Comment;
import com.example.chatterhub.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CommentRepository extends JpaRepository<Comment, UUID> {

    List<Comment> findByPostOrderByCreatedAtAsc(Post post);
}