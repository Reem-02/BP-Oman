import { ScrollText, ShieldCheck, Eye, Bell, FolderOpen } from "lucide-react";

export default function Rules() {
  const rules = [
    {
      icon: <ShieldCheck />,
      text: "Only authorized users should access the system. Do not share your login details with anyone.",
    },
    {
      icon: <FolderOpen />,
      text: "Upload only the drilling files that are related to your assigned work or project.",
    },
    {
      icon: <Eye />,
      text: "Review the AI result carefully before using it to support any decision.",
    },
    {
      icon: <Bell />,
      text: "Check notifications regularly, especially warnings and failed process alerts.",
    },
    {
      icon: <ScrollText />,
      text: "Keep project names, categories, and reports clear so other engineers can understand them later.",
    },
  ];

  return (
    <main style={styles.page}>
      <h1 style={styles.title}><ScrollText /> Rules</h1>

      <div style={styles.card}>
        {rules.map((rule, index) => (
          <div key={index} style={styles.rule}>
            <span style={styles.icon}>{rule.icon}</span>
            <p>{rule.text}</p>
          </div>
        ))}
      </div>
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
    borderRadius: "28px",
    padding: "30px",
    boxShadow: "var(--shadow)",
  },
  rule: {
    display: "flex",
    gap: "18px",
    alignItems: "flex-start",
    padding: "18px 0",
    borderBottom: "1px solid var(--border)",
    fontSize: "18px",
    lineHeight: "1.7",
  },
  icon: {
    color: "#0B5D3B",
    marginTop: "4px",
  },
};