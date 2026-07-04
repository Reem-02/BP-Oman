import { useEffect, useState } from "react";
import { Eye, Type, Volume2, Settings as SettingsIcon } from "lucide-react";

export default function Settings() {
  const [iconSize, setIconSize] = useState(localStorage.getItem("iconSize") || "20");
  const [fontSize, setFontSize] = useState(localStorage.getItem("fontSize") || "regular");
  const [boldMode, setBoldMode] = useState(localStorage.getItem("boldMode") === "true");
  const [volume, setVolume] = useState(localStorage.getItem("notificationVolume") || "40");

  useEffect(() => {
    localStorage.setItem("iconSize", iconSize);
    localStorage.setItem("fontSize", fontSize);
    localStorage.setItem("boldMode", boldMode);
    localStorage.setItem("notificationVolume", volume);

    document.documentElement.style.setProperty("--user-icon-size", `${iconSize}px`);
    document.body.classList.toggle("font-small", fontSize === "small");
    document.body.classList.toggle("font-large", fontSize === "large");
    document.body.classList.toggle("bold-mode", boldMode);
  }, [iconSize, fontSize, boldMode, volume]);

  return (
    <main style={styles.page}>
      <h1 style={styles.title}><SettingsIcon /> Settings</h1>

      <section style={styles.card}>
        <h2><Eye /> Icon Size</h2>
        <p>Choose how large system icons should appear.</p>
        <input
          type="range"
          min="16"
          max="30"
          value={iconSize}
          onChange={(e) => setIconSize(e.target.value)}
          style={styles.range}
        />
        <b>{iconSize}px</b>
      </section>

      <section style={styles.card}>
        <h2><Type /> Font Size</h2>
        <div style={styles.buttons}>
          {["small", "regular", "large"].map((size) => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              style={fontSize === size ? styles.activeBtn : styles.btn}
            >
              {size}
            </button>
          ))}
        </div>

        <label style={styles.check}>
          <input
            type="checkbox"
            checked={boldMode}
            onChange={() => setBoldMode(!boldMode)}
          />
          Bold all system text
        </label>
      </section>

      <section style={styles.card}>
        <h2><Volume2 /> Notification Volume</h2>
        <input
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => setVolume(e.target.value)}
          style={styles.range}
        />
        <b>{volume}%</b>
      </section>
    </main>
  );
}

const styles = {
  page: {
    maxWidth: "1100px",
    margin: "auto",
  },
  title: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "48px",
    marginBottom: "30px",
  },
  card: {
    background: "var(--glass)",
    border: "1px solid var(--glass-border)",
    borderRadius: "26px",
    padding: "28px",
    marginBottom: "24px",
    boxShadow: "var(--shadow)",
  },
  range: {
    width: "100%",
    margin: "20px 0",
  },
  buttons: {
    display: "flex",
    gap: "12px",
    marginTop: "18px",
  },
  btn: {
    padding: "12px 22px",
    borderRadius: "12px",
    border: "1px solid #0B5D3B",
    background: "white",
    color: "#0B5D3B",
    fontWeight: "800",
    cursor: "pointer",
  },
  activeBtn: {
    padding: "12px 22px",
    borderRadius: "12px",
    border: "1px solid #0B5D3B",
    background: "#0B5D3B",
    color: "white",
    fontWeight: "800",
    cursor: "pointer",
  },
  check: {
    display: "block",
    marginTop: "22px",
    fontWeight: "700",
  },
};