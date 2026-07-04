import { useState, useEffect, useRef } from "react";
import { getCurrentUser } from "../utils/auth";
import { addNotification } from "../utils/notifications";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import Tooltip from "../components/Tooltip";
import jsPDF from "jspdf";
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
  const [showFull, setShowFull] = useState(false);
  const popupRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setShowFull(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (!name) return "-";

  const text = String(name);
  const isLong = text.length > max;
  const shortText = isLong ? text.slice(0, max) : text;

  return (
    <span ref={popupRef} style={{ position: "relative", display: "inline-block" }}>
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

export default function History(){
const user = getCurrentUser();
if (!user) {
  return <Navigate to="/" />;
}
const navigate = useNavigate();
const location = useLocation();
const [projects,setProjects] = useState([]);
const [highlightedProject, setHighlightedProject] = useState(null);
const [activeTab, setActiveTab] = useState("all");
const [categories,setCategories] = useState([]);
const [selectedProjects, setSelectedProjects] = useState([]);
const [showSelectMenu, setShowSelectMenu] = useState(false);
const [showCategoryMenu, setShowCategoryMenu] = useState(false);
const [dragOverCategory, setDragOverCategory] = useState(null);
const [openCategories, setOpenCategories] = useState([]);
const [sortBy, setSortBy] = useState("date");
const [showSortMenu, setShowSortMenu] = useState(false);
const [viewMode, setViewMode] = useState("cards");
const [openRowMenu, setOpenRowMenu] = useState(null);
const [openActionMenu, setOpenActionMenu] = useState(null);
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

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener(
      "mousedown",
      handleClickOutside
    );
  };
}, []);
/* ///////////////////////// */
useEffect(() => {

const action =
localStorage.getItem(
"notificationAction"
);

if(action === "deleted"){

setActiveTab("deleted");

return;

}

setActiveTab("all");

}, [location]);

const [searchTerm, setSearchTerm] = useState(
localStorage.getItem("globalSearch") || ""
);
const [showFilters, setShowFilters] =
useState(false);

const [selectedEngineers,
setSelectedEngineers] = useState([]);

const [selectedStatuses,
setSelectedStatuses] = useState([]);

const [selectedDecisions,
setSelectedDecisions] = useState([]);

const [selectedDate,
setSelectedDate] = useState("");

const currentUser = getCurrentUser();


const isAdmin =
  currentUser?.role === "admin" ||
  currentUser?.type === "admin" ||
  currentUser?.isAdmin === true;

const removeProjectsFromCategories = (projectIds) => {
  const ids = projectIds.map(String);

  const updatedCategories = categories.map(cat => ({
    ...cat,
    projectIds: (cat.projectIds || []).filter(
      id => !ids.includes(String(id))
    )
  }));

  setCategories(updatedCategories);
  localStorage.setItem("categories", JSON.stringify(updatedCategories));
};

const clearFilters = () => {
  setSelectedEngineers([]);
  setSelectedStatuses([]);
  setSelectedDecisions([]);
  setSelectedDate("");
  setSearchTerm("");
  localStorage.setItem("globalSearch", "");
};

/* ////////////////////////*/

useEffect(() => {
  const targetProject = localStorage.getItem("notificationProjectId");
  if (!targetProject) return;

  const projectId = Number(targetProject);

  const timer = setTimeout(() => {
    const card = document.getElementById(`project-${projectId}`);

    if (card) {
      setHighlightedProject(projectId);

      card.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      setTimeout(() => {
        setHighlightedProject(null);
        localStorage.removeItem("notificationProjectId");
        localStorage.removeItem("notificationAction");
      }, 2500);
    }
  }, 700);

  return () => clearTimeout(timer);
}, [location.state, activeTab, projects]);


/* ///////File Download/////////*/

const createPerformanceChart = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 500;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "black";
  ctx.font = "32px Arial";
  ctx.fillText("Performance Trend", 40, 45);

  ctx.strokeStyle = "#aaa";
  ctx.beginPath();
  ctx.moveTo(90, 80);
  ctx.lineTo(90, 430);
  ctx.lineTo(850, 430);
  ctx.stroke();

  const rop = [
    [100, 90],
    [300, 150],
    [500, 230],
    [700, 270],
    [850, 300],
  ];

  const mse = [
    [100, 405],
    [300, 395],
    [500, 385],
    [700, 390],
    [850, 375],
  ];

  ctx.strokeStyle = "#4f9bad";
  ctx.lineWidth = 4;
  ctx.beginPath();
  rop.forEach((p, i) => {
    i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
  });
  ctx.stroke();

  ctx.strokeStyle = "#3d9b73";
  ctx.beginPath();
  mse.forEach((p, i) => {
    i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
  });
  ctx.stroke();

  return canvas.toDataURL("image/png");
};

const createFormationChart = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 500;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "black";
  ctx.font = "32px Arial";
  ctx.fillText("Formation Distribution", 40, 45);

  const values = [40, 30, 20, 10];
  const colors = ["#48a07b", "#4f9bad", "#ffb000", "#ff4b4b"];

  let start = -Math.PI / 2;
  const total = values.reduce((a, b) => a + b, 0);

  values.forEach((value, index) => {
    const angle = (value / total) * Math.PI * 2;

    ctx.beginPath();
    ctx.moveTo(450, 260);
    ctx.arc(450, 260, 140, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = colors[index];
    ctx.fill();

    start += angle;
  });

  return canvas.toDataURL("image/png");
};

