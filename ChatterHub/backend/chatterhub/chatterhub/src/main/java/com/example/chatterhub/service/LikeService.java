package com.example.chatterhub.service;

import com.example.chatterhub.model.Like;
import com.example.chatterhub.model.Post;
import com.example.chatterhub.model.User;
import com.example.chatterhub.repository.LikeRepository;
import org.springframework.stereotype.Service;

@Service
public class LikeService {

    private final LikeRepository likeRepository;

    public LikeService(LikeRepository likeRepository) {
        this.likeRepository = likeRepository;
    }

    public boolean toggleLike(User user, Post post) {
        return likeRepository.findByUserAndPost(user, post).map(like -> {
            likeRepository.delete(like);
            return false;
        }).orElseGet(() -> {
            Like newLike = new Like();
            newLike.setUser(user);
            newLike.setPost(post);
            likeRepository.save(newLike);
            return true;
        });
    }

    public boolean isLikedByUser(User user, Post post) {
        return likeRepository.findByUserAndPost(user, post).isPresent();
    }

    public int countLikes(Post post) {
        return likeRepository.countByPost(post);
    }
}