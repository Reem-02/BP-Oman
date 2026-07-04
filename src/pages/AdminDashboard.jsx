import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const loadDashboardData = () => {
      const savedProjects =
        JSON.parse(localStorage.getItem("historyProjects")) || [];

      const savedNotifications =
        JSON.parse(localStorage.getItem("notifications")) || [];

      setProjects(savedProjects);
      setNotifications(savedNotifications);
    };

    loadDashboardData();

    window.addEventListener("notificationsUpdated", loadDashboardData);
    window.addEventListener("storage", loadDashboardData);

    return () => {
      window.removeEventListener("notificationsUpdated", loadDashboardData);
      window.removeEventListener("storage", loadDashboardData);
    };
  }, []);

  const activeProjects = projects.filter((p) => !p.deleted);

  const engineers = [
    ...new Set(
      activeProjects
        .map((p) => p.engineer)
        .filter(Boolean)
    ),
  ];

  const totalProjects = activeProjects.length;

  const drillCount = activeProjects.filter(
    (p) => p.decision === "Drill"
  ).length;

  const tripCount = activeProjects.filter(
    (p) => p.decision === "Trip"
  ).length;

  const continueCount = activeProjects.filter(
    (p) => p.decision === "Continue"
  ).length;

  return (
    <div style={styles.page}>
      <h1 style={styles.heading}>Admin Dashboard</h1>

      <div style={styles.overview}>
        <div style={styles.statBox} className="glass-card">
          <h2>{totalProjects}</h2>
          <p>Total Projects</p>
        </div>

        <div style={styles.statBox} className="glass-card">
          <h2>{engineers.length}</h2>
          <p>Engineers</p>
        </div>

        <div style={styles.statBox} className="glass-card">
          <h2>{notifications.length}</h2>
          <p>Notifications</p>
        </div>

        <div style={styles.statBox} className="glass-card">
          <h2>92%</h2>
          <p>AI Success Rate</p>
        </div>
      </div>

      <section style={styles.card} className="glass-card">
        <div style={styles.cardHeader}>
          <h2>Notification History</h2>

          <button
            style={styles.viewButton}
            onClick={() => navigate("/admin/notifications")}
          >
            View All
          </button>
        </div>

        {notifications.length === 0 ? (
          <p style={styles.muted}>No notifications found.</p>
        ) : (
          notifications.slice(0, 4).map((note) => (
            <div key={note.id} style={styles.notification}>
              <strong>{note.text}</strong>
              <span>{note.time || note.date}</span>
            </div>
          ))
        )}
      </section>

      <section style={styles.card} className="glass-card">
        <div style={styles.cardHeader}>
          <h2>AI Performance Report</h2>

          <button
            style={styles.viewButton}
            onClick={() => navigate("/reports")}
          >
            View All
          </button>
        </div>

        <div style={styles.summary}>
          <div style={styles.summaryBox}>
            Drill Decisions: <strong>{drillCount}</strong>
          </div>

          <div style={styles.summaryBox}>
            Trip Decisions: <strong>{tripCount}</strong>
          </div>

          <div style={styles.summaryBox}>
            Continue Decisions: <strong>{continueCount}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  page: {
    width: "100%",
    maxWidth: "none",
    margin: "0 auto",
    padding: "70px 70px 120px",
    color: "var(--text)",
  },

  heading: {
    fontSize: "48px",
    marginBottom: "28px",
    color: "var(--title)",
  },

  overview: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "24px",
    marginBottom: "36px",
  },

  statBox: {
    padding: "26px",
    borderRadius: "22px",
    textAlign: "center",
    background: "var(--glass)",
    border: "1px solid var(--glass-border)",
    boxShadow: "var(--shadow)",
  },

  card: {
    width: "100%",
    background: "var(--glass)",
    color: "var(--text)",
    padding: "30px",
    borderRadius: "26px",
    marginTop: "30px",
    border: "1px solid var(--glass-border)",
    boxShadow: "var(--shadow)",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "22px",
  },

  viewButton: {
    background: "#0B5D3B",
    color: "white",
    border: "none",
    padding: "10px 18px",
    borderRadius: "10px",
    fontWeight: "800",
    cursor: "pointer",
    boxShadow: "0 8px 18px rgba(0,0,0,.14)",
  },

  notification: {
    padding: "16px 0",
    borderBottom: "1px solid var(--glass-border)",
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
  },

  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "18px",
    marginTop: "20px",
  },

  summaryBox: {
    background: "rgba(255,255,255,.08)",
    border: "1px solid var(--glass-border)",
    borderRadius: "16px",
    padding: "18px",
  },

  muted: {
    opacity: 0.65,
  },
};