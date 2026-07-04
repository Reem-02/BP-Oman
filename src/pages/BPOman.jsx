export default function BPOman() {
  return (
    <div style={styles.page}>
      <section style={styles.hero}>
        <div>
          <p style={styles.label}>BP Oman</p>
          <h1 style={styles.title}>Energy, Innovation, and Engineering in Oman</h1>
          <p style={styles.text}>
            bp Oman is part of bp’s global energy business and contributes to
            major energy projects in the Sultanate of Oman. This forecasting
            interface was designed to support engineering work by making drilling
            data easier to review, process, and organize.
          </p>

          <a
            href="https://www.bp.com/en/global/corporate/what-we-do/bp-worldwide/bp-in-oman.html"
            target="_blank"
            rel="noreferrer"
            style={styles.linkBtn}
          >
            Visit Official BP Oman Page
          </a>
        </div>

        <div style={styles.statsCard}>
          <h2>Project Connection</h2>

          <div style={styles.stat}>
            <span>01</span>
            <p>Engineering data uploaded through the interface.</p>
          </div>

          <div style={styles.stat}>
            <span>02</span>
            <p>AI model supports drilling forecast decisions.</p>
          </div>

          <div style={styles.stat}>
            <span>03</span>
            <p>Results, reports, and history are tracked in one place.</p>
          </div>
        </div>
      </section>

      <section style={styles.cards} className="glass-card">
        <div style={styles.card} className="card" className="glass-card">
          <h3>About bp in Oman</h3>
          <p>
            bp describes Oman as a strategic country for its projects and
            partnerships, with focus on energy development and local talent.
          </p>
        </div>

        <div style={styles.card} className="card" className="glass-card">
          <h3>Why this system helps</h3>
          <p>
            It reduces manual checking, keeps forecasting results organized,
            and supports faster review of drilling-related data.
          </p>
        </div>

        <div style={styles.card} className="card" className="glass-card">
          <h3>Student contribution</h3>
          <p>
            The interface connects frontend development, AI model outputs,
            cybersecurity thinking, and engineering needs.
          </p>
        </div>
      </section>
    </div>
  );
}

const styles = {
  page: {
    width: "100%",
    maxWidth: "1500px",
    margin: "auto",
    padding: "55px 40px",
  },
  hero: {
    display: "grid",
    gridTemplateColumns: "1.2fr .9fr",
    gap: "40px",
    alignItems: "center",
  },
  label: {
    color: "#0B5D3B",
    fontWeight: "800",
    marginBottom: "12px",
  },
  title: {
    fontSize: "52px",
    lineHeight: "1.05",
    marginBottom: "20px",
  },
  text: {
    fontSize: "18px",
    lineHeight: "1.7",
    color: "var(--text-soft)",
    marginBottom: "25px",
  },
  linkBtn: {
    display: "inline-block",
    background: "#0B5D3B",
    color: "white",
    padding: "14px 22px",
    borderRadius: "10px",
    textDecoration: "none",
    fontWeight: "800",
  },
  statsCard: {
    background: "var(--glass)",
    borderRadius: "26px",
    padding: "32px",
    boxShadow: "0 8px 25px rgba(0,0,0,.07)",
  },
  stat: {
    display: "flex",
    gap: "16px",
    background: "#eef6ef",
    padding: "16px",
    borderRadius: "16px",
    marginTop: "14px",
  },
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "22px",
    marginTop: "45px",
  },
  card: {
    background: "var(--glass)",
    padding: "26px",
    borderRadius: "20px",
    boxShadow: "0 6px 18px rgba(0,0,0,.06)",
  },
};