const downloadAIReport = (project) => {
  const doc = new jsPDF();

  doc.setFontSize(24);
  doc.text("BP Oman AI Forecast Report", 20, 25);

  doc.setFontSize(16);
  doc.text(`Project Title: ${project.projectTitle || "Untitled Project"}`, 20, 50);
  doc.text(`Excel File: ${project.excelFile || "No File"}`, 20, 65);
  doc.text(`Engineer: ${project.engineer || "Unknown"}`, 20, 80);
  doc.text(`Date: ${project.date}`, 20, 95);
  doc.text(`Time: ${project.time}`, 20, 110);

  doc.setFontSize(18);
  doc.text("AI Results Summary", 20, 140);

  doc.setFontSize(14);
  doc.text(`Decision: ${project.decision || "-"}`, 20, 160);
  doc.text(`Status: ${project.aiStatus || "-"}`, 20, 175);
  doc.text("Confidence: 87%", 20, 190);
  doc.text("Recommended Action: Continue drilling until 2200 ft", 20, 205);
  doc.text("Bit Wear Condition: Acceptable", 20, 220);
  doc.text("Monitoring Note: Monitor MSE increase after 1800 ft", 20, 235);

  doc.addPage();
  doc.addImage(createPerformanceChart(), "PNG", 10, 20, 190, 110);

  doc.addPage();
  doc.addImage(createFormationChart(), "PNG", 10, 20, 190, 110);

  doc.save(`${project.projectTitle || "BP_AI_Report"}.pdf`);
};


/* ////////////////////////*/

useEffect(()=>{

loadProjects();

const updateSearch = () => {

setSearchTerm(
localStorage.getItem("globalSearch") || ""
);

};

window.addEventListener(
"searchUpdated",
updateSearch
);

return () => {

window.removeEventListener(
"searchUpdated",
updateSearch
);

};

},[]);


const loadProjects = () => {
const saved =
JSON.parse(
localStorage.getItem("historyProjects")
) || [];

setProjects(saved);
};
useEffect(() => {
  setCategories(
    JSON.parse(localStorage.getItem("categories")) || []
  );
}, []);

const highlightText = (text) => {

if(!searchTerm || !text) return text;

const regex = new RegExp(`(${searchTerm})`, "gi");

const parts = text.toString().split(regex);

return parts.map((part, index) =>

part.toLowerCase() === searchTerm.toLowerCase()

? (
<span
key={index}
style={{
background:"#f4b942",
color:"#111",
padding:"2px 4px",
borderRadius:"4px",
fontWeight:"700"
}}
>
{part}
</span>
)

: part

);

};


const deleteProject = (id) => {

const confirmDelete = window.confirm(
"Are you sure that you want to delete this project?"
);

if(!confirmDelete) return;

const updated = projects.map(project => {

if(project.id === id){

const deletedProject = project;

addNotification({

id: Date.now(),

title: "Project Deleted",

text: `${currentUser?.name} deleted project "${project.projectTitle}"`,

severity: "warning",

projectId: project.id,

projectTitle: project.projectTitle,

engineer: currentUser?.name,

action: "deleted",

read:false,

time:new Date().toLocaleTimeString(),

date:new Date().toLocaleDateString()
});

removeProjectsFromCategories([id]);

return {
  ...project,
  deleted: true,
  flagged: false,
  pinned: false
};

}

return project;

});

setProjects(updated);

localStorage.setItem(
"historyProjects",
JSON.stringify(updated)
);

};


const permanentDelete = (id) => {

const confirmDelete = window.confirm(
"This project will be deleted forever."
);

if(!confirmDelete) return;

const updated = projects.filter(
project => project.id !== id
);

setProjects(updated);

localStorage.setItem(
"historyProjects",
JSON.stringify(updated)
);

};

const restoreProject = (id) => {
  const updated = projects.map(project =>
    project.id === id
      ? { ...project, deleted: false }
      : project
  );

  setProjects(updated);
  localStorage.setItem("historyProjects", JSON.stringify(updated));
};

const visibleProjects = projects.filter(project => {

const search =
searchTerm.toLowerCase();

const matchesSearch =

project.projectTitle?.toLowerCase().includes(search) ||

project.excelFile?.toLowerCase().includes(search) ||

project.engineer?.toLowerCase().includes(search) ||

project.status?.toLowerCase().includes(search) ||

project.decision?.toLowerCase().includes(search) ||

project.aiStatus?.toLowerCase().includes(search) ||

project.date?.toLowerCase().includes(search);


const matchesEngineer =

selectedEngineers.length === 0 ||

selectedEngineers.includes(
project.engineer
);


const matchesStatus =

selectedStatuses.length === 0 ||

selectedStatuses.includes(
project.status
);


const matchesDecision =

selectedDecisions.length === 0 ||

selectedDecisions.includes(
project.decision
);


let formattedSelectedDate = "";

if (selectedDate) {

const parts = selectedDate.split("-");

formattedSelectedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;

}

const matchesDate =
!selectedDate || project.date === formattedSelectedDate;


const matchesFilters =

matchesEngineer &&
matchesStatus &&
matchesDecision &&
matchesDate;

if(activeTab === "deleted"){

return (
project.deleted === true && matchesSearch && matchesFilters
);

}

if(activeTab === "scheduled"){
  return (
    project.recordType === "scheduled" &&
    project.deleted !== true &&
    matchesSearch &&
    matchesFilters
  );
}

if(activeTab === "draft"){
  return (
    project.recordType === "draft" &&
    project.deleted !== true &&
    matchesSearch &&
    matchesFilters
  );
}

if(activeTab === "my"){

return (
project.engineer === currentUser?.name &&
project.deleted !== true && matchesSearch && matchesFilters
);

}

return (
project.deleted !== true && matchesSearch && matchesFilters
);

});


