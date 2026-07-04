import { CircleHelp, Mail, Phone, MapPin } from "lucide-react";

export default function Help() {
  const faqs = [
    {
      q: "How do I upload a drilling Excel file?",
      a: "Go to Upload, choose your Excel file, add the project title, then choose whether to process it now, save it as draft, or schedule it.",
    },
    {
      q: "Where can I find my processed projects?",
      a: "All processed, scheduled, drafted, and deleted projects are stored in the History page.",
    },
    {
      q: "What does the AI decision mean?",
      a: "The decision shows the suggested action from the forecasting model, such as Drill, Trip, or Continue.",
    },
    {
      q: "Can I organize projects?",
      a: "Yes. You can create categories and assign projects to them from the Categories page.",
    },
    {
      q: "What are notifications for?",
      a: "Notifications inform you when a process is completed, failed, deleted, or needs attention.",
    },
  ];

  return (
    <main style={styles.page}>
      <h1 style={styles.title}><CircleHelp /> Help</h1>

      {faqs.map((item, index) => (
        <section key={index} style={styles.card}>
          <h2>{item.q}</h2>
          <p>{item.a}</p>
        </section>
      ))}

      <section style={styles.contact}>
        <h2>Contact BP Oman</h2>
        <p><Mail /> support@bp-oman.com</p>
        <p><Phone /> +968 0000 0000</p>
        <p><MapPin /> BP Oman, Muscat, Sultanate of Oman</p>
      </section>
    </main>
  );
}

const styles = {
  page: {
    maxWidth: "1150px",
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
    borderRadius: "24px",
    padding: "24px",
    marginBottom: "18px",
    boxShadow: "var(--shadow)",
  },
  contact: {
    marginTop: "35px",
    background: "#0B5D3B",
    color: "white",
    borderRadius: "26px",
    padding: "28px",
    lineHeight: "1.8",
  },
};