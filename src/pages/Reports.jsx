import { useEffect, useState, useRef } from "react";
import { getCurrentUser } from "../utils/auth";
import Tooltip from "../components/Tooltip";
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
  
} from "lucide-react";

function ShortFileName({ name, max = 28 }) {
  const popupRef = useRef(null);

useEffect(() => {
  const handleClickOutside = (event) => {
    if (
      popupRef.current &&
      !popupRef.current.contains(event.target)
    ) {
      setShowFull(false);
    }
  };

  document.addEventListener(
    "mousedown",
    handleClickOutside
  );

  return () => {
    document.removeEventListener(
      "mousedown",
      handleClickOutside
    );
  };
}, []);
  const [showFull, setShowFull] = useState(false);

  if (!name) return "-";

  const text = String(name);
  const isLong = text.length > max;
  const shortText = isLong ? text.slice(0, max) : text;

  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span>{shortText}</span>

      {isLong && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowFull(!showFull);
          }}
          style={{
            border: "none",
            background: "transparent",
            color: "#0B5D3B",
            fontWeight: "800",
            cursor: "pointer",
            marginLeft: "4px",
          }}
        >
          *...*
        </button>
      )}

      {showFull && (
        <span
          ref={popupRef}
          style={{
            position: "absolute",
            top: "28px",
            left: "0",
            background: "var(--glass)",
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "10px",
            boxShadow: "0 6px 18px rgba(0,0,0,.12)",
            zIndex: 9999,
            width: "280px",
            wordBreak: "break-word",
            color: "var(--text)",
            fontSize: "14px",
            lineHeight: "1.4",
          }}
        >
          {text}
        </span>
      )}
    </span>
  );
}

export default function Reports() {
  const user = getCurrentUser();

  const [reportFileData, setReportFileData] = useState("");
  const [reportFileType, setReportFileType] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [fileName, setFileName] = useState("");
  const [reportTitle, setReportTitle] = useState("");
  const [description, setDescription] = useState("");
  const [relatedProjects, setRelatedProjects] = useState([]);
  const [projectSearch, setProjectSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [selectedReports, setSelectedReports] = useState([]);

  const [viewMode, setViewMode] = useState("cards");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showSelectMenu, setShowSelectMenu] = useState(false);
  const [openActionMenu, setOpenActionMenu] = useState(null);
  const [highlightedReport, setHighlightedReport] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const reportId = localStorage.getItem("reportToHighlight");
    if (!reportId) return;

    setActiveTab("all");

    const timer = setTimeout(() => {
      const element = document.getElementById(`report-${reportId}`);

      if (element) {
        setHighlightedReport(Number(reportId));

        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        setTimeout(() => {
          setHighlightedReport(null);
          localStorage.removeItem("reportToHighlight");
        }, 2500);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const loadData = () => {
    setReports(JSON.parse(localStorage.getItem("systemReports")) || []);
    setProjects(JSON.parse(localStorage.getItem("historyProjects")) || []);
    setNotifications(JSON.parse(localStorage.getItem("notifications")) || []);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setFileName(file.name);
      setReportTitle(file.name.replace(/\.[^/.]+$/, ""));
      setReportFileData(reader.result);
      setReportFileType(file.type);
    };

    reader.readAsDataURL(file);
  };

  const toggleRelatedProject = (id) => {
    if (relatedProjects.includes(id)) {
      setRelatedProjects(relatedProjects.filter((item) => item !== id));
    } else {
      setRelatedProjects([...relatedProjects, id]);
    }
  };

  const saveReport = (status) => {
    try {
      if (!fileName || !reportFileData) {
        alert("Please upload a report file first.");
        return;
      }

      const savedReports =
        JSON.parse(localStorage.getItem("systemReports")) || [];

      const newReport = {
        id: Date.now(),
        title: reportTitle || fileName,
        fileName,
        engineer: user?.name || "Guest",
        description: description || "-",
        relatedProjects,
        status,
        deleted: false,
        flagged: false,
        pinned: false,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        fileData: reportFileData,
        fileType: reportFileType || "application/octet-stream",
      };

      const updated = [newReport, ...savedReports];

      localStorage.setItem("systemReports", JSON.stringify(updated));

      setReports(updated);
      setFileName("");
      setReportTitle("");
      setDescription("");
      setRelatedProjects([]);
      setReportFileData("");
      setReportFileType("");

      alert(
        status === "Draft"
          ? "Report saved as draft."
          : "Report saved successfully."
      );

      setActiveTab("all");
    } catch (error) {
      console.error(error);
      alert("Could not save this report. The file may be too large for localStorage.");
    }
  };

  const toggleSelect = (id) => {
    if (selectedReports.includes(id)) {
      setSelectedReports(selectedReports.filter((item) => item !== id));
    } else {
      setSelectedReports([...selectedReports, id]);
    }
  };

  const toggleFlag = (id) => {
    const updated = reports.map((report) =>
      report.id === id ? { ...report, flagged: !report.flagged } : report
    );

    setReports(updated);
    localStorage.setItem("systemReports", JSON.stringify(updated));
  };

  const togglePin = (id) => {
    const pinnedCount = reports.filter((r) => r.pinned && !r.deleted).length;
    const report = reports.find((r) => r.id === id);

    if (!report.pinned && pinnedCount >= 3) {
      alert("You can pin only 3 reports. Unpin one report first.");
      return;
    }

    const updated = reports.map((r) =>
      r.id === id ? { ...r, pinned: !r.pinned } : r
    );

    setReports(updated);
    localStorage.setItem("systemReports", JSON.stringify(updated));
  };

  const deleteReport = (id) => {
    const updated = reports.map((report) =>
      report.id === id
        ? { ...report, deleted: true, flagged: false, pinned: false }
        : report
    );

    setReports(updated);
    localStorage.setItem("systemReports", JSON.stringify(updated));
  };

  const restoreReport = (id) => {
    const updated = reports.map((report) =>
      report.id === id ? { ...report, deleted: false } : report
    );

    setReports(updated);
    localStorage.setItem("systemReports", JSON.stringify(updated));
  };

  const permanentDeleteReport = (id) => {
  const confirmDelete = window.confirm(
    "This report will be deleted forever."
  );

  if (!confirmDelete) return;

  const updated = reports.filter((report) => report.id !== id);

  setReports(updated);
  localStorage.setItem("systemReports", JSON.stringify(updated));
};

  const selectAllVisible = () => {
    setSelectedReports(visibleReports.map((report) => report.id));
    setShowSelectMenu(false);
  };

  const deselectAll = () => {
    setSelectedReports([]);
    setShowSelectMenu(false);
  };

  const deleteSelectedReports = () => {
    if (!window.confirm("Delete selected reports?")) return;

    const updated = reports.map((report) =>
      selectedReports.includes(report.id)
        ? { ...report, deleted: true, flagged: false, pinned: false }
        : report
    );

    setReports(updated);
    localStorage.setItem("systemReports", JSON.stringify(updated));
    setSelectedReports([]);
  };

  const openSelectedInTabs = () => {
    selectedReports.forEach((id) => {
      const report = reports.find((r) => r.id === id);
      if (report) viewReportFile(report);
    });
  };

  const downloadSelectedReports = () => {
    selectedReports.forEach((id) => {
      const report = reports.find((r) => r.id === id);
      if (report) downloadReportFile(report);
    });
  };

  const visibleProjects = projects.filter((project) => {
    const matchesSearch = project.projectTitle
      ?.toLowerCase()
      .includes(projectSearch.toLowerCase());

    const matchesOwner =
      projectFilter === "all" || project.engineer === user?.name;

    return matchesSearch && matchesOwner && !project.deleted;
  });

  const visibleReports = reports
    .filter((report) => {
      if (activeTab === "deleted") return report.deleted;
      if (activeTab === "all") return !report.deleted;
      return !report.deleted;
    })
    .filter((report) => {
      const search = searchTerm.toLowerCase();

      return (
        report.title?.toLowerCase().includes(search) ||
        report.fileName?.toLowerCase().includes(search) ||
        report.engineer?.toLowerCase().includes(search) ||
        report.description?.toLowerCase().includes(search) ||
        report.status?.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;

      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "engineer") return a.engineer.localeCompare(b.engineer);
      if (sortBy === "flagged") return Number(b.flagged) - Number(a.flagged);
      if (sortBy === "status") return (a.status || "").localeCompare(b.status || "");

      return Number(b.id) - Number(a.id);
    });

  const systemImportant = notifications.filter(
    (n) =>
      n.severity === "critical" ||
      n.severity === "warning" ||
      n.title?.toLowerCase().includes("failed") ||
      n.text?.toLowerCase().includes("broken") ||
      n.text?.toLowerCase().includes("deleted")
  );

  const highlightText = (text) => {
    if (!searchTerm || !text) return text;

    const regex = new RegExp(`(${searchTerm})`, "gi");
    const parts = text.toString().split(regex);

    return parts.map((part, index) =>
      part.toLowerCase() === searchTerm.toLowerCase() ? (
        <span key={index} style={styles.mark}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const viewReportFile = (report) => {
    if (!report.fileData) {
      alert("No file data found for this report.");
      return;
    }

    const type = report.fileType || "";
    const name = report.fileName || "";

    const canPreview =
      type.includes("pdf") ||
      type.includes("image") ||
      type.includes("text") ||
      name.endsWith(".pdf") ||
      name.endsWith(".png") ||
      name.endsWith(".jpg") ||
      name.endsWith(".jpeg") ||
      name.endsWith(".txt");

    if (canPreview) {
      const newTab = window.open();
      newTab.document.write(`
        <iframe
          src="${report.fileData}"
          style="width:100%;height:100vh;border:none;"
        ></iframe>
      `);
      newTab.document.close();
    } else {
      alert(
        "This file type cannot be previewed in the browser. It will be downloaded instead."
      );
      downloadReportFile(report);
    }
  };

  const downloadReportFile = (report) => {
    if (!report.fileData) {
      alert("No file data found for this report.");
      return;
    }

    const link = document.createElement("a");
    link.href = report.fileData;
    link.download = report.fileName || "report";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getRelatedProjectNames = (report) => {
    if (!report.relatedProjects || report.relatedProjects.length === 0) {
      return [];
    }

    return report.relatedProjects
      .map((id) => projects.find((p) => String(p.id) === String(id)))
      .filter(Boolean);
  };

  return (
    <div style={styles.layout}>
      <main style={styles.main}>
        <div style={styles.topRow}>
          <h1 style={styles.heading}>Reports</h1>

          {(activeTab === "all" || activeTab === "deleted") && (
            <div style={styles.searchBox}>
              <input
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={styles.search}
              />
              <Tooltip text="Refresh page" position="top">
              <button style={styles.refresh} onClick={loadData}>
                ↻
              </button>
              </Tooltip>
            </div>
          )}
        </div>

        <div style={styles.tabs}>
          <div
            onClick={() => setActiveTab("all")}
            style={activeTab === "all" ? styles.activeTab : styles.tab}
          >
            All Reports ({reports.filter((r) => !r.deleted).length})
          </div>
          <div
            onClick={() => setActiveTab("upload")}
            style={activeTab === "upload" ? styles.activeTab : styles.tab}
          >
            Upload Report
          </div>
         {/* 
          <div
            onClick={() => setActiveTab("system")}
            style={activeTab === "system" ? styles.activeTab : styles.tab}
          >
            System Reports
          </div>
          */}
          

          

          <div
            onClick={() => setActiveTab("deleted")}
            style={activeTab === "deleted" ? styles.activeTab : styles.tab}
          >
            Deleted ({reports.filter((r) => r.deleted).length})
          </div>
        </div>
{/* 
        {activeTab === "system" && (
          <div style={styles.card} className="card" className="glass-card">
            <h2>Important System Activity</h2>

            {systemImportant.length === 0 ? (
              <p>No important activity recorded yet.</p>
            ) : (
              systemImportant.map((item) => (
                <div key={item.id} style={styles.systemItem}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <small>
                    {item.date} - {item.time}
                  </small>
                </div>
              ))
            )}
          </div>
        )}
*/}
        {activeTab === "upload" && (
          <div style={styles.card} className="card" className="glass-card">
            <h2>Upload Report</h2>

            <input
              type="file"
              accept=".pdf,.ppt,.pptx,.xls,.xlsx,.doc,.docx"
              onChange={handleFileUpload}
              style={styles.input}
            />

            <label>Report Title</label>
            <input
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              style={styles.input}
            />

            <label>Engineer</label>
            <input value={user?.name || ""} readOnly style={styles.input} />

            <label>Description</label>
            <textarea
              placeholder="Optional short description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={styles.textarea}
            />

            <h3>Related Projects</h3>

            <div style={styles.projectTools}>
              <input
                placeholder="Search projects..."
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                style={styles.input}
              />

              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                style={styles.input}
              >
                <option value="all">All Projects</option>
                <option value="my">My Projects</option>
              </select>
            </div>

            <div style={styles.bubbles}>
              {visibleProjects.map((project) => (
                <Tooltip text="Add" position="top">
                <button
                  key={project.id}
                  onClick={() => toggleRelatedProject(project.id)}
                  style={
                    relatedProjects.includes(project.id)
                      ? styles.activeBubble
                      : styles.bubble
                  }
                >
                  {project.projectTitle}
                </button>
                </Tooltip>
              ))}
            </div>
       
            <div style={styles.actions}>
              <button
                type="button"
                style={styles.greenBtn}
                onClick={() => saveReport("Saved")}
              >
                Save
              </button>

              <button
                type="button"
                style={styles.outlineBtn}
                onClick={() => saveReport("Draft")}
              >
                Draft
              </button>
            </div>
          </div>
        )}

        {(activeTab === "all" || activeTab === "deleted") && (
          <>
            <div style={styles.selectionBar}>
              <button
                style={styles.iconAction}
                onClick={() =>
                  setViewMode(viewMode === "cards" ? "table" : "cards")
                }
              >
                {viewMode === "cards" ? "☰ Table View" : "▦ Cards View"}
              </button>

              <div style={{ position: "relative" }}>
                <button
                  style={styles.iconAction}
                  onClick={() => setShowSortMenu(!showSortMenu)}
                >
                  ⇅{" "}
                  {sortBy === "date"
                    ? "Date Added"
                    : sortBy === "title"
                    ? "Title"
                    : sortBy === "engineer"
                    ? "Engineer"
                    : sortBy === "status"
                    ? "Status"
                    : sortBy === "flagged"
                    ? "Flagged"
                    : "Sort"}
                </button>

                {showSortMenu && (
                  <div style={styles.selectDropdown}>
                    <div
                      style={styles.dropdownItem}
                      onClick={() => {
                        setSortBy("date");
                        setShowSortMenu(false);
                      }}
                    >
                      Date Added
                    </div>

                    <div
                      style={styles.dropdownItem}
                      onClick={() => {
                        setSortBy("title");
                        setShowSortMenu(false);
                      }}
                    >
                      Title
                    </div>

                    <div
                      style={styles.dropdownItem}
                      onClick={() => {
                        setSortBy("engineer");
                        setShowSortMenu(false);
                      }}
                    >
                      Engineer
                    </div>

                    <div
                      style={styles.dropdownItem}
                      onClick={() => {
                        setSortBy("status");
                        setShowSortMenu(false);
                      }}
                    >
                      Status
                    </div>

                    <div
                      style={styles.dropdownItem}
                      onClick={() => {
                        setSortBy("flagged");
                        setShowSortMenu(false);
                      }}
                    >
                      Flagged
                    </div>
                  </div>
                )}
              </div>

              <div style={{ position: "relative" }}>
                <Tooltip text="Select" position="top">
                <button
                  style={styles.selectBox}
                  onClick={() => setShowSelectMenu(!showSelectMenu)}
                >
                  {selectedReports.length > 0 ? "✓" : ""}
                  <span style={{ marginLeft: "10px" }}>⌄</span>
                </button>
                </Tooltip>
                {showSelectMenu && (
                  <div style={styles.selectDropdown}>
                    <div style={styles.dropdownItem} onClick={selectAllVisible}>
                      Select All
                    </div>

                    <div style={styles.dropdownItem} onClick={deselectAll}>
                      Deselect
                    </div>
                  </div>
                )}
              </div>

              {selectedReports.length > 0 && (
                <>
                  <button style={styles.iconAction} onClick={deleteSelectedReports}>
                    🗑️ Delete
                  </button>

                  <button style={styles.iconAction} onClick={downloadSelectedReports}>
                    ⬇ Download
                  </button>

                  <button style={styles.iconAction} onClick={openSelectedInTabs}>
                    ↗ Open Tabs
                  </button>

                  <span style={styles.selectedText}>
                    {selectedReports.length} selected
                  </span>
                </>
              )}
            </div>

            {visibleReports.length === 0 && <p>No reports found.</p>}

            {viewMode === "cards" ? (
              <div style={styles.reportGrid}>
                {visibleReports.map((report) => {
                  const related = getRelatedProjectNames(report);

                  return (
                    <div
                      id={`report-${report.id}`}
                      key={report.id}
                      style={{
                        ...styles.reportCard,
                        border:
                          highlightedReport === report.id
                            ? "3px solid #f4b400"
                            : "1px solid #dfe5df",
                        animation:
                          highlightedReport === report.id
                            ? "pulse 1s ease"
                            : "none",
                      }}
                    >
                      <div style={styles.icons}>
                        <Tooltip text="Select" position="top">
                        <input
                        style={styles.cardTopIcons}
                          type="checkbox"
                          checked={selectedReports.includes(report.id)}
                          onChange={() => toggleSelect(report.id)}
                        />
                        </Tooltip>
                        {activeTab !== "deleted" && (
                          <>
                          <Tooltip text="Flag report" position="top">
                            <button
                              style={styles.iconBtn}
                              onClick={() => toggleFlag(report.id)}
                            >
                              <Flag
                              size={20}
                              strokeWidth={2}
                              color={report.flagged ? "#F4B400" : "#666"}
                              fill={report.flagged ? "#F4B400" : "none"}
                              />
                              
                            </button>
                            </Tooltip>
                            <Tooltip text="Pin report" position="top">
                            <button
                              style={styles.iconBtn}
                              onClick={() => togglePin(report.id)}
                            >
                              <MapPin
                                  size={20}
                                  strokeWidth={2}
                                  color={report.pinned ? "#D93025" : "#666"}
                                  fill={report.pinned ? "#D93025" : "none"}
                                />
                            </button>
                            </Tooltip>
                          </>
                        )}
                      </div>

                      <h2 style={styles.reportTitle}>{highlightText(report.title)}</h2>

                      <p style={styles.cardInfo}>
                        <b>File:</b>{" "}
                        <ShortFileName name={report.fileName} max={26}/></p>
                      <p style={styles.cardInfo}>
                        <b>Date:</b> {report.date}
                      </p>
                      <p style={styles.cardInfo}>
                        <b>Time:</b> {report.time}
                      </p>
                      <p style={styles.cardInfo}>
                        <b>Engineer:</b> {highlightText(report.engineer)}
                      </p>
                      <p style={styles.cardInfo}>
                        <b>Status:</b> {report.status || "-"}
                      </p>
                      <p style={styles.cardInfo}>
                        <b>Description:</b> {highlightText(report.description || "-")}
                      </p>

                      <div style={styles.related}>
                        <b>Related to:</b>{" "}
                        {related.length === 0
                          ? "None"
                          : related.map((project) => (
                              <span key={project.id} style={styles.miniBubble}>
                                {highlightText(project.projectTitle)}
                              </span>
                            ))}
                      </div>

                      <div style={styles.actions}>
                        <button
                          style={styles.outlineBtn}
                          onClick={() => viewReportFile(report)}
                        >
                          View
                        </button>

                        <button
                          style={styles.outlineBtn}
                          onClick={() => downloadReportFile(report)}
                        >
                          Download
                        </button>

                        {activeTab === "deleted" ? (
                            user?.role === "admin" && (
                              <>
                                <button
                                  style={styles.greenBtn}
                                  onClick={() => restoreReport(report.id)}
                                >
                                  Restore
                                </button>

                                <button
                                  style={styles.deleteBtn}
                                  onClick={() => permanentDeleteReport(report.id)}
                                >
                                  Delete Forever
                                </button>
                              </>
                            )
                          ) : (
                                                    <button
                            style={styles.deleteBtn}
                            onClick={() => deleteReport(report.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={styles.tableWrap}>
                <table style={styles.reportsTable}>
                  <thead>
                    <tr>
                      <th style={styles.tableSecondColumn} rowSpan="2">
                        Actions
                      </th>

                      <th colSpan="6" style={styles.tableHeader}>
                        Report Overview
                      </th>

                      <th colSpan="2" style={styles.tableHeader}>
                        Related Overview
                      </th>

                      <th style={styles.tableSecondColumn} rowSpan="2">
                        Report Actions
                      </th>
                    </tr>

                    <tr>
                      <th style={styles.tableTh}>Title</th>
                      <th style={styles.tableTh}>File</th>
                      <th style={styles.tableTh}>Date</th>
                      <th style={styles.tableTh}>Time</th>
                      <th style={styles.tableTh}>Engineer</th>
                      <th style={styles.tableTh}>Status</th>
                      <th style={styles.tableTh}>Description</th>
                      <th style={styles.tableTh}>Related Projects</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleReports.map((report) => {
                      const related = getRelatedProjectNames(report);

                      return (
                        <tr
                          id={`report-${report.id}`}
                          key={report.id}
                          style={{
                            border:
                              highlightedReport === report.id
                                ? "3px solid #f4b400"
                                : "1px solid #e1e7e1",
                          }}
                        >
                          <td style={styles.tableCell}>
                            <div style={styles.tableQuickActions}>
                              <input
                                type="checkbox"
                                checked={selectedReports.includes(report.id)}
                                onChange={() => toggleSelect(report.id)}
                              />

                              {activeTab !== "deleted" && (
                                <>
                                  <button
                                    style={styles.smallIcon}
                                    onClick={() => toggleFlag(report.id)}
                                  >
                                    <Flag
                                      size={20}
                                      strokeWidth={2}
                                      color={report.flagged ? "#F4B400" : "#666"}
                                      fill={report.flagged ? "#F4B400" : "none"}
                                    />
                                  </button>

                                  <button
                                    style={styles.smallIcon}
                                    onClick={() => togglePin(report.id)}
                                  >
                                    <MapPin
                                        size={20}
                                        strokeWidth={2}
                                        color={report.pinned ? "#D93025" : "#666"}
                                        fill={report.pinned ? "#D93025" : "none"}
                                      />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>

                          <td style={styles.tableCell}>
                            <b style={{ color: "#184b34" }}>
                              {highlightText(report.title)}
                            </b>
                          </td>

                          <td style={styles.tableCell}>
                            <td style={styles.tableCell}>
                              <ShortFileName name={report.fileName} max={22}/></td>
                          </td>

                          <td style={styles.tableCell}>{report.date}</td>

                          <td style={styles.tableCell}>{report.time}</td>

                          <td style={styles.tableCell}>
                            {highlightText(report.engineer)}
                          </td>

                          <td style={styles.tableCell}>{report.status || "-"}</td>

                          <td style={styles.tableCell}>
                            {highlightText(report.description || "-")}
                          </td>

                          <td style={styles.tableCell}>
                            {related.length === 0 ? (
                              "None"
                            ) : (
                              <div style={styles.pillWrap}>
                                {related.map((project) => (
                                  <span key={project.id} style={styles.miniBubble}>
                                    {project.projectTitle}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>

                          <td style={{ ...styles.tableCell, position: "relative", overflow: "visible" }}>
                            <button
                              style={styles.tableDropdownBtn}
                              onClick={() =>
                                setOpenActionMenu(
                                  openActionMenu === report.id ? null : report.id
                                )
                              }
                            >
                              Actions ▾
                            </button>

                            {openActionMenu === report.id && (
                              <div style={styles.tableDropdown}>
                                <div onClick={() => viewReportFile(report)}>View</div>

                                <div onClick={() => downloadReportFile(report)}>
                                  Download
                                </div>

                                {activeTab === "deleted" ? (
                                  user?.role === "admin" && (
                                    <>
                                      <div onClick={() => restoreReport(report.id)}>
                                        Restore
                                      </div>

                                      <div onClick={() => permanentDeleteReport(report.id)}>
                                        Delete Forever
                                      </div>
                                    </>
                                  )
                                ) : (
                                  <div onClick={() => deleteReport(report.id)}>
                                    Delete
                                  </div>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

const styles = {
  layout: {
    width: "calc(100vw - 110px)",
    maxWidth: "2800px",
    margin: "0 auto",
    padding: "50px 40px",
  },

  main: {
    minWidth: 0,
    width: "100%",
  },

  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  heading: {
    fontSize: "48px",
    margin: 0,
  },

  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  search: {
    padding: "12px 18px",
    width: "320px",
    borderRadius: "12px",
    border: "1px solid #c9cfc9",
    fontSize: "15px",
    outline: "none",
  },

  refresh: {
    background: "#abbab3",
    color: "white",
    border: "none",
    padding: "3px 10px",
    borderRadius: "8px",
    fontSize: "30px",
    cursor: "pointer",
  },

  tabs: {
    display: "flex",
    gap: "20px",
    borderBottom: "2px solid #ddd",
    paddingBottom: "12px",
    marginBottom: "25px",
  },

  tab: {
    opacity: 0.7,
    cursor: "pointer",
  },

  activeTab: {
    fontWeight: "700",
    borderBottom: "3px solid #0f6b3c",
    cursor: "pointer",
  },

  card: {
    background: "var(--glass)",
    padding: "30px",
    borderRadius: "18px",
    boxShadow: "0 6px 18px rgba(0,0,0,.06)",
  },

  input: {
    display: "block",
    width: "100%",
    padding: "13px",
    borderRadius: "10px",
    border: "1px solid #ccc",
    margin: "10px 0 18px",
  },

  textarea: {
    width: "100%",
    minHeight: "100px",
    padding: "13px",
    borderRadius: "10px",
    border: "1px solid #ccc",
    margin: "10px 0 18px",
  },

  projectTools: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "12px",
  },

  bubbles: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "10px",
  },

  bubble: {
    border: "1px solid #0B5D3B",
    background: "#eef6ef",
    color: "#0B5D3B",
    padding: "9px 16px",
    borderRadius: "999px",
    cursor: "pointer",
  },

  activeBubble: {
    border: "none",
    background: "#0B5D3B",
    color: "white",
    padding: "9px 16px",
    borderRadius: "999px",
    cursor: "pointer",
  },

  muted: {
    opacity: 0.6,
    marginTop: "12px",
  },

  actions: {
    display: "flex",
    gap: "12px",
    marginTop: "20px",
    flexWrap: "wrap",
  },

  greenBtn: {
    background: "#0B5D3B",
    color: "white",
    border: "none",
    padding: "12px 22px",
    borderRadius: "9px",
    cursor: "pointer",
  },

  outlineBtn: {
    background: "var(--glass)",
    color: "#0B5D3B",
    border: "1px solid #0B5D3B",
    padding: "12px 22px",
    borderRadius: "9px",
    cursor: "pointer",
  },

  deleteBtn: {
    background: "#b73333",
    color: "white",
    border: "none",
    padding: "12px 22px",
    borderRadius: "9px",
    cursor: "pointer",
  },

  systemItem: {
    background: "#fff8e638",
    borderLeft: "5px solid #d8a900",
    padding: "15px",
    borderRadius: "10px",
    marginTop: "12px",
    fontSize:"18px"
  },

  selectionBar: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginTop: "25px",
    marginBottom: "30px",
    flexWrap: "wrap",
  },

  iconAction: {
    background: "var(--glass)",
    border: "1px solid #184b34",
    color: "var(--title)",
    padding: "9px 14px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  selectBox: {
    width: "42px",
    height: "36px",
    border: "1px solid #b8c7bd",
    background: "var(--glass)",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
  },

  selectDropdown: {
    position: "absolute",
    top: "42px",
    left: "0",
    background: "var(--glass)",
    border: "1px solid #ddd",
    borderRadius: "10px",
    boxShadow: "0 5px 15px rgba(0,0,0,.1)",
    zIndex: 10,
    overflow: "visible",
  },

  dropdownItem: {
    padding: "10px 35px 10px 15px",
    cursor: "pointer",
    borderBottom: "1px solid #eee",
  },

  selectedText: {
    fontSize: "14px",
    color: "var(--title)",
    fontWeight: "700",
  },

  reportGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(460px, 1fr))",
    gap: "28px",
    alignItems: "stretch",
  },

  reportCard: {
    background: "var(--glass)",
    borderRadius: "18px",
    padding: "26px",
    boxShadow: "0 6px 18px rgba(0,0,0,.06)",
    overflow: "visible",
  },

  icons: {
    display: "flex",
    gap: "10px",
    marginBottom: "12px",
  },

  iconBtn: {
  background: "transparent",
  border: "none",
  cursor: "pointer",
  padding: "0",
  width: "24px",
  height: "24px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
},

smallIcon: {
  background: "transparent",
  border: "none",
  cursor: "pointer",
  padding: "0",
  width: "24px",
  height: "24px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
},

  reportTitle: {
    color: "var(--title)",
    marginBottom: "15px",
    fontSize: "30px",
  },

  cardInfo: {
    fontSize: "18px",
    lineHeight: "1.8",
    margin: "4px 0",
  },

  related: {
    marginTop: "15px",
    fontSize: "17px",
  },

  miniBubble: {
    display: "inline-block",
    background: "#eef6ef",
    color: "var(--title)",
    padding: "6px 10px",
    borderRadius: "999px",
    margin: "5px",
    fontSize: "13px",
    fontWeight: "700",
  },

  tableWrap: {
  background: "var(--glass)",
  borderRadius: "18px",
  padding: "18px",
  boxShadow: "0 6px 18px rgba(0,0,0,.06)",
  overflowX: "auto",
  overflowY: "visible",
},

  reportsTable: {
    width: "1800px",
    minWidth: "1600px",
    borderCollapse: "collapse",
    tableLayout: "fixed",
    fontSize: "15px",
  },

  tableHeader: {
    fontSize: "30px",
    fontWeight: "700",
    padding: "10px 20px 30px",
    textAlign: "left",
  },

  tableSecondColumn: {
    fontSize: "18px",
    fontWeight: "900",
    padding: "100px 10px 0px",
    textAlign: "left",
  },

  tableTh: {
    fontSize: "15px",
    padding: "10px 10px 1px",
    textAlign: "left",
    verticalAlign: "top",
  },

  tableCell: {
    fontSize: "17px",
    padding: "12px 10px",
    lineHeight: "1.5",
    verticalAlign: "top",
  },

  tableQuickActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    whiteSpace: "nowrap",
  },

  tableDropdownBtn: {
    background: "var(--glass)",
    border: "1px solid #184b34",
    color: "var(--title)",
    padding: "9px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
  },

  tableDropdown: {
  position: "absolute",
  top: "45px",
  right: "0",
  background: "var(--glass)",
  border: "1px solid #ddd",
  borderRadius: "10px",
  boxShadow: "0 5px 15px rgba(0,0,0,.12)",
  zIndex: 9999,
  minWidth: "150px",
  padding: "10px",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  cursor: "pointer",
},

  pillWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },

  mark: {
    background: "#f4b942",
    color: "var(--text)",
    padding: "2px 4px",
    borderRadius: "4px",
    fontWeight: "700",
  },

  cardTopIcons:{
  width:"18px",
  height:"18px",
  cursor:"pointer"
  }
};