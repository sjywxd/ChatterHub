import React, { useState } from "react"; 
import EmojiPicker from "./EmojiPicker";
import styles from "./Register.module.css";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function Register({ onSuccess }) {
  const navigate = useNavigate();

  const [step, setStep] = useState("register");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!email.trim() || !username.trim() || !avatar || !password) {
      setError("Заполните все поля и выберите эмодзи!");
      return;
    }

    if (password.length < 6) {
      setError("Пароль должен быть минимум 6 символов");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await axios.post("http://localhost:9090/api/auth/register", {
        email,
        username,
        avatar,
        password,
      });

      setStep("verify");
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка регистрации");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (code.length !== 6) {
      setError("Код должен состоять из 6 цифр");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.post("http://localhost:9090/api/auth/verify", {
        email,
        code,
      });

      const token = res.data.token;
      localStorage.setItem("token", token);

      onSuccess?.(token);
      navigate("/feed");
    } catch (err) {
      setError(err.response?.data?.token || "Неверный код");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>💬 ChatterHub</div>
          <p className={styles.subtitle}>
            Создай аккаунт и начни общение
          </p>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {step === "register" && (
          <form onSubmit={handleRegister} className={styles.form}>
            <div className={styles.formRow}>
              <EmojiPicker avatar={avatar} setAvatar={setAvatar} />
              <div className={styles.inputs}>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.input}
                />
                <input
                  type="text"
                  placeholder="@Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={styles.input}
                />

                {/* Поле пароля с глазиком */}
                <div className={styles.passwordWrapper}>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={styles.input}
                  />
                  <button
                    type="button"
                    className={styles.eyeButton}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>

              </div>
            </div>

            <button className={styles.button} disabled={loading}>
              {loading ? "Отправка..." : "Зарегистрироваться"}
            </button>
          </form>
        )}

        {step === "verify" && (
          <div className={styles.verifyBlock}>
            <p className={styles.verifyText}>
              Мы отправили код на <b>{email}</b>
            </p>

            <input
              type="text"
              placeholder="Введите 6-значный код"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              maxLength={6}
              className={styles.codeInput}
            />

            <button
              className={styles.button}
              onClick={handleVerify}
              disabled={loading}
            >
              {loading ? "Проверка..." : "Подтвердить"}
            </button>
          </div>
        )}

        {step === "register" && (
          <p className={styles.switchAuth}>
            Уже есть аккаунт?{" "}
            <Link to="/login" className={styles.link}>
              Войти
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default Register;
