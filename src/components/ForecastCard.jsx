import { useParams, useNavigate } from "react-router-dom";
import AIResults from "./AIResults";

export default function ForecastCard() {
  const { id } = useParams();
  const navigate = useNavigate();

  const projects =
    JSON.parse(localStorage.getItem("historyProjects")) || [];

  const project = projects.find(
    (p) => String(p.id) === String(id)
  );

  if (!project) {
    return <h2 style={{ padding: "40px" }}>Project not found</h2>;
  }

  localStorage.setItem("currentProjectTitle", project.projectTitle);
  localStorage.setItem("currentExcelFile", project.excelFile);

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate(-1)}>
        Back
      </button>

      <h1 style={styles.title}>{project.projectTitle}</h1>

      <div style={styles.card} className="card" className="glass-card">
        <h2>Project Details</h2>
        <p><b>Excel File:</b> {project.excelFile}</p>
        <p><b>Engineer:</b> {project.engineer}</p>
        <p><b>Date:</b> {project.date}</p>
        <p><b>Time:</b> {project.time}</p>
        <p><b>Status:</b> {project.status}</p>
      </div>

      <AIResults />
    </div>
  );
}

const styles = {
  page: {
    width: "100%",
    maxWidth: "1500px",
    margin: "auto",
    padding: "40px",
  },
  title: {
    fontSize: "42px",
    marginBottom: "25px",
  },
  card: {
    background: "var(--glass)",
    padding: "30px",
    borderRadius: "18px",
    marginBottom: "40px",
  },
  backBtn: {
    background: "#0B5D3B",
    color: "white",
    border: "none",
    padding: "12px 24px",
    borderRadius: "8px",
    marginBottom: "25px",
  },
};