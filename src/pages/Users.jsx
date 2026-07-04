import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../utils/auth";
import {
  Flag,
  MapPin,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  Table2,
  FolderOpen,
  User,
} from "lucide-react";

export default function Users() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const projects = JSON.parse(localStorage.getItem("historyProjects")) || [];
  const reports =
    JSON.parse(localStorage.getItem("reports")) ||
    JSON.parse(localStorage.getItem("uploadedReports")) ||
    JSON.parse(localStorage.getItem("systemReports")) ||
    [];

  const savedUsers = JSON.parse(localStorage.getItem("users")) || [];

  const [view, setView] = useState("cards");
  const [search, setSearch] = useState("");

  if (user?.role !== "admin") {
    return <h2 style={{ padding: "40px" }}>Only admin can view users.</h2>;
  }

  const namesFromUsers = savedUsers.map((u) => u.name).filter(Boolean);
  const namesFromProjects = projects.map((p) => p.engineer).filter(Boolean);
  const namesFromReports = reports
    .map((r) => r.engineer || r.engineerName || r.uploadedBy || r.user)
    .filter(Boolean);

  const users = [...new Set([...namesFromUsers, ...namesFromProjects, ...namesFromReports])];

  const highlightText = (text) => {
    if (!search || !text) return text;

    const regex = new RegExp(`(${search})`, "gi");

    return String(text).split(regex).map((part, index) =>
      part.toLowerCase() === search.toLowerCase() ? (
        <mark key={index} style={styles.mark}>{part}</mark>
      ) : (
        part
      )
    );
  };

  const openProject = (project) => {
    localStorage.setItem("notificationProjectId", project.id);
    localStorage.setItem("notificationAction", "highlight");

    navigate("/history", {
      state: { refresh: Date.now() },
    });
  };

  const openReport = (report) => {
    localStorage.setItem("reportToHighlight", report.id);
    localStorage.setItem("reportsActiveTab", "all");

    navigate("/reports", {
      state: { refresh: Date.now() },
    });
  };

  const userData = users
    .filter((name) => name.toLowerCase().includes(search.toLowerCase()))
    .map((name) => {
      const userProjects = projects.filter(
        (p) => p.engineer === name
      );

      const userReports = reports.filter(
        (r) =>
          r.engineer === name ||
          r.engineerName === name ||
          r.uploadedBy === name ||
          r.user === name
      );

      return {
        name,
        projects: userProjects,
        reports: userReports,
      };
    });

  return (
    <div style={styles.page}>
      <div style={styles.top}>
        <h1 style={styles.title}>Users</h1>

        <input
          style={styles.search}
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={styles.viewBtns}>
        <button
          onClick={() => setView("cards")}
          style={view === "cards" ? styles.activeBtn : styles.btn}
        >
          Cards View
        </button>

        <button
          onClick={() => setView("table")}
          style={view === "table" ? styles.activeBtn : styles.btn}
        >
          Table View
        </button>
      </div>

      {view === "cards" ? (
        <div style={styles.grid}>
          {userData.map((engineer) => (
            <div key={engineer.name} style={styles.card} className="glass-card">
              <h2 style={styles.name}><User size={22} /> {highlightText(engineer.name)}</h2>

              <p><b>Total Projects:</b> {engineer.projects.length}</p>
              <p><b>Total Reports:</b> {engineer.reports.length}</p>

              <h3 style={styles.subTitle}>Projects</h3>

              {engineer.projects.length === 0 ? (
                <p style={styles.muted}>No projects yet.</p>
              ) : (
                engineer.projects.map((project) => (
                  <div
                    key={project.id}
                    style={styles.projectItem}
                    onClick={() => openProject(project)}
                  >
                    <span>{project.projectTitle}</span>
                    <span>{project.status}</span>
                  </div>
                ))
              )}

              <h3 style={styles.subTitle}>Reports</h3>

              {engineer.reports.length === 0 ? (
                <p style={styles.muted}>No reports yet.</p>
              ) : (
                engineer.reports.map((report) => (
                  <div
                    key={report.id}
                    style={styles.reportItem}
                    onClick={() => openReport(report)}
                  >
                    <b>{report.title}</b>
                    <p>{report.fileName}</p>
                    <small>{report.date} - {report.time}</small>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.tableCard} className="glass-card">
          <table style={styles.table} className="glass-card">
            <thead>
              <tr>
                <th>User</th>
                <th>Total Projects</th>
                <th>Projects</th>
                <th>Total Reports</th>
                <th>Reports</th>
              </tr>
            </thead>

            <tbody>
              {userData.map((engineer) => (
                <tr key={engineer.name}>
                  <td>{highlightText(engineer.name)}</td>
                  <td>{engineer.projects.length}</td>

                  <td>
                    <div style={styles.pillWrap}>
                      {engineer.projects.map((p) => (
                        <button
                          key={p.id}
                          style={styles.linkBtn}
                          onClick={() => openProject(p)}
                        >
                          {p.projectTitle}
                        </button>
                      ))}
                    </div>
                  </td>

                  <td>{engineer.reports.length}</td>

                  <td>
                    <div style={styles.pillWrap}>
                      {engineer.reports.map((r) => (
                        <button
                          key={r.id}
                          style={styles.linkBtn}
                          onClick={() => openReport(r)}
                        >
                          {r.title}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    width: "100%",
    maxWidth: "none",
    margin: "auto",
    padding: "40px",
  },
  top: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  title: {
    fontSize: "48px",
  },
  search: {
    width: "320px",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid #ccc",
  },
  viewBtns: {
    display: "flex",
    gap: "10px",
    marginBottom: "25px",
  },
  btn: {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid #0B5D3B",
    background: "var(--glass)",
    color: "#0B5D3B",
    cursor: "pointer",
  },
  activeBtn: {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid #0B5D3B",
    background: "#0B5D3B",
    color: "white",
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "25px",
  },
  card: {
    background: "var(--glass)",
    borderRadius: "18px",
    padding: "25px",
    boxShadow: "0 6px 18px rgba(0,0,0,.06)",
  },
  name: {
    color: "var(--title)",
    marginBottom: "15px",
  },
  subTitle: {
    marginTop: "22px",
    marginBottom: "10px",
  },
  projectItem: {
    background: "#b4e33227",
    padding: "10px",
    borderRadius: "10px",
    marginBottom: "8px",
    display: "flex",
    justifyContent: "space-between",
    cursor: "pointer",
  },
  reportItem: {
    borderLeft: "4px solid #0B5D3B",
    padding: "10px",
    background: "#b4e33227",
    borderRadius: "8px",
    marginBottom: "8px",
    cursor: "pointer",
  },
  tableCard: {
    background: "var(--glass)",
    borderRadius: "18px",
    padding: "10px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    
  },
  linkBtn: {
    display: "inline-flex",
    margin: "4px",
    background: "#d0e4c0a9",
    border: "none",
    borderRadius: "8px",
    padding: "7px 10px",
    color: "black",
    cursor: "pointer",
    fontWeight: "700",
  },
  pillWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    alignItems: "center",
  },
  mark: {
    background: "#f5c542",
    borderRadius: "4px",
    padding: "0 2px",
  },
  muted: {
    opacity: 0.6,
  },
};