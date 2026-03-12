import React, { useState, useEffect } from "react";
import styles from "./EmojiPicker.module.css";
import emojiList from "./emojiList"; 

export default function EmojiPicker({ avatar, setAvatar }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filteredEmojis, setFilteredEmojis] = useState(emojiList);

  useEffect(() => {
    if (!search) {
      setFilteredEmojis(emojiList);
      return;
    }
    const filtered = emojiList.filter(e =>
      e.name.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredEmojis(filtered);
  }, [search]);

  return (
    <div className={styles.container}>
      <div 
        className={styles.avatarCircle} 
        onClick={() => setIsOpen(!isOpen)}
      >
        {avatar || "😀"}
      </div>

      {isOpen && (
        <div className={styles.picker}>
          <input
            type="text"
            placeholder="Поиск эмодзи..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={styles.search}
          />
          <div className={styles.grid}>
            {filteredEmojis.map(e => (
              <div
                key={e.emoji}
                className={styles.emojiItem}
                title={e.name}
                onClick={() => {
                  setAvatar(e.emoji);
                  setIsOpen(false);
                  setSearch("");
                }}
              >
                {e.emoji}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}