const processScheduledProject = (id) => {
  const updated = projects.map((project) => {
    if (project.id === id) {
      return {
        ...project,
        recordType: "processed",
        status: "Completed",
        decision: "Drill",
        aiStatus: "Stable",
        processingTime: "1 minute",
        processedAt: new Date().toISOString(),
      };
    }

    return project;
  });

  localStorage.setItem("historyProjects", JSON.stringify(updated));
  setProjects(updated);

  window.dispatchEvent(new Event("historyUpdated"));
};

const toggleProjectSelect = (id) => {
  if (selectedProjects.includes(id)) {
    setSelectedProjects(selectedProjects.filter(item => item !== id));
  } else {
    setSelectedProjects([...selectedProjects, id]);
  }
};

const toggleFlagProject = (id) => {
  const updated = projects.map(project =>
    project.id === id
      ? { ...project, flagged: !project.flagged }
      : project
  );

  setProjects(updated);
  localStorage.setItem("historyProjects", JSON.stringify(updated));
};

const togglePinProject = (id) => {
  const pinnedCount = projects.filter(p => p.pinned).length;
  const project = projects.find(p => p.id === id);

  if (!project?.pinned && pinnedCount >= 3) {
    alert("You can pin only 3 projects. Unpin one project first.");
    return;
  }

  const updated = projects.map(project =>
    project.id === id
      ? { ...project, pinned: !project.pinned }
      : project
  );

  setProjects(updated);
  localStorage.setItem("historyProjects", JSON.stringify(updated));
};

const selectAllVisible = () => {
  setSelectedProjects(visibleProjects.map(project => project.id));
  setShowSelectMenu(false);
};

const deselectAll = () => {
  setSelectedProjects([]);
  setShowSelectMenu(false);
};

const deleteSelectedProjects = () => {
  if (!window.confirm("Delete selected projects?")) return;

  const updated = projects.map(project =>
    selectedProjects.includes(project.id)
      ? {
          ...project,
          deleted: true,
          flagged: false,
          pinned: false
        }
      : project
  );

  removeProjectsFromCategories(selectedProjects);

  setProjects(updated);
  localStorage.setItem("historyProjects", JSON.stringify(updated));
  setSelectedProjects([]);
};

const assignSelectedToCategory = (categoryId) => {
  const updatedCategories = categories.map(cat => {
    if (cat.id === categoryId) {
      const existingIds = cat.projectIds || [];

      return {
        ...cat,
        projectIds: Array.from(
          new Set([...existingIds.map(String), ...selectedProjects.map(String)])
        ),
      };
    }

    return cat;
  });

  setCategories(updatedCategories);
  localStorage.setItem("categories", JSON.stringify(updatedCategories));

  setSelectedProjects([]);
  setShowCategoryMenu(false);
};

const assignOneProjectToCategory = (categoryId, projectId) => {
  const updatedCategories = categories.map(cat => {
    if (cat.id === categoryId) {
      const existingIds = cat.projectIds || [];

      return {
        ...cat,
        projectIds: Array.from(
          new Set([...existingIds.map(String), String(projectId)])
        ),
      };
    }

    return cat;
  });

  setCategories(updatedCategories);
  localStorage.setItem("categories", JSON.stringify(updatedCategories));
  setDragOverCategory(null);
};

const openSelectedInTabs = () => {
  selectedProjects.forEach(id => {
    window.open(`/forecast/${id}`, "_blank");
  });
};

const getProjectCategory = (projectId) => {
  const foundCategory = categories.find(cat =>
    (cat.projectIds || []).map(String).includes(String(projectId))
  );

  return foundCategory?.title || "No Category";
};

const toggleCategoryOpen = (categoryId) => {
  if (openCategories.includes(categoryId)) {
    setOpenCategories(openCategories.filter(id => id !== categoryId));
  } else {
    setOpenCategories([...openCategories, categoryId]);
  }
};




