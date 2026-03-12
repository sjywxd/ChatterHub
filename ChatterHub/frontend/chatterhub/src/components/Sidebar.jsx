import React from "react";
import styles from "./Sidebar.module.css";
import { useNavigate } from "react-router-dom";

import feedIcon from "../assets/icons/feed.png";
import searchIcon from "../assets/icons/search.png";
import notificationsIcon from "../assets/icons/notifications.png";
import profileIcon from "../assets/icons/profile.png";
import logoutIcon from "../assets/icons/logout.png";

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className={styles.sidebar}>
      <button
        className={`${styles.navButton} ${styles.active}`}
        onClick={() => navigate("/feed")}
        aria-label="Лента новостей"
      >
        <img src={feedIcon} alt="Лента" className={styles.icon} />
      </button>

      <button
        className={styles.navButton}
        onClick={() => navigate("/search")}
        aria-label="Поиск пользователей"
      >
        <img src={searchIcon} alt="Поиск" className={styles.icon} />
      </button>

      <button
        className={styles.navButton}
        onClick={() => navigate("/notifications")}
        aria-label="Уведомления"
      >
        <img src={notificationsIcon} alt="Уведомления" className={styles.icon} />
      </button>

      <button
        className={styles.navButton}
        onClick={() => navigate("/profile")}
        aria-label="Профиль"
      >
        <img src={profileIcon} alt="Профиль" className={styles.icon} />
      </button>

      <button
        className={styles.navButton}
        onClick={handleLogout}
        aria-label="Выйти из аккаунта"
      >
        <img src={logoutIcon} alt="Выйти" className={styles.icon} />
      </button>
    </div>
  );
}
