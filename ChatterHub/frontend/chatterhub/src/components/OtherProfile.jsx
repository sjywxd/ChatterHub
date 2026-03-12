import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Sidebar from "./Sidebar";
import styles from "./Profile.module.css";

function OtherProfile() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const resUser = await axios.get(`http://localhost:9090/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(resUser.data);

        const resPosts = await axios.get(`http://localhost:9090/api/posts/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPosts(resPosts.data);
      } catch (err) {
        console.error("Ошибка загрузки профиля:", err);
      }
    };
    fetchUser();
  }, [userId, token]);

  if (!user) return <p>Загрузка профиля...</p>;

  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.mainContent}>
        <div className={styles.post}>
          <h2>{user.username}</h2>
          <span>{user.avatar || "👤"}</span>
        </div>

        <div className={styles.posts}>
          {posts.map(post => (
            <div key={post.id} className={styles.post}>
              <div className={styles.postContent}>{post.content}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default OtherProfile;