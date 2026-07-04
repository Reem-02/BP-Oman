import { useState, useEffect, useRef } from "react";
import AIResults from "../components/AIResults";
import { getCurrentUser } from "../utils/auth";
import { addNotification } from "../utils/notifications";
import { Navigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import * as XLSX from "xlsx";
import {
  CircleAlert
} from "lucide-react";

export default function Upload() {
  const currentUser = getCurrentUser();
  const [excelPreview, setExcelPreview] = useState([]);
  const [excelHeaders, setExcelHeaders] =useState([]);
  const [expandedPreview, setExpandedPreview] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  if (!currentUser) {
    return <Navigate to="/" />;
  }

  const [file, setFile] = useState(null);
  const [draftFileName, setDraftFileName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const engineer = currentUser?.name || "Unknown Engineer";

  const [processing, setProcessing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [stage, setStage] = useState(1);

  const [scheduledDateTime, setScheduledDateTime] = useState("");
  const [showScheduleInput, setShowScheduleInput] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState(null);

  const [searchParams] = useSearchParams();
  const timersRef = useRef([]);

  const saveAsDraft = () => {
    if (!projectTitle.trim()) {
      alert("Project Title is required");
      return;
    }

    const draftItem = {
      id: Date.now(),
      projectTitle,
      excelFile: file ? file.name : draftFileName || "No file attached",
      engineer,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      status: "Drafted",
      decision: "-",
      aiStatus: "-",
      processingTime: "-",
      deleted: false,
      recordType: "draft",
    };

    const existing =
      JSON.parse(localStorage.getItem("historyProjects")) || [];

    localStorage.setItem(
      "historyProjects",
      JSON.stringify([draftItem, ...existing])
    );

    alert("Project saved as draft");
  };

  const scheduleProject = () => {
    if (!file && !draftFileName) {
      alert("Upload a file first");
      return;
    }

    if (!projectTitle.trim()) {
      alert("Project Title is required");
      return;
    }

    if (!scheduledDateTime) {
      alert("Choose schedule date and time");
      return;
    }

    const scheduledItem = {
      id: Date.now(),
      projectTitle,
      excelFile: file ? file.name : draftFileName,
      engineer,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      scheduledFor: scheduledDateTime,
      status: "Scheduled",
      decision: "-",
      aiStatus: "Waiting",
      processingTime: "-",
      deleted: false,
      recordType: "scheduled",
    };

    const existing =
      JSON.parse(localStorage.getItem("historyProjects")) || [];

    localStorage.setItem(
      "historyProjects",
      JSON.stringify([scheduledItem, ...existing])
    );

    alert("Project scheduled successfully");

    setProjectTitle("");
    setFile(null);
    setDraftFileName("");
    setScheduledDateTime("");
    setShowScheduleInput(false);
  };

  const breakProcess = () => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];

    setProcessing(false);
    setShowResults(false);
    setStage(1);

    addNotification({
      id: Date.now(),
      title: "Process Broken",
      text: `AI process for "${projectTitle}" was broken`,
      severity: "critical",
      projectTitle,
      engineer,
      action: "broken",
      read: false,
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
    });

    window.dispatchEvent(new Event("notificationsUpdated"));
    alert("AI process was broken");
  };

  const processAI = () => {
    if (!file && !draftFileName) {
      alert("Upload a file first");
      return;
    }

    if (!projectTitle.trim()) {
      alert("Project Title is required");
      return;
    }

    localStorage.setItem("currentProjectTitle", projectTitle);

    const finalFileName = file ? file.name : draftFileName;

    localStorage.setItem("currentExcelFile", finalFileName || "Uploaded File");

    if (file) {
      const reader = new FileReader();

      reader.onload = function (e) {
        sessionStorage.setItem("currentExcelData", e.target.result);
        localStorage.setItem("currentExcelFile", finalFileName);
      };

      reader.readAsDataURL(file);
    }

    setProcessing(true);
    setShowResults(false);
    setStage(1);

    timersRef.current = [];

    timersRef.current.push(setTimeout(() => setStage(2), 1500));
    timersRef.current.push(setTimeout(() => setStage(3), 3000));

    const projectId = editingDraftId || Date.now();

    timersRef.current.push(
      setTimeout(() => {
        setProcessing(false);
        setShowResults(true);

        const formattedDate = `${String(new Date().getDate()).padStart(
          2,
          "0"
        )}/${String(new Date().getMonth() + 1).padStart(
          2,
          "0"
        )}/${new Date().getFullYear()}`;

        const historyItem = {
          id: projectId,
          projectTitle,
          engineer,
          date: formattedDate,
          time: new Date().toLocaleTimeString(),
          status: "Completed",
          decision: "Drill",
          aiStatus: "Stable",
          processingTime: "1 minute",
          deleted: false,
          recordType: "processed",
          excelFile: file ? file.name : draftFileName,
        };

        const existing =
          JSON.parse(localStorage.getItem("historyProjects")) || [];

        let updatedHistory;

        if (editingDraftId) {
          updatedHistory = existing.map((item) =>
            item.id === editingDraftId
              ? {
                  ...historyItem,
                  id: editingDraftId,
                }
              : item
          );
        } else {
          updatedHistory = [historyItem, ...existing];
        }

        localStorage.setItem(
          "historyProjects",
          JSON.stringify(updatedHistory)
        );

        addNotification({
          id: Date.now(),
          title: "Project Completed",
          text: `AI analysis for "${projectTitle}" completed successfully`,
          severity: "success",
          projectId: projectId,
          projectTitle: projectTitle,
          engineer: engineer,
          action: "completed",
          read: false,
          time: new Date().toLocaleTimeString(),
          date: new Date().toLocaleDateString(),
        });

        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "smooth",
        });
      }, 4500)
    );
  };

  useEffect(() => {
    const draftId = searchParams.get("draftId");

    if (!draftId) return;

    const projects =
      JSON.parse(localStorage.getItem("historyProjects")) || [];

    const draft = projects.find(
      (p) => String(p.id) === String(draftId)
    );

    if (!draft) return;

    setEditingDraftId(draft.id);
    setProjectTitle(draft.projectTitle);
    setDraftFileName(draft.excelFile);
  }, [searchParams]);

  const clearFile = () => {
    setExcelPreview([]);
    setExcelHeaders([]);
    setFile(null);
    setDraftFileName("");
    setShowResults(false);
  };

  const clearAll = () => {
    setExcelPreview([]);
    setExcelHeaders([]);
    setFile(null);
    setDraftFileName("");
    setProjectTitle("");
    setScheduledDateTime("");
    setShowScheduleInput(false);
    setShowResults(false);
  };

  const handleExcelUpload = (selectedFile) => {
  if (!selectedFile) return;

  setFile(selectedFile);

  const reader = new FileReader();

  reader.onload = (e) => {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: "array" });

    const firstSheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[firstSheetName];

    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
    });

    setExcelHeaders(rows[0] || []);
    setExcelPreview(rows.slice(1, 40));
  };

  reader.readAsArrayBuffer(selectedFile);
};

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>Upload Project</h1>
        <p style={styles.subtitle}>
          Upload drilling Excel data, review the file, then process it with the AI forecasting model.
        </p>
      </div>

      {!file && !draftFileName ? (
        <div
  style={{
    ...styles.dropArea,
    ...(isDragging ? styles.dropAreaActive : {}),
  }}
  onDragOver={(e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }}
  onDragLeave={(e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }}
  onDrop={(e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];

    if (!droppedFile) return;

    const validExcel =
      droppedFile.name.endsWith(".xlsx") ||
      droppedFile.name.endsWith(".xls");

    if (!validExcel) {
      alert("Please upload an Excel file only.");
      return;
    }

    handleExcelUpload(droppedFile);
  }}
>
          <div style={styles.uploadIcon}>⬆</div>

          <div style={styles.uploadText}>
            Upload Excel File
            <br />
            <span>or Drop It Here</span>
          </div>

          <label style={styles.importBtn}>
            Import File
            <input
              type="file"
              accept=".xlsx,.xls"
              hidden
              onChange={(e) => handleExcelUpload(e.target.files[0])}
            />
          </label>
        </div>
      ) : (
        <div style={styles.previewSection}>
          <div style={styles.previewBox}>
            <div style={styles.previewTop}>
              <b>Excel Preview</b>

              <div style={styles.previewActions}>
                <span>{file ? file.name : draftFileName}</span>

                <button
                  style={styles.expandBtn}
                  onClick={() => setExpandedPreview(true)}
                >
                  ⛶
                </button>
              </div>
            </div>

            <div style={styles.excelPreview}>
              <table style={styles.excelTable}>
                <thead>
                  <tr>
                    {excelHeaders.map((header, index) => (
                      <th key={index} style={styles.excelTh}>
                        {header || `Column ${index + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {excelPreview.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {excelHeaders.map((_, colIndex) => (
                        <td key={colIndex} style={styles.excelTd}>
                          {row[colIndex]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <button style={styles.clearSideBtn} onClick={clearFile}>
            Clear File
          </button>
        </div>
      )}

      <div style={styles.formCard}>
        <label style={styles.label}><CircleAlert size={17} color={"red"} strokeWidth={3} />Excel File Name</label>
        <input
          style={styles.input}
          value={file ? file.name : draftFileName}
          readOnly
          placeholder="No file selected"
        />

        <label style={styles.label}>Project Title</label>
        <input
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          placeholder="Enter Project Title"
          style={styles.input}
        />

        <label style={styles.label}>Engineer</label>
        <input style={styles.input} value={engineer} readOnly />

        <div style={styles.actionRow}>
          <button style={styles.greenBtn} onClick={saveAsDraft}>
            Draft
          </button>

          <button style={styles.greenBtn} onClick={processAI}>
            Process Now
          </button>

          <button
            style={styles.greenBtn}
            onClick={() => {
              if (!showScheduleInput) {
                setShowScheduleInput(true);
                return;
              }

              scheduleProject();
            }}
          >
            {showScheduleInput ? "Confirm Schedule" : "Schedule"}
          </button>

          {showScheduleInput && (
            <input
              type="datetime-local"
              value={scheduledDateTime}
              onChange={(e) => setScheduledDateTime(e.target.value)}
              style={styles.scheduleInput}
            />
          )}

          <button style={styles.clearBtn} onClick={clearAll}>
            Clear
          </button>
        </div>
      </div>

      {processing && (
        <div style={styles.processingBox}>
          <h2>AI is Processing...</h2>

          <div style={styles.flowRow}>
            <div style={stage >= 1 ? styles.stepActive : styles.step}>
              <div>DB</div>
              <small>Moved to DB</small>
            </div>

            <div style={styles.line}></div>

            <div style={stage >= 2 ? styles.stepActive : styles.step}>
              <div>AI</div>
              <small>AI Analysis</small>
            </div>

            <div style={styles.line}></div>

            <div style={stage >= 3 ? styles.stepActive : styles.step}>
              <div>✓</div>
              <small>Preparing Results</small>
            </div>

            <button className="warn-btn" onClick={breakProcess} style={styles.OrangeBtn}>
              Break
            </button>
          </div>
        </div>
      )}

      {showResults && (
        <div style={styles.resultsBox}>
          <h1>Results</h1>
          <p>Processed in 1 minute</p>
          <AIResults />
        </div>
      )}

{expandedPreview && (
  <div style={styles.modalOverlay}>
    <div style={styles.modalBox}>
      <div style={styles.modalTop}>
        <h2>Excel Full Preview</h2>

        <button
          style={styles.closeBtn}
          onClick={() => setExpandedPreview(false)}
        >
          ✕
        </button>
      </div>

      <div style={styles.modalExcelPreview}>
        <table style={styles.excelTable}>
          <thead>
            <tr>
              {excelHeaders.map((header, index) => (
                <th key={index} style={styles.excelTh}>
                  {header || `Column ${index + 1}`}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {excelPreview.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {excelHeaders.map((_, colIndex) => (
                  <td key={colIndex} style={styles.excelTd}>
                    {row[colIndex]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}


    </div>
    
  );
}

const green = "#0B5D3B";

const styles = {
  page: {
  color: "var(--text)",
  background: "var(--bg)",
  minHeight: "100vh",
  padding: "45px 70px",
  fontFamily: "Arial",
},

  header: {
    width: "100%",
    margin: "0 auto 25px",
  },

  title: {
    fontSize: "46px",
    marginBottom: "8px",
  },

   OrangeBtn: {
  background: "#e1650c18",
  color: "#e1650cf1",
  border: "3px solid #e1650cf1",
  padding: "14px 26px",
  borderRadius: "10px",
  fontWeight: "700",
  cursor: "pointer",
  marginLeft: "30px",
},

  subtitle: {
  color: "var(--muted)",
  fontSize: "16px",
},

  dropArea: {
  border: "2px dashed var(--title)",
  minHeight: "360px",
  width: "100%",
  margin: "0 auto 30px",
  textAlign: "center",
  borderRadius: "24px",
  background: "var(--glass)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "var(--glass-shadow)",
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
},

  uploadIcon: {
    fontSize: "44px",
    color: green,
    marginBottom: "20px",
  },

  uploadText: {
    fontSize: "28px",
    lineHeight: "1.5",
    fontWeight: "700",
  },

  importBtn: {
    display: "inline-block",
    marginTop: "28px",
    background: green,
    color: "white",
    padding: "14px 38px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "700",
  },

  previewSection: {
  width: "100%",
  margin: "0 auto 30px",
  display: "grid",
  gridTemplateColumns: "1fr 120px",
  gap: "15px",
  alignItems: "start",
  overflow: "hidden",
},

previewBox: {
  width: "100%",
  maxWidth: "100%",
  background: "var(--glass)",
  borderRadius: "22px",
  padding: "18px",
  boxShadow: "0 6px 18px rgba(0,0,0,.06)",
  overflow: "hidden",
},

excelPreview: {
  width: "100%",
  maxWidth: "100%",
  height: "260px",
  overflowX: "auto",
  overflowY: "auto",
  border: "1px solid #d6ddd6",
  borderRadius: "14px",
  background: "#fafafa",
},

excelTable: {
  borderCollapse: "collapse",
  width: "max-content",
  minWidth: "100%",
  background: "var(--glass)",
},

  fakeSheet: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 180px)",
    minWidth: "720px",
  },

  fakeCell: {
    padding: "14px",
    borderRight: "1px solid #ddd",
    borderBottom: "1px solid #ddd",
    background: "var(--glass)",
  },

  clearSideBtn: {
    background: "var(--glass)",
    border: "1px solid #999",
    padding: "14px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "700",
  },

  formCard: {
  width: "100%",
  margin: "0 auto",
  background: "var(--glass)",
  color: "var(--text)",
  padding: "25px",
  borderRadius: "22px",
  boxShadow: "var(--glass-shadow)",
  border: "1px solid var(--glass-border)",
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
},

  label: {
    fontWeight: "700",
    display: "block",
    marginBottom: "8px",
  },

 input: {
  width: "100%",
  padding: "14px",
  marginBottom: "20px",
  border: "1px solid var(--glass-border)",
  borderRadius: "10px",
  background: "var(--input-bg)",
  color: "var(--text)",
},

  actionRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexWrap: "wrap",
    marginTop: "5px",
  },

  greenBtn: {
    background: green,
    color: "white",
    border: "none",
    padding: "14px 26px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "700",
  },

  clearBtn: {
    background: "var(--glass)",
    border: "1px solid #999",
    padding: "14px 26px",
    borderRadius: "10px",
    cursor: "pointer",
  },

  scheduleInput: {
    padding: "13px",
    border: "1px solid #bbb",
    borderRadius: "10px",
  },

  processingBox: {
    marginTop: "70px",
    textAlign: "center",
  },

  flowRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "40px",
  },

  step: {
    opacity: 0.4,
  },

  stepActive: {
    opacity: 1,
    fontWeight: "700",
    color: green,
  },

  line: {
    height: "2px",
    width: "80px",
    background: "#999",
    margin: "0 20px",
  },

  resultsBox: {
    marginTop: "100px",
    textAlign: "center",
  },

  excelTable: {
  borderCollapse: "collapse",
  minWidth: "100%",
  background: "var(--glass)",
},

excelTh: {
  padding: "12px",
  border: "1px solid #ddd",
  background: "#f3f7f3",
  fontWeight: "700",
  textAlign: "left",
  whiteSpace: "nowrap",
},

excelTd: {
  padding: "12px",
  border: "1px solid #ddd",
  whiteSpace: "nowrap",
},

dropAreaActive: {
  background: "#e2f3e8",
  borderColor: "#0B5D3B",
  transform: "scale(1.01)",
},

previewActions: {
  display: "flex",
  alignItems: "center",
  gap: "12px",
},

expandBtn: {
  border: "1px solid #0B5D3B",
  background: "var(--glass)",
  color: "#0B5D3B",
  borderRadius: "8px",
  padding: "5px 10px",
  cursor: "pointer",
  fontWeight: "700",
},

modalOverlay: {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0,0,0,.45)",
  zIndex: 9999,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
},

modalBox: {
  width: "85vw",
  height: "80vh",
  background: "var(--glass)",
  borderRadius: "22px",
  padding: "22px",
  boxShadow: "0 15px 40px rgba(0,0,0,.25)",
},

modalTop: {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "15px",
},

closeBtn: {
  border: "none",
  background: "#c33434",
  color: "white",
  borderRadius: "10px",
  padding: "8px 14px",
  cursor: "pointer",
  fontWeight: "700",
},

modalExcelPreview: {
  width: "100%",
  height: "calc(80vh - 90px)",
  overflowX: "auto",
  overflowY: "auto",
  border: "1px solid #ddd",
  borderRadius: "14px",
},
};