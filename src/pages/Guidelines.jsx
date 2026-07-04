import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  UploadCloud,
  FolderOpen,
  Flag,
  Pin,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Trash2,
  History as HistoryIcon,
} from "lucide-react";

export default function Guidelines() {
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <BookOpen size={34} />
        <div>
          <h1 style={styles.title}>Guidelines</h1>
          <p style={styles.subtitle}>
            A quick guide for using the BP Forecast Interface.
          </p>
        </div>
      </div>

      <section style={styles.section} className="glass-card">
        <h2 style={styles.sectionTitle}>
          <UploadCloud /> 1. Upload a Project
        </h2>

        <div style={styles.demoCard}>
          <div style={styles.uploadBox}>
            <UploadCloud size={42} />
            <h3>Upload Excel File</h3>
            <p>or Drop It Here</p>
            <button style={styles.greenBtn}>Import File</button>
          </div>

          <label style={styles.label}>Excel File Name</label>
          <input style={styles.input} placeholder="No file selected" disabled />

          <label style={styles.label}>Project Title</label>
          <input style={styles.input} placeholder="Enter Project Title" disabled />

          <label style={styles.label}>Engineer</label>
          <input style={styles.input} placeholder="Engineer Name" disabled />

          <div style={styles.demoActions}>
            <button style={styles.greenBtn}>Draft</button>
            <button style={styles.greenBtn}>Process Now</button>
            <button style={styles.greenBtn}>Schedule</button>
            <button style={styles.whiteBtn}>Clear</button>
          </div>
        </div>

        <p style={styles.text}>
          Start by uploading the Excel file, then add a clear project title and confirm
          the engineer name. After that, you can process it immediately, save it as a
          draft, or schedule it for later.
        </p>
      </section>

      <section style={styles.section} className="glass-card">
        <h2 style={styles.sectionTitle}>
          <HistoryIcon /> 2. History Page Actions
        </h2>

        <div style={styles.historyDemo}>
          <div style={styles.categoryBox}>
            <h3><FolderOpen size={20} /> Categories</h3>
            <p>› First category</p>
            <p>› Category 2</p>
            <p>› Category 3</p>
          </div>

          <div style={styles.projectCard}>
            <div style={styles.cardIcons}>
              <span>☐</span>
              <Flag size={18} />
              <Pin size={18} />
            </div>

            <h3 style={styles.projectTitle}>Project Example</h3>
            <p><b>File:</b> drilling-data.xlsx</p>
            <p><b>Date:</b> 04/06/2026</p>
            <p><b>Engineer:</b> Reem</p>
            <p><b>Status:</b> Completed</p>

            <div style={styles.cardButtons}>
              <button style={styles.whiteBtn}>Download</button>
              <button style={styles.whiteBtn}>Excel File</button>
              <button style={styles.whiteBtn}>AI Output</button>
              <button style={styles.redBtn}>Delete</button>
            </div>
          </div>
        </div>

        <div style={styles.actionGrid}>
          <div style={styles.miniCard}><Flag /> Flag important projects.</div>
          <div style={styles.miniCard}><Pin /> Pin up to three projects.</div>
          <div style={styles.miniCard}><FolderOpen /> Organize projects into categories.</div>
          <div style={styles.miniCard}><RotateCcw /> Restore deleted projects when needed.</div>
        </div>
      </section>

      <section style={styles.section} className="glass-card">
        <h2 style={styles.sectionTitle}>
          <ShieldCheck /> 3. System Rules
        </h2>

        <div style={styles.rulesGrid}>
          <div style={styles.ruleCard}>
            <ShieldCheck />
            <h3>Admin Access</h3>
            <p>Admins can manage users, categories, reports, and deleted records.</p>
          </div>

          <div style={styles.ruleCard}>
            <UserCheck />
            <h3>Engineer Access</h3>
            <p>Engineers can upload files, process projects, and manage their own work.</p>
          </div>

          <div style={styles.ruleCard}>
            <Pin />
            <h3>Pin Limit</h3>
            <p>Only three projects can be pinned at the same time to keep the page clean.</p>
          </div>

          <div style={styles.ruleCard}>
            <Trash2 />
            <h3>Deleted Items</h3>
            <p>Deleted projects are kept safely before permanent removal.</p>
          </div>
        </div>
      </section>

      <div style={styles.bottomBtns}>
        <button style={styles.greenBtn} onClick={() => navigate("/upload")}>
          Go to Upload
        </button>
        <button style={styles.whiteBtn} onClick={() => navigate("/history")}>
          Go to History
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: {
    width: "100%",
    maxWidth: "1450px",
    margin: "0 auto",
    padding: "60px 70px",
    color: "var(--text)",
  },

  header: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    marginBottom: "34px",
  },

  title: {
    fontSize: "52px",
    margin: 0,
    color: "var(--title)",
  },

  subtitle: {
    fontSize: "18px",
    opacity: 0.75,
    marginTop: "8px",
  },

  section: {
    background: "var(--glass)",
    border: "1px solid var(--glass-border)",
    borderRadius: "28px",
    padding: "36px",
    marginBottom: "32px",
    boxShadow: "var(--shadow)",
  },

  sectionTitle: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "30px",
    marginBottom: "26px",
    color: "var(--title)",
  },

  demoCard: {
    background: "var(--green-light)",
    padding: "30px",
    borderRadius: "24px",
  },

  uploadBox: {
    border: "2px dashed rgba(11,93,59,.45)",
    borderRadius: "22px",
    padding: "45px",
    textAlign: "center",
    marginBottom: "26px",
  },

  input: {
    width: "100%",
    padding: "15px",
    borderRadius: "14px",
    border: "1px solid var(--glass-border)",
    background: "var(--glass)",
    color: "var(--text)",
    marginBottom: "18px",
  },

  label: {
    fontWeight: "800",
    display: "block",
    marginBottom: "8px",
  },

  demoActions: {
    display: "flex",
    gap: "14px",
    flexWrap: "wrap",
  },

  greenBtn: {
    background: "#0B5D3B",
    color: "white",
    border: "1px solid rgba(255,255,255,.25)",
    padding: "13px 24px",
    borderRadius: "12px",
    fontWeight: "800",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(11,93,59,.25)",
  },

  whiteBtn: {
    background: "var(--glass)",
    color: "var(--title)",
    border: "1px solid var(--glass-border)",
    padding: "12px 20px",
    borderRadius: "12px",
    fontWeight: "800",
    cursor: "pointer",
  },

  redBtn: {
    background: "#c73535",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "12px",
    fontWeight: "800",
  },

  text: {
    marginTop: "22px",
    lineHeight: "1.8",
    fontSize: "17px",
  },

  historyDemo: {
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    gap: "26px",
  },

  categoryBox: {
    background: "var(--green-light)",
    borderRadius: "20px",
    padding: "22px",
  },

  projectCard: {
    background: "var(--green-light)",
    borderRadius: "22px",
    padding: "28px",
  },

  cardIcons: {
    display: "flex",
    gap: "12px",
    marginBottom: "14px",
  },

  projectTitle: {
    fontSize: "30px",
    margin: "0 0 12px",
    color: "var(--title)",
  },

  cardButtons: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "22px",
  },

  actionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "16px",
    marginTop: "24px",
  },

  miniCard: {
    background: "var(--green-light)",
    borderRadius: "18px",
    padding: "18px",
    fontWeight: "800",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  rulesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "18px",
  },

  ruleCard: {
    background: "var(--green-light)",
    borderRadius: "20px",
    padding: "24px",
    lineHeight: "1.6",
  },

  bottomBtns: {
    display: "flex",
    gap: "14px",
  },
};