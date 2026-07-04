export default function AIModel() {
  return (
    <div style={styles.page}>
      <section style={styles.hero}>
        <div>
          <p style={styles.label}>AI Forecasting Technology</p>
          <h1 style={styles.title}>AI Model for Smarter Drilling Forecasts</h1>
          <p style={styles.text}>
            This AI model supports engineers by reading drilling Excel files,
            analysing performance indicators, and generating forecast decisions
            such as Drill, Trip, or Continue.
          </p>
        </div>

        <div style={styles.visual}>
          <div style={styles.node}>Excel Data</div>
          <div style={styles.arrow}>→</div>
          <div style={styles.nodeDark}>AI Model</div>
          <div style={styles.arrow}>→</div>
          <div style={styles.node}>Forecast</div>
        </div>
      </section>

      <section style={styles.cards} className="glass-card">
        <div style={styles.card} className="card" className="glass-card">
          <h3>What it does</h3>
          <p>Reads drilling data, detects patterns, estimates risk, and suggests the next engineering action.</p>
        </div>

        <div style={styles.card} className="card" className="glass-card">
          <h3>Who developed it</h3>
          <p>
            Developed as a GUtech Computer Science department project by CS,
            AI, and CYS students.
          </p>
        </div>

        <div style={styles.card} className="card" className="glass-card">
          <h3>Why it matters</h3>
          <p>It helps engineers review results faster and keep project decisions organized in one system.</p>
        </div>
      </section>

      <section style={styles.example}>
        <h2>Simple Example</h2>

        <div style={styles.flow}>
          <div style={styles.step}>
            <b>1</b>
            <p>Engineer uploads drilling Excel file.</p>
          </div>

          <div style={styles.step}>
            <b>2</b>
            <p>AI checks drilling trends and bit wear signals.</p>
          </div>

          <div style={styles.step}>
            <b>3</b>
            <p>System returns decision: Drill, Trip, or Continue.</p>
          </div>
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
    gridTemplateColumns: "1.2fr 1fr",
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
  },
  visual: {
    background: "var(--glass)",
    borderRadius: "26px",
    padding: "35px",
    boxShadow: "0 8px 25px rgba(0,0,0,.07)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "14px",
    flexWrap: "wrap",
  },
  node: {
    background: "#eef6ef",
    color: "#0B5D3B",
    padding: "18px 22px",
    borderRadius: "18px",
    fontWeight: "800",
  },
  nodeDark: {
    background: "#0B5D3B",
    color: "white",
    padding: "18px 22px",
    borderRadius: "18px",
    fontWeight: "800",
  },
  arrow: {
    fontSize: "28px",
    color: "#0B5D3B",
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
  example: {
    marginTop: "45px",
    background: "#0B5D3B",
    color: "white",
    padding: "35px",
    borderRadius: "24px",
  },
  flow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "18px",
    marginTop: "20px",
  },
  step: {
    background: "rgba(255,255,255,.12)",
    padding: "22px",
    borderRadius: "18px",
  },
};