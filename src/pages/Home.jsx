import { useNavigate } from "react-router-dom";
import bpLight from "../images/BP-light.jpg";
import bpNight from "../images/BP-night.jpg";
import {
  Flag,
  MapPin,
  Bell,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  Table,
  FolderOpen,
  Weight,
  Trash2,
  SquareArrowOutUpRight,
  BrainCircuit
  
} from "lucide-react";

export default function Home() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("currentUser")) || null;
  const projects = JSON.parse(localStorage.getItem("historyProjects")) || [];
  const notifications = JSON.parse(localStorage.getItem("notifications")) || [];

  const latestProject = projects.find((p) => !p.deleted);
  const latestAction = notifications[0];
  const isLoggedIn = !!user;

  const theme = localStorage.getItem("theme") || "light";
  const homeBg = theme === "dark" ? bpNight : bpLight;
  const styles = getStyles(theme, homeBg);

  const openLatestProject = () => {
    if (!latestProject) return;
    localStorage.setItem("notificationProjectId", latestProject.id);
    localStorage.setItem("notificationAction", "highlight");
    navigate("/history", { state: { refresh: Date.now() } });
  };

  const viewLatestAction = () => {
    if (!latestAction?.projectId) return;
    localStorage.setItem("notificationProjectId", latestAction.projectId);
    localStorage.setItem("notificationAction", latestAction.action);
    navigate("/history", { state: { refresh: Date.now() } });
  };

  return (
    <div style={styles.pageWrapper}>
      <div style={styles.page}>

        <section style={styles.panel}>
          <div style={styles.hero}>
            <div>
              <p style={styles.badge}>BP Forecast Interface</p>

              <h1 style={styles.title}>AI Forecasting System</h1>

              <p style={styles.subtitle}>
                A smart interface for uploading drilling data, generating AI forecast
                decisions, and helping engineers take faster actions.
              </p>

              <button
                style={styles.mainBtn}
                onClick={() => navigate(isLoggedIn ? "/upload" : "/login")}
              >
                {isLoggedIn ? "Upload New File" : "Login"}
              </button>
            </div>

            <div style={styles.visualCard}>
              <div style={styles.visualStep}>Excel Data</div>
              <div style={styles.arrow}>→</div>
              <div style={styles.visualStep}>AI Forecast</div>
              <div style={styles.arrow}>→</div>
              <div style={styles.visualStep}>Decision</div>
            </div>
          </div>
        </section>

        {isLoggedIn && (
          <section style={styles.panel}>
            <h2 style={styles.sectionTitle}>Latest Updates</h2>

            <div style={styles.updateGrid}>
              <div style={styles.card}>
                <p style={styles.cardLabel}>Latest Project</p>

                {latestProject ? (
                  <>
                    <h3 style={styles.projectName}>
                      {latestProject.projectTitle || "Untitled Project"}
                    </h3>
                    <p>Engineer: {latestProject.engineer || "-"}</p>
                    <p>Status: {latestProject.status || "-"}</p>
                    <p>Date: {latestProject.date || "-"}</p>

                    <button style={styles.smallBtn} onClick={openLatestProject}>
                      Open
                    </button>
                  </>
                ) : (
                  <p>No projects yet.</p>
                )}
              </div>

              <div style={styles.card}>
                <p style={styles.cardLabel}>Latest Action</p>

                {latestAction ? (
                  <>
                    <h3 style={styles.projectName}>
                      {latestAction.title || "Recent Activity"}
                    </h3>
                    <p>{latestAction.text}</p>
                    <p>{latestAction.time || latestAction.date}</p>

                    <button style={styles.smallBtn} onClick={viewLatestAction}>
                      View
                    </button>
                  </>
                ) : (
                  <p>No recent actions yet.</p>
                )}
              </div>
            </div>
          </section>
        )}

        <section style={styles.panel}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>How the System Works</h2>

            <button style={styles.outlineBtn} onClick={() => navigate("/AIModel")}>
              Learn More
            </button>
          </div>

          <div style={styles.stepsGrid}>
            <div style={styles.card}>
              <div style={styles.stepIcon}>⬆</div>
              <h3>Upload</h3>
              <p>Engineers upload drilling Excel files into the forecasting interface.</p>
            </div>

            <div style={styles.card}>
              <div style={styles.stepIcon}>{<BrainCircuit size={20} />}</div>
              <h3>AI Decision</h3>
              <p>The AI model analyzes the data and generates forecast results.</p>
            </div>

            <div style={styles.card}>
              <div style={styles.stepIcon}>✓</div>
              <h3>Take Action</h3>
              <p>Engineers review the decision, save projects, and track actions.</p>
            </div>
          </div>
        </section>

        <section style={styles.cardContact}>
          <h2>Contact BP Oman</h2>

          <p>
            For support, project access, or technical questions, contact the BP Oman team.
          </p>

          <div style={styles.contactGrid}>
            <div>
              <b>Email</b>
              <p>support@bp-oman.com</p>
            </div>

            <div>
              <b>Phone</b>
              <p>+968 0000 0000</p>
            </div>

            <div>
              <b>Location</b>
              <p>BP Oman, Muscat, Sultanate of Oman</p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

const getStyles = (theme, homeBg) => {
  const isDark = theme === "dark";

  return {
    pageWrapper: {
  minHeight: "calc(100vh - 80px)",
  width: "100%",
  backgroundImage: `
    linear-gradient(
      ${isDark ? "rgba(0, 18, 12, .55)" : "rgba(237,245,237,.25)"},
      ${isDark ? "rgba(0, 18, 12, .55)" : "rgba(237,245,237,.25)"}
    ),
    url(${homeBg})
  `,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "fixed",
  padding: "34px 40px",
},

  page: {
    width: "100%",
    maxWidth: "none",
    margin: "0",
    color: isDark ? "white" : "#071711",
},

    panel: {
      width: "100%",
      padding: "46px",
      borderRadius: "30px",
      marginBottom: "32px",
      background: isDark ? "rgba(5, 27, 20, .78)" : "rgba(255,255,255,.72)",
      border: isDark
        ? "1px solid rgba(255,255,255,.12)"
        : "1px solid rgba(255,255,255,.45)",
      backdropFilter: "blur(18px)",
      WebkitBackdropFilter: "blur(18px)",
      boxShadow: "0 20px 55px rgba(0,0,0,.22)",
    },

    hero: {
      display: "grid",
      gridTemplateColumns: "1.3fr .7fr",
      gap: "45px",
      alignItems: "center",
      minHeight: "340px",
    },

    badge: {
      color: "#0BB36B",
      fontWeight: "800",
      marginBottom: "15px",
    },

    title: {
      fontSize: "62px",
      lineHeight: "1.05",
      margin: "0 0 20px",
      color: isDark ? "white" : "#071711",
    },

    subtitle: {
      fontSize: "19px",
      lineHeight: "1.7",
      width: "100%",
      color: isDark ? "#d7e7df" : "#2f4a3d",
    },

    mainBtn: {
      marginTop: "28px",
      background: "#087044",
      color: "white",
      border: "none",
      padding: "15px 34px",
      borderRadius: "12px",
      fontWeight: "800",
      cursor: "pointer",
    },

    visualCard: {
      background: isDark ? "rgba(0, 35, 24, .7)" : "rgba(255,255,255,.75)",
      borderRadius: "26px",
      padding: "30px",
      boxShadow: "0 16px 38px rgba(0,0,0,.18)",
      border: "1px solid rgba(255,255,255,.18)",
    },

    visualStep: {
      background: isDark ? "rgba(9,112,68,.55)" : "rgba(237,245,237,.85)",
      padding: "18px",
      borderRadius: "16px",
      fontWeight: "800",
      textAlign: "center",
    },

    arrow: {
      textAlign: "center",
      fontSize: "28px",
      color: "#0BB36B",
      margin: "12px 0",
    },

    sectionTitle: {
      fontSize: "34px",
      marginBottom: "22px",
      color: isDark ? "white" : "#071711",
    },

    sectionHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "20px",
    },

    updateGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "22px",
    },

    stepsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
    },

    card: {
      background: isDark ? "rgba(2, 31, 23, .72)" : "rgba(255,255,255,.82)",
      padding: "28px",
      borderRadius: "22px",
      boxShadow: "0 14px 35px rgba(0,0,0,.15)",
      border: isDark
        ? "1px solid rgba(255,255,255,.10)"
        : "1px solid rgba(255,255,255,.45)",
      lineHeight: "1.6",
    },

 cardContact: {
      background: isDark ? "rgba(10, 152, 60, 0.46)" : "rgba(255,255,255,.82)",
      padding: "28px",
      borderRadius: "22px",
      boxShadow: "0 14px 35px rgba(0,0,0,.15)",
      border: isDark
        ? "1px solid rgba(255,255,255,.10)"
        : "1px solid rgba(255,255,255,.45)",
      lineHeight: "1.6",
    },

    cardLabel: {
      fontWeight: "800",
      opacity: 0.8,
    },

    projectName: {
      color: isDark ? "white" : "#184b34",
      fontSize: "24px",
    },

    smallBtn: {
      marginTop: "16px",
      background: "#087044",
      color: "white",
      border: "none",
      padding: "11px 22px",
      borderRadius: "10px",
      cursor: "pointer",
      fontWeight: "700",
    },

    outlineBtn: {
      background: isDark ? "rgba(255,255,255,.92)" : "white",
      color: "#087044",
      border: "1px solid #087044",
      padding: "12px 22px",
      borderRadius: "10px",
      cursor: "pointer",
      fontWeight: "700",
    },

    stepIcon: {
      width: "48px",
      height: "48px",
      borderRadius: "16px",
      background: isDark ? "rgba(255,255,255,.12)" : "#edf5ed",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "24px",
      marginBottom: "15px",
    },

    contact: {
      width: "100%",
      marginBottom: "32px",
      background: "#087044",
      color: "white",
      padding: "42px 46px",
      borderRadius: "30px",
      lineHeight: "1.7",
      boxShadow: "0 20px 55px rgba(0,0,0,.22)",
    },

    contactGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
      marginTop: "20px",
    },
  };
};