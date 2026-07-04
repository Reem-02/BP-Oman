import fakeData from "../data/fakeAIResult.json";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRef } from "react";
import { getCurrentUser } from "../utils/auth";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { AlignCenter } from "lucide-react";

const COLORS = ["#439977", "#4c95a7", "#ffaa00", "#ff4444"];

export default function AIResults() {

const lineChartRef = useRef(null);
const pieChartRef = useRef(null);

  const currentUser = getCurrentUser();

  const project = {
    id: Date.now(),

    title:
      localStorage.getItem("currentProjectTitle"),

    excelFile:
      localStorage.getItem("currentExcelFile"),

    fileUrl:
      localStorage.getItem("currentFileUrl"),

    date: new Date().toLocaleDateString(),

    time: new Date().toLocaleTimeString(),

    engineer: currentUser?.name || "Unknown",

    status: "Downloaded",

    decision: "Drill",

    aiStatus: "Stable"
  };


  const lineData = fakeData.metrics.depth.map((d, i) => ({
    depth: d,
    rop: fakeData.metrics.rop[i],
    mse: fakeData.metrics.mse[i],
  }));


  return (

    <div style={{ marginTop: "50px", color: "black" }}>

      {/* RESULTS TABLE */}

      <div style={{
        width: "100%",
        margin: "auto",
        background: "var(--glass)",
        border: "1px solid #d7dfd7",
        borderRadius: "14px",
        overflow: "hidden",
        boxShadow: "0 4px 14px rgba(0,0,0,.05)"
      }}>

        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "18px"
        }}>

          <tbody>

            <tr style={{ background: "#f6faf7" }}>
              <td style={styles.label}>Decision</td>
              <td style={styles.value}>
                {fakeData.summary.decision}
              </td>
            </tr>

            <tr>
              <td style={styles.label}>Status</td>
              <td style={styles.value}>
                {fakeData.summary.status}
              </td>
            </tr>

            <tr style={{ background: "#f6faf7" }}>
              <td style={styles.label}>Confidence</td>
              <td style={styles.value}>
                {fakeData.summary.confidence}%
              </td>
            </tr>

            <tr>
              <td style={styles.label}>Recommended Action</td>
              <td style={styles.value}>
                Continue drilling until 2200 ft
              </td>
            </tr>

            <tr style={{ background: "#f6faf7" }}>
              <td style={styles.label}>Bit Wear Condition</td>
              <td style={styles.value}>
                Acceptable
              </td>
            </tr>

            <tr>
              <td style={styles.label}>Monitoring Note</td>
              <td style={styles.value}>
                Monitor MSE increase after 1800 ft
              </td>
            </tr>

          </tbody>

        </table>

      </div>


      {/* ACTION BUTTONS */}

      <div >

       <button style={styles.DownloadBtn}
        className="sticky-btn main"
        onClick={async () => {

        const doc = new jsPDF();

        doc.setFontSize(24);
        doc.text("BP Oman AI Forecast Report", 20, 25);

        doc.setFontSize(16);

        doc.text(
        `Project Title: ${
        localStorage.getItem("currentProjectTitle")
        || "Untitled Project"
        }`,
        20,
        50
        );

        doc.text(
        `Excel File: ${
        localStorage.getItem("currentExcelFile")
        || "No File"
        }`,
        20,
        65
        );

        doc.text(
        `Engineer: ${
        currentUser?.name || "Unknown"
        }`,
        20,
        80
        );

        doc.text(
        `Date: ${project.date}`,
        20,
        95
        );

        doc.text(
        `Time: ${project.time}`,
        20,
        110
        );

        doc.setFontSize(18);

        doc.text("AI Results Summary", 20, 140);

        doc.setFontSize(14);

        doc.text(
        `Decision: ${fakeData.summary.decision}`,
        20,
        160
        );

        doc.text(
        `Status: ${fakeData.summary.status}`,
        20,
        175
        );

        doc.text(
        `Confidence: ${fakeData.summary.confidence}%`,
        20,
        190
        );

        doc.text(
        "Recommended Action: Continue drilling until 2200 ft",
        20,
        205
        );

        doc.text(
        "Bit Wear Condition: Acceptable",
        20,
        220
        );

        doc.text(
        "Monitoring Note: Monitor MSE increase after 1800 ft",
        20,
        235
        );



        /* ---------- LINE CHART ---------- */

        const lineCanvas = await html2canvas(
        lineChartRef.current
        );

        const lineImage =
        lineCanvas.toDataURL("image/png");

        doc.addPage();

        doc.setFontSize(20);

        doc.text(
        "Performance Trend",
        20,
        20
        );

        doc.addImage(
        lineImage,
        "PNG",
        15,
        35,
        180,
        90
        );



        /* ---------- PIE CHART ---------- */

        const pieCanvas = await html2canvas(
        pieChartRef.current
        );

        const pieImage =
        pieCanvas.toDataURL("image/png");

        doc.addPage();

        doc.setFontSize(20);

        doc.text(
        "Formation Distribution",
        20,
        20
        );

        doc.addImage(
        pieImage,
        "PNG",
        20,
        35,
        170,
        100
        );



        doc.save("BP_AI_Report.pdf");

        }}
        >
        Download
        </button>


        

      </div>



      {/* LINE CHART */}

      <h3 style={{
        textAlign: "center",
        marginBottom: "25px",
        fontSize: "28px"
      }}>
        Performance Trend
      </h3>

      <div ref={lineChartRef}>
<ResponsiveContainer width="100%" height={320}>

        <LineChart data={lineData}>

          <XAxis dataKey="depth" stroke="#888" />

          <YAxis stroke="#888" />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="rop"
            stroke="#439977"
            strokeWidth={3}
            dot={false}
            animationDuration={1500}
          />

          <Line
            type="monotone"
            dataKey="mse"
            stroke="#4c95a7"
            strokeWidth={3}
            dot={false}
            animationDuration={1500}
          />

        </LineChart>

      </ResponsiveContainer>
</div>


      {/* PIE CHART */}

      <h3 style={{
        textAlign: "center",
        marginTop: "50px",
        marginBottom: "20px",
        fontSize: "28px"
      }}>
        Formation Distribution
      </h3>

<div ref={pieChartRef}>
<ResponsiveContainer width="100%" height={320}>
        <PieChart>

          <Pie
            data={fakeData.distribution.formations}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={110}
            label
            animationDuration={1500}
          >

            {fakeData.distribution.formations.map((entry, index) => (

              <Cell
                key={index}
                fill={COLORS[index]}
              />

            ))}

          </Pie>

          <Tooltip />

        </PieChart>

      </ResponsiveContainer>
</div>
    </div>

  );

}



const styles = {

  label: {
    width: "35%",
    padding: "18px 24px",
    fontWeight: "700",
    borderBottom: "1px solid #dde5dd",
    color: "#184b34"
  },

  value: {
    padding: "18px 24px",
    borderBottom: "1px solid #dde5dd"
  },


DownloadBtn: {
  background: "#5d7a9c25",
  color: "#4e6f95f1",
  border: "3px solid #39608ef1",
  padding: "10px 20px",
  borderRadius: "10px",
  fontWeight: "700",
  cursor: "pointer",
  marginLeft: "30px",
  fontSize:"17px",
  marginTop:"30px",
  marginBottom:"30px",
  alignItem: "center"

},
};