return(
<div style={styles.layout}>






<main style={styles.main}>

<div style={styles.topRow}>

<h1 style={styles.heading}>
History
</h1>

<div style={styles.searchBox}>

<input
  placeholder="Search names, titles, files..."
  value={searchTerm}
  onChange={(e) => {
    setSearchTerm(e.target.value);

    localStorage.setItem(
      "globalSearch",
      e.target.value
    );
  }}
  style={{
    ...styles.search,
    background:
      localStorage.getItem("theme") === "dark"
        ? "#16211d"
        : "#ffffff",

    color:
      localStorage.getItem("theme") === "dark"
        ? "#f5f5f5"
        : "#111111",

    border:
      localStorage.getItem("theme") === "dark"
        ? "1px solid #294037"
        : "1px solid #c9cfc9"
  }}
/>


<button
style={styles.filterBtn}
onClick={()=>
setShowFilters(!showFilters)
}
>
<>
  <Filter size={15} />
  <span>Filters</span>
</>
</button>

<Tooltip text="Refresh Page">
<button
style={styles.refresh}
onClick={loadProjects}
>
↻
</button>
</Tooltip>
</div>

</div>


{showFilters && (

<div style={styles.filterPanel}>

<h3>Filters</h3>

{/* Engineer */}

<div style={styles.filterGroup}>

<p>Engineer</p>

{[...new Set(
    [
      ...projects.map(p => p.engineer),
      ...(JSON.parse(localStorage.getItem("users")) || []).map(u => u.name)
    ].filter(Boolean)
  )
].map(name => (

<label key={name}
style={styles.checkRow}
>

<input
type="checkbox"
checked={
selectedEngineers.includes(name)
}
onChange={(e)=>{

if(e.target.checked){

setSelectedEngineers([
...selectedEngineers,
name
]);

}else{

setSelectedEngineers(
selectedEngineers.filter(
n => n !== name
)
);

}

}}
/>

{name}

</label>

))}

</div>

{/* Status */}

<div style={styles.filterGroup}>

<p>Status</p>

{["Downloaded","Processing",
"Completed","Failed"]
.map(status => (

<label key={status}
style={styles.checkRow}
>

<input
type="checkbox"
checked={
selectedStatuses.includes(status)
}
onChange={(e)=>{

if(e.target.checked){

setSelectedStatuses([
...selectedStatuses,
status
]);

}else{

setSelectedStatuses(
selectedStatuses.filter(
s => s !== status
)
);

}

}}
/>

{status}

</label>

))}

</div>

{/* Decision */}

<div style={styles.filterGroup}>

<p>Decision</p>

{["Drill","Trip","Continue"]
.map(decision => (

<label key={decision}
style={styles.checkRow}
>

<input
type="checkbox"
checked={
selectedDecisions.includes(decision)
}
onChange={(e)=>{

if(e.target.checked){

setSelectedDecisions([
...selectedDecisions,
decision
]);

}else{

setSelectedDecisions(
selectedDecisions.filter(
d => d !== decision
)
);

}

}}
/>

{decision}

</label>

))}

</div>

{/* Date */}

<div style={styles.filterGroup}>

<p>Date</p>

<input
type="date"
value={selectedDate}
onChange={(e)=>
setSelectedDate(e.target.value)
}
/>

</div>
<button
  style={styles.clearFilterBtn}
  onClick={clearFilters}
>
  Clear Filters
</button>

</div>

)}

{/* filter tabs */}

<div style={styles.tabs}>

<div
style={
activeTab==="all"
? styles.activeTab
: styles.tab
}
onClick={()=>setActiveTab("all")}
>
All (
{
projects.filter(
p => p.deleted !== true
).length
}
)
</div>

<div
style={
activeTab==="my"
? styles.activeTab
: styles.tab
}
onClick={()=>setActiveTab("my")}
>
My Projects (
{
projects.filter(
p =>
p.engineer === currentUser?.name &&
p.deleted !== true
).length
}
)
</div>

<div
style={
activeTab==="scheduled"
? styles.activeTab
: styles.tab
}
onClick={()=>setActiveTab("scheduled")}
>
Scheduled (
{
projects.filter(
p => p.recordType === "scheduled" && p.deleted !== true
).length
}
)
</div>

<div
style={
activeTab==="draft"
? styles.activeTab
: styles.tab
}
onClick={()=>setActiveTab("draft")}
>
Drafted (
{
projects.filter(
p => p.recordType === "draft" && p.deleted !== true
).length
}
)
</div>

<div
style={
activeTab==="deleted"
? styles.activeTab
: styles.tab
}
onClick={()=>setActiveTab("deleted")}
>
Deleted (
{
projects.filter(
p => p.deleted === true
).length
}
)
</div>

</div>


<div style={styles.selectionBar}>

  <div style={{ position: "relative" }}>
    <button
      style={styles.iconAction}
      onClick={() => setViewMode(viewMode === "cards" ? "table" : "cards")}
    >
      {viewMode === "cards" ? <> <LayoutGrid size={15} /><span>Cards View</span></> : "☰ Table View"}
    </button>
  </div>

  <div style={{ position: "relative" }}>
    <button
      style={styles.iconAction}
      onClick={() => setShowSortMenu(!showSortMenu)}
    >
       <ArrowUpDown size={15} /> {sortBy === "date" ? "Date Issued" :
        sortBy === "name" ? "Name" :
        sortBy === "category" ? "Category" :
        sortBy === "flagged" ? "Flagged" :
        "Sort"}
    </button>

    {showSortMenu && (
      <div style={styles.selectDropdown}>
        <div style={styles.dropdownItem} onClick={() => setSortBy("name")}>
          Name
        </div>

        <div style={styles.dropdownItem} onClick={() => setSortBy("date")}>
          Date Issued
        </div>

        <div style={styles.dropdownItem} onClick={() => setSortBy("category")}>
          Category
        </div>

        <div style={styles.dropdownItem} onClick={() => setSortBy("flagged")}>
          Flagged
        </div>
      </div>
    )}
  </div>

  <div style={{ position: "relative" }}>
    <Tooltip text="Select">
    <button
      style={styles.selectBox}
      onClick={() => setShowSelectMenu(!showSelectMenu)}
    >
      {selectedProjects.length > 0 ? "✓" : ""}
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

  {selectedProjects.length > 0 && (
    <>
      <button style={styles.iconAction} onClick={deleteSelectedProjects}>
         <Trash2 size={18} /> Delete
      </button>
      <button
        style={styles.iconAction}
        onClick={() => setShowCategoryMenu(!showCategoryMenu)}
      >
        <FolderOpen size={18} /> Categorize
      </button>

      <button style={styles.iconAction} onClick={openSelectedInTabs}>
         <SquareArrowOutUpRight size={18} /> Open Tabs
      </button>

      <span style={styles.selectedText}>
        {selectedProjects.length} selected
      </span>
    </>
  )}
</div>

{showCategoryMenu && (
  <p style={styles.categorizeHint}>
    Choose a category from the left sidebar.
  </p>
)}



{/* cards / table */}

<div style={{ marginTop: "35px" }}>
  {visibleProjects.length === 0 && (
    <p>No projects found.</p>
  )}

  {viewMode === "cards" ? (
    <div style={styles.cardGrid}>
      {[...visibleProjects]
        .sort((a, b) => {
          const filterUsed =
            searchTerm ||
            selectedEngineers.length > 0 ||
            selectedStatuses.length > 0 ||
            selectedDecisions.length > 0 ||
            selectedDate;

          if (!filterUsed) {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
          }

          if (sortBy === "flagged") {
            return Number(b.flagged === true) - Number(a.flagged === true);
          }

          if (sortBy === "name") {
            return (a.projectTitle || "").localeCompare(b.projectTitle || "");
          }

          if (sortBy === "category") {
            return getProjectCategory(a.id).localeCompare(getProjectCategory(b.id));
          }

          return Number(b.id) - Number(a.id);
        })
        .map(project => (
          <div
            id={`project-${project.id}`}
            key={project.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("projectId", String(project.id));
            }}
            style={{
              ...styles.card,
              border:
                highlightedProject === project.id
                  ? "3px solid #f4b400"
                  : styles.card.border,
              animation:
                highlightedProject === project.id
                  ? "pulse 1s ease"
                  : "none"
            }}
          >
            <div style={styles.cardTopIcons}>
              <Tooltip text="Select">
              <input
                type="checkbox"
                checked={selectedProjects.includes(project.id)}
                onChange={() => toggleProjectSelect(project.id)}
                style={styles.cardCheckbox}
              />
              </Tooltip>

              {activeTab !== "deleted" && (
                <>
                <Tooltip text="Flag card">
                  <button
                    style={styles.smallIcon}
                    onClick={() => toggleFlagProject(project.id)}
                  >
                    <Flag
                        size={20}
                        strokeWidth={2}
                        color={project.flagged ? "#F4B400" : "#666"}
                        fill={project.flagged ? "#F4B400" : "none"}
                      />
                  </button>
                  </Tooltip>

                <Tooltip text="Pin card">
                  <button
                    style={styles.smallIcon}
                    onClick={() => togglePinProject(project.id)}
                  >
                    <MapPin
                        size={20}
                        strokeWidth={2}
                        color={project.pinned ? "#D93025" : "#666"}
                        fill={project.pinned ? "#D93025" : "none"}
                      />
                  </button>
                  </Tooltip>
                </>
              )}
            </div>

            <div style={styles.cardContentGrid}>
              <div>
                <h2
                  onClick={() => navigate(`/forecast/${project.id}`)}
                  style={{
                    fontSize: "30px",
                    marginBottom: "8px",
                    color: "var(--title)",
                    cursor: "pointer"
                  }}
                >
                  {highlightText(project.projectTitle)}
                </h2>

                <p style={styles.cardInfo}> File: <ShortFileName name={project.excelFile} max={26} /></p>      
                <p style={styles.cardInfo}>Date: {project.date}</p>
                <p style={styles.cardInfo}>Time: {project.time}</p>

                {project.scheduledFor && (
                  <p style={styles.cardInfo}>Scheduled For: {project.scheduledFor}</p>
                )}

                <p style={styles.cardInfo}>Engineer: {highlightText(project.engineer)}</p>
                <p style={styles.cardInfo}>Status: {highlightText(project.status)}</p>
                <p style={styles.cardInfo}>Category: {getProjectCategory(project.id)}</p>
              </div>

              <div>
                <h3 style={{ marginBottom: "10px", fontSize: "30px" }}>
                  AI Overview
                </h3>

                <p style={styles.cardInfo}>Processing: {project.processingTime}</p>
                <p style={styles.cardInfo}>Decision: {highlightText(project.decision)}</p>
                <p style={styles.cardInfo}>AI Status: {project.aiStatus}</p>
              </div>
            </div>

            <div style={styles.actions}>
              {project.recordType === "scheduled" && (
                <button
                  style={styles.btn}
                  onClick={() => processScheduledProject(project.id)}
                >
                  Process Now
                </button>
              )}

              {project.recordType === "draft" && (
                <button
                  style={styles.btn}
                  onClick={() => navigate(`/upload?draftId=${project.id}`)}
                >
                  Edit Draft
                </button>
              )}

              <button style={styles.btn} onClick={() => downloadAIReport(project)}>
                Download
              </button>

              <button
                style={styles.btn}
                onClick={() => navigate(`/file-preview/${project.id}`)}
              >
                Excel File
              </button>

              <button
                style={styles.btn}
                onClick={() => {
                  localStorage.setItem("currentProjectTitle", project.projectTitle);
                  localStorage.setItem("currentExcelFile", project.excelFile);
                  navigate("/AIResults");
                }}
              >
                AI Output
              </button>

              {activeTab === "deleted" ? (
                <>
                  <button style={styles.btn} onClick={() => restoreProject(project.id)}>
                    Restore
                  </button>

                  {isAdmin && (
                    <button
                      style={styles.deleteBtn}
                      onClick={() => permanentDelete(project.id)}
                    >
                      Delete Forever
                    </button>
                  )}
                </>
              ) : (
                <button style={styles.deleteBtn} onClick={() => deleteProject(project.id)}>
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
    </div>
  ) : (
    <div style={styles.tableWrap}>
      <table style={styles.historyTable}>
        <thead>
            <tr>
              <th style = {styles.tableSecondCulomn}
               rowSpan="2">Actions</th>

              <th
                colSpan="5"
                style={styles.tableHeader}
              >
                File Overview
              </th>

              <th
                colSpan="3"
                style={styles.tableHeader}
              >
                AI Overview
              </th>

              <th style = {styles.tableSecondCulomn}
              rowSpan="2">Category</th>
              <th style = {styles.tableSecondCulomn}
              rowSpan="2">Project Actions</th>
            </tr>

            <tr>
              <th style={styles.historyTableThTd}>Title</th>
              <th style={styles.historyTableThTd}>Excel</th>
              <th style={styles.historyTableThTd}>Date</th>
              <th style={styles.historyTableThTd}>Time</th>
              <th style={styles.historyTableThTd}>Status</th>
              <th style={styles.historyTableThTd}>Processing</th>
              <th style={styles.historyTableThTd}>Decision</th>
              <th style={styles.historyTableThTd}>AI Status</th>
            </tr>
          </thead>

        <tbody>
          {[...visibleProjects].map(project => (
            <tr
                  id={`project-${project.id}`}
                  key={project.id}
                  style={{
                    border:
                      highlightedProject === project.id
                        ? "3px solid #f4b400"
                        : "1px solid #e1e7e1"
                  }}
                >
                  <td style={styles.tableCell}>
                    <div style={styles.tableQuickActions}>
                      <input
                        type="checkbox"
                        checked={selectedProjects.includes(project.id)}
                        onChange={() => toggleProjectSelect(project.id)}
                      />

                      {activeTab !== "deleted" && (
                        <>
                          <button
                            style={styles.smallIcon}
                            onClick={() => toggleFlagProject(project.id)}
                          >
                            <Flag
                              size={20}
                              strokeWidth={2}
                              color={project.flagged ? "#F4B400" : "#666"}
                              fill={project.flagged ? "#F4B400" : "none"}
                            />
                          </button>

                          <button
                            style={styles.smallIcon}
                            onClick={() => togglePinProject(project.id)}
                          >
                            <MapPin
                              size={20}
                              strokeWidth={2}
                              color={project.pinned ? "#D93025" : "#666"}
                              fill={project.pinned ? "#D93025" : "none"}
                            />
                          </button>
                        </>
                      )}
                    </div>
                  </td>

                  <td style={styles.tableCell}>
                    <b
                      style={{ color: "var(--title)", cursor: "pointer" }}
                      onClick={() => navigate(`/forecast/${project.id}`)}
                    >
                      {highlightText(project.projectTitle)}
                    </b>
                  </td>

                  <td style={styles.tableCell}><ShortFileName name={project.excelFile} max={22} /></td>
                  <td style={styles.tableCell}>{project.date}</td>

                  <td style={styles.tableCell}>{project.time}</td>

                  <td style={styles.tableCell}>{highlightText(project.status)}</td>

                  <td style={styles.tableCell}>{project.processingTime}</td>

                  <td style={styles.tableCell}>{highlightText(project.decision)}</td>

                  <td style={styles.tableCell}>{project.aiStatus}</td>

                  <td>{getProjectCategory(project.id)}</td>

                  <td style={{ position: "relative" }}>
                    <button
                      style={styles.tableDropdownBtn}
                      onClick={() =>
                        setOpenActionMenu(openActionMenu === project.id ? null : project.id)
                      }
                    >
                      Actions ▾
                    </button>

                    {openActionMenu === project.id && (
                      <div style={styles.tableDropdown}>
                        <div onClick={() => downloadAIReport(project)}>Download</div>

                        <div onClick={() => navigate(`/file-preview/${project.id}`)}>
                          Excel File
                        </div>

                        <div
                          onClick={() => {
                            localStorage.setItem("currentProjectTitle", project.projectTitle);
                            localStorage.setItem("currentExcelFile", project.excelFile);
                            navigate("/AIResults");
                          }}
                        >
                          AI Output
                        </div>

                        {activeTab === "deleted" ? (
                          <>
                            <div onClick={() => restoreProject(project.id)}>Restore</div>

                            {isAdmin && (
                              <div onClick={() => permanentDelete(project.id)}>
                                Delete Forever
                              </div>
                            )}
                          </>
                        ) : (
                          <div onClick={() => deleteProject(project.id)}>Delete</div>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>
</main>






<aside style={styles.sidebar}>
   <h3><div style={styles.categoryTitle}>
  <FolderOpen size={18} />
  <span>Categories</span>
</div></h3>
{categories.map(cat => (
<div key={cat.id} style={styles.categoryBlock}>

  <div
  style={{
    ...styles.categoryItem,
    background:
      dragOverCategory === cat.id
        ? "#e5f4ea"
        : "transparent",
    border:
      dragOverCategory === cat.id
        ? "2px dashed #0B5D3B"
        : "none",
        }}
        onClick={() => {
          if (showCategoryMenu && selectedProjects.length > 0) {
            assignSelectedToCategory(cat.id);
          } else {
            toggleCategoryOpen(cat.id);
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOverCategory(cat.id);
        }}
        onDragLeave={() => setDragOverCategory(null)}
        onDrop={(e) => {
          e.preventDefault();

          const projectId = e.dataTransfer.getData("projectId");

          if (projectId) {
            assignOneProjectToCategory(cat.id, projectId);
          }
        }}
      >
    <span>
      {openCategories.includes(cat.id) ? "⌄" : "›"}
    </span>

    <span style={styles.categoryList}> {cat.title}</span>
  </div>

  {openCategories.includes(cat.id) && (
    <div style={styles.categoryProjects}>
      {(cat.projectIds || []).map((projectId) => {
        const project = projects.find(
          p => String(p.id) === String(projectId)
        );

        if (!project || project.deleted) return null;

        return (
          <div
            key={projectId}
            style={styles.categoryProjectItem}
            onClick={() => window.open(`/forecast/${project.id}`, "_blank")}
          >
            {project.projectTitle}
          </div>
        );
      })}
    </div>
  )}

</div> ))}

</aside>
</div>

)

}



const styles={

filterBtn:{
background:"#0f6b3c",
color:"white",
border:"none",
padding:"10px 16px",
borderRadius:"10px",
cursor:"pointer"
},

filterPanel:{
  background:"var(--glass)",
  color:"var(--text)",
  border:"1px solid var(--glass-border)",
  padding:"22px",
  borderRadius:"22px",
  marginBottom:"25px",
  display:"grid",
  gridTemplateColumns:"repeat(4,1fr)",
  gap:"25px",
  boxShadow:"var(--glass-shadow)",
  backdropFilter:"blur(18px)",
  WebkitBackdropFilter:"blur(18px)"
},

filterGroup:{
display:"flex",
flexDirection:"column",
gap:"10px"
},

checkRow:{
display:"flex",
gap:"8px",
alignItems:"center"
},

page:{
maxWidth:"1100px",
margin:"auto",
padding:"40px"
},

topRow:{
  display:"flex",
  justifyContent:"space-between",
  alignItems:"center",
  marginBottom:"20px"
},

heading:{
  fontSize:"48px",
  margin:0
},

searchBox:{
display:"flex",
alignItems:"center",
gap:"12px"
},

search:{
padding:"12px 18px",
width:"320px",
borderRadius:"12px",
border:"1px solid #c9cfc9",
fontSize:"15px",
outline:"none",
transition:"all .2s ease"
},

refresh:{
background:"#abbab3",
color:"white",
border:"none",
padding:"3px 10px",
borderRadius:"8px",
fontSize: "30px"
},

tabs:{
  display:"flex",
  gap:"20px",
  borderBottom:"2px solid #ddd",
  paddingBottom:"12px",
  flex:1
},

activeTab:{
fontWeight:"700",
borderBottom:"3px solid #0f6b3c"
},

tab:{
opacity:.7
},

card:{
  background:"var(--glass)",
  color:"var(--text)",
  border:"1px solid var(--glass-border)",
  borderRadius:"22px",
  padding:"26px",
  boxShadow:"var(--glass-shadow)",
  backdropFilter:"blur(18px)",
  WebkitBackdropFilter:"blur(18px)",
  overflow:"hidden"
},



cardGrid:{
  display:"grid",
  gridTemplateColumns:"repeat(auto-fit, minmax(460px, 1fr))",
  gap:"28px",
  alignItems:"stretch"
},

actions:{
display:"flex",
gap:"14px",
marginTop:"30px"
},

btn:{
  background:"var(--button-soft)",
  border:"1px solid var(--title)",
  color:"var(--title)",
  padding:"12px 22px",
  borderRadius:"8px",
  fontWeight:"700",
},

deleteBtn:{
background:"#b73333",
color:"white",
border:"none",
padding:"12px 22px",
borderRadius:"8px"
},

layout:{
  width:"calc(100vw - 110px)",
  maxWidth:"2800px",
  margin:"0 auto",
  padding:"50px 40px",
  display:"grid",
  gridTemplateColumns:"minmax(0, 1fr) 230px",
  gap:"28px",
  alignItems:"start"
},

sidebar:{
  background:"var(--glass)",
  color:"var(--text)",
  border:"1px solid var(--glass-border)",
  padding:"18px",
  borderRadius:"18px",
  height:"fit-content",
  boxShadow:"var(--shadow)",
  position:"sticky",
  top:"120px",
  alignSelf:"start",
  marginTop:"211px",
  zIndex:5,
  backdropFilter:"blur(18px)",
},

main:{
  minWidth:0,
  width:"100%"
},

categoryItem:{
padding:"10px",
cursor:"pointer",
borderBottom:"1px solid #eee"
},

selectionBar:{
  display:"flex",
  alignItems:"center",
  gap:"12px",
  marginTop:"25px",
  marginBottom:"20px",
  flexWrap:"wrap"
},

selectBox:{
  width:"42px",
  height:"36px",
  border:"1px solid var(--glass-border)",
  background:"var(--glass)",
  color:"var(--text)",
  borderRadius:"8px",
  cursor:"pointer",
  fontWeight:"700"
},

selectDropdown:{
  position:"absolute",
  top:"42px",
  left:"0",
  background:"var(--glass)",
  color:"var(--text)",
  border:"1px solid var(--glass-border)",
  borderRadius:"10px",
  boxShadow:"var(--shadow)",
  zIndex:10,
  overflow:"hidden"
},

dropdownItem:{
  padding:"10px 35px 10px 15px",
  cursor:"pointer",
  borderBottom:"1px solid var(--glass-border)"
},

iconAction:{
  background:"var(--button-soft)",
  border:"1px solid var(--title)",
  color:"var(--title)",
  padding:"9px 14px",
  borderRadius:"9px",
  cursor:"pointer",
  fontWeight:"700",
  display:"flex",
  alignItems:"center",
  gap:"8px",
},

selectedText:{
  fontSize:"14px",
  color:"#184b34",
  fontWeight:"700"
},

categorizeHint:{
  background:"#e5f4ea",
  color:"#184b34",
  padding:"12px 16px",
  borderRadius:"10px",
  marginBottom:"20px",
  fontWeight:"700"
},

cardCheckbox:{
  width:"18px",
  height:"18px",
  cursor:"pointer"
},

cardInfo: {
  fontSize: "18px",
  lineHeight: "1.8",
  margin: "4px 0",
},

categoryBlock: {
  marginBottom: "8px",
},

categoryProjects: {
  marginLeft: "22px",
  marginTop: "8px",
},

categoryProjectItem:{
  fontSize:"13px",
  padding:"7px 9px",
  background:"var(--button-soft)",
  color:"var(--title)",
  borderRadius:"8px",
  marginBottom:"6px",
  cursor:"pointer",
  fontWeight:"700",
},

cardTopIcons:{
  display:"flex",
  alignItems:"center",
  gap:"12px",
  height:"28px",
  marginBottom:"15px",
},

smallIcon: {
  background: "transparent",
  border: "none",
  fontSize: "20px",
  cursor: "pointer",
},

clearFilterBtn:{
  background:"#b73333",
  color:"white",
  border:"none",
  padding:"10px 16px",
  borderRadius:"10px",
  cursor:"pointer",
  height:"fit-content",
  alignSelf:"end"
},

cardContentGrid:{
  display:"grid",
  gridTemplateColumns:"1fr 1fr",
  gap:"28px"
},

tableWrap:{
  background:"white",
  borderRadius:"18px",
  padding:"18px",
  boxShadow:"0 6px 18px rgba(0,0,0,.06)",
  overflowX:"auto"
},

historyTable: {
  width: "1800px",
  minWidth: "1600px",
  borderCollapse: "collapse",
  tableLayout: "fixed",
  fontSize: "15px",
},

tableDropdownBtn:{
  background:"white",
  border:"1px solid #184b34",
  color:"#184b34",
  padding:"9px 12px",
  borderRadius:"8px",
  cursor:"pointer",
  fontWeight:"700"
},

tableDropdown:{
  position:"absolute",
  top:"45px",
  left:"0",
  background:"white",
  border:"1px solid #ddd",
  borderRadius:"10px",
  boxShadow:"0 5px 15px rgba(0,0,0,.12)",
  zIndex:20,
  minWidth:"150px",
  padding:"10px",
  display:"flex",
  flexDirection:"column",
  gap:"10px",
  cursor:"pointer"
},

tableQuickActions:{
  display:"flex",
  alignItems:"center",
  gap:"8px",
  whiteSpace:"nowrap"
},

historyTableThTd:{
  fontSize: "15px",
  padding:"10px 10px 1px",
  textAlign:"left",
  verticalAlign:"top"
},

tableHeader: {
  fontSize: "30px",
  fontWeight: "700",
  padding: "10px 20px 30px",
  textAlign: "left",
},

tableSecondCulomn: {
  fontSize: "18px",
  fontWeight: "900",
  padding: "100px 10px 0px",
  textAlign: "left",
},

tableCell: {
  fontSize: "17px",
  padding: "12px 10px",
  lineHeight: "1.5",
},

categoryTitle:{
fontSize: "25px",
display: "flex",
  alignItems: "center",
  gap: "8px"
},

categoryList:{
fontSize: "18px",
alignItems: "center",
gap: "8px",

}

};