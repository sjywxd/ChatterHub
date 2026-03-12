import React, { useEffect, useState } from "react";
import styles from "./Feed.module.css";
import axios from "axios";
import Sidebar from "./Sidebar";
import { useNavigate } from "react-router-dom";

export default function Feed() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [commentText, setCommentText] = useState({});

  const token = localStorage.getItem("token");
  if (!token) {
    navigate("/login");
    return null;
  }

  const fetchPosts = async () => {
    try {
      const res = await axios.get("http://localhost:9090/api/posts", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPosts(res.data);
    } catch (err) {
      console.error("Ошибка при загрузке ленты:", err);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      setLoading(true);
      const res = await axios.post(
        "http://localhost:9090/api/posts",
        { content },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPosts([res.data, ...posts]);
      setContent("");
    } catch (err) {
      console.error("Ошибка при создании поста:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await axios.post(
        `http://localhost:9090/api/posts/${postId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? { ...p, likeCount: res.data.likeCount, liked: res.data.liked }
            : p
        )
      );
    } catch (err) {
      console.error("LIKE ERROR:", err);
    }
  };

  const handleComment = async (postId) => {
    if (!commentText[postId]?.trim()) return;

    try {
      const res = await axios.post(
        `http://localhost:9090/api/posts/${postId}/comment`,
        { content: commentText[postId] },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? { ...p, comments: [...(p.comments || []), res.data] }
            : p
        )
      );

      setCommentText(prev => ({ ...prev, [postId]: "" }));
    } catch (err) {
      console.error("COMMENT ERROR:", err);
    }
  };

  return (
    <div className={styles.layout}>
      <Sidebar />

      <div className={styles.mainContent}>
        <form className={styles.createPost} onSubmit={handlePost}>
          <textarea
            placeholder="Что у вас нового?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className={styles.textarea}
          />
          <button className={styles.button} disabled={loading}>
            {loading ? "Отправка..." : "Опубликовать"}
          </button>
        </form>

        <div className={styles.posts}>
          {posts.map((post) => (
            <div key={post.id} className={styles.post}>
              <div className={styles.postHeader}>
                <span className={styles.avatar}>{post.avatar}</span>
                <span className={styles.username}>{post.username}</span>
                <span className={styles.date}>
                  {new Date(post.createdAt).toLocaleString()}
                </span>
              </div>

              <div className={styles.postContent}>
                {post.content}
              </div>

              <div className={styles.postActions}>
                <button
                  className={styles.likeButton}
                  onClick={() => handleLike(post.id)}
                >
                  {post.liked ? "💜" : "🤍"} {post.likeCount || 0}
                </button>
              </div>

              <div className={styles.comments}>
                {(post.comments || []).map(comment => (
                  <div key={comment.id} className={styles.comment}>
                    <strong>{comment.username}</strong>: {comment.content}
                  </div>
                ))}

                <div className={styles.commentInputBlock}>
                  <input
                    type="text"
                    placeholder="Написать комментарий..."
                    value={commentText[post.id] || ""}
                    onChange={(e) =>
                      setCommentText(prev => ({
                        ...prev,
                        [post.id]: e.target.value
                      }))
                    }
                    className={styles.commentInput}
                  />
                  <button
                    onClick={() => handleComment(post.id)}
                    className={styles.commentButton}
                  >
                    Отправить
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}