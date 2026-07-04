import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { users } from "../data/users";
import { loginUser } from "../utils/auth";
import logo from "../images/logo.png";

export default function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const closeLogin = () => {
    navigate("/home");
  };

  const handleLogin = () => {
    const foundUser = users.find(
      (user) =>
        user.username === username &&
        user.password === password
    );

    if (!foundUser) {
      alert("Wrong username or password");
      return;
    }

    loginUser(foundUser);
    navigate("/home");
    window.location.reload();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.card} className="card" className="glass-card">
        <button style={styles.closeBtn} onClick={closeLogin}>
          ✕
        </button>

        <img src={logo} alt="BP Logo" style={styles.logo} />

        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Login to continue to BP Forecast Interface</p>

        <input
          style={styles.input}
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          style={styles.input}
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button style={styles.loginBtn} onClick={handleLogin}>
          Login
        </button>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.35)",
    backdropFilter: "blur(5px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },

  card: {
    position: "relative",
    width: "420px",
    background: "var(--glass)",
    borderRadius: "24px",
    padding: "35px",
    boxShadow: "0 20px 60px rgba(0,0,0,.25)",
    textAlign: "center",
    color: "var(--text)",
  },

  closeBtn: {
    position: "absolute",
    top: "18px",
    right: "18px",
    border: "none",
    background: "var(--green-light)",
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    cursor: "pointer",
    fontWeight: "800",
  },

  logo: {
    width: "75px",
    marginBottom: "15px",
  },

  title: {
    fontSize: "32px",
    marginBottom: "8px",
  },

  subtitle: {
    color: "#666",
    marginBottom: "25px",
  },

  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid #d7ded7",
    marginBottom: "14px",
    outline: "none",
    fontSize: "15px",
  },

  loginBtn: {
    width: "100%",
    padding: "14px",
    borderRadius: "12px",
    border: "none",
    background: "#0B5D3B",
    color: "white",
    fontWeight: "800",
    cursor: "pointer",
    marginTop: "8px",
  },
};