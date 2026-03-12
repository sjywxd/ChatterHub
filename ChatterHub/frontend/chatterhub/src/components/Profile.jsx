import React, { useState, useEffect } from "react";
import styles from "./Profile.module.css";
import axios from "axios";
import HeaderEditor from "./HeaderEditor";
import Sidebar from "./Sidebar";

const DEFAULT_AVATAR = "👤";

function Profile() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [editingHeader, setEditingHeader] = useState(false);
  const [commentText, setCommentText] = useState({});

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;

    axios.get("http://localhost:9090/api/profile/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(res => {
      setUser(res.data);

      return axios.get("http://localhost:9090/api/profile/me/posts", {
        headers: { Authorization: `Bearer ${token}` },
      });
    })
    .then(postsRes => setPosts(postsRes.data))
    .catch(err => {
      console.error("PROFILE ERROR:", err);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    });
  }, [token]);

  const handleHeaderSave = (headerImage) => {
    if (!token) return window.location.href = "/login";

    axios.post(
      "http://localhost:9090/api/profile/header",
      { headerImage },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then(() => {
      setUser(prev => ({ ...prev, headerImage }));
      setEditingHeader(false);
    })
    .catch(err => console.error("HEADER ERROR:", err));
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

  if (!user) return <p>Загрузка профиля...</p>;

  const avatarDisplay =
    user.avatar && user.avatar.trim() !== ""
      ? user.avatar
      : DEFAULT_AVATAR;

  return (
    <div className={styles.layout}>
      <Sidebar />

      <div className={styles.mainContent}>
        <div className={styles.header}>
          {user.headerImage ? (
            <img
              src={user.headerImage}
              alt="Header"
              className={styles.headerImage}
            />
          ) : (
            <div className={styles.headerPlaceholder}>
              Нарисуйте шапку профиля
            </div>
          )}
          <button
            onClick={() => setEditingHeader(true)}
            className={styles.editHeaderBtn}
          >
            Редактировать шапку
          </button>
        </div>

        <div className={styles.profileInfo}>
          <div className={styles.avatar}>{avatarDisplay}</div>
          <h2 className={styles.username}>{user.username}</h2>
        </div>

        {editingHeader && (
          <HeaderEditor
            initialImage={user.headerImage}
            onSave={handleHeaderSave}
            onCancel={() => setEditingHeader(false)}
          />
        )}

        <div className={styles.posts}>
          {posts.length === 0 ? (
            <p>Пока нет публикаций...</p>
          ) : (
            posts.map(post => (
              <div key={post.id} className={styles.post}>
                <div className={styles.postHeader}>
                  <span className={styles.avatar}>{avatarDisplay}</span>
                  <span className={styles.username}>{user.username}</span>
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
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;