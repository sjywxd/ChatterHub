import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import styles from "./SearchUsers.module.css";

function SearchUsers() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);

    try {
      const res = await axios.get(
        `http://localhost:9090/api/users/search?query=${query}`
      );
      setResults(res.data);
    } catch (err) {
      console.error("Search error:", err);
      alert("Ошибка поиска: " + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.layout}>
      <Sidebar />

      <div className={styles.mainContent}>
        <h2>Поиск пользователей</h2>

        <div className={styles.searchBox}>
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Введите ник"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            className={styles.searchButton}
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? "Поиск..." : "Найти"}
          </button>
        </div>

        <div className={styles.results}>
          {results.length === 0 && !loading && (
            <p style={{ color: "#aaa", marginTop: "20px" }}>Результатов нет</p>
          )}

          {results.map((user) => (
            <div
              key={user.id}
              className={styles.userCard}
              onClick={() => navigate(`/user/${user.id}`)}
            >
              <span className={styles.avatar}>{user.avatar || "👤"}</span>
              <span className={styles.username}>{user.username}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SearchUsers;