package com.example.chatterhub.service;

import com.example.chatterhub.dto.CommentResponse;
import com.example.chatterhub.dto.PostRequest;
import com.example.chatterhub.dto.PostResponse;
import com.example.chatterhub.model.Post;
import com.example.chatterhub.model.User;
import com.example.chatterhub.repository.PostRepository;
import com.example.chatterhub.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final LikeService likeService;
    private final CommentService commentService;

    public PostService(PostRepository postRepository,
                       UserRepository userRepository,
                       LikeService likeService,
                       CommentService commentService) {
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.likeService = likeService;
        this.commentService = commentService;
    }

    public PostResponse createPost(String userEmail, PostRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        Post post = new Post();
        post.setUser(user);
        post.setContent(request.getContent());
        postRepository.save(post);

        return mapToPostResponse(post, user);
    }

    public List<PostResponse> getAllPosts(String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(post -> mapToPostResponse(post, currentUser))
                .collect(Collectors.toList());
    }


    public List<PostResponse> getPostsByUser(String userEmail, String currentUserEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        return postRepository.findByUser(user).stream()
                .map(post -> mapToPostResponse(post, currentUser))
                .collect(Collectors.toList());
    }

    public boolean toggleLike(String userEmail, UUID postId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Пост не найден"));
        return likeService.toggleLike(user, post);
    }

    public CommentResponse addComment(String userEmail, UUID postId, String content) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Пост не найден"));

        var comment = commentService.addComment(user, post, content);
        return new CommentResponse(
                comment.getId(),
                comment.getUser().getUsername(),
                comment.getUser().getAvatar(),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }

    private PostResponse mapToPostResponse(Post post, User currentUser) {
        int likeCount = likeService.countLikes(post);
        boolean likedByCurrentUser = likeService.isLikedByUser(currentUser, post);
        List<CommentResponse> comments = commentService.getComments(post).stream()
                .map(c -> new CommentResponse(
                        c.getId(),
                        c.getUser().getUsername(),
                        c.getUser().getAvatar(),
                        c.getContent(),
                        c.getCreatedAt()
                ))
                .collect(Collectors.toList());

        return new PostResponse(
                post.getId(),
                post.getUser().getUsername(),
                post.getUser().getAvatar(),
                post.getContent(),
                post.getCreatedAt(),
                likeCount,
                likedByCurrentUser,
                comments
        );
    }
}