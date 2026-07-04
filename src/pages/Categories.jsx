import { useEffect, useState } from "react";
import { getCurrentUser } from "../utils/auth";
import { useNavigate } from "react-router-dom";
import Tooltip from "../components/Tooltip";
import {
   Flag,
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

  if (!name) return "-";

  const text = String(name);
  const isLong = text.length > max;
  const shortText = isLong ? text.slice(0, max) + "{...}" : text;

  return (
    <span style={{ position: "relative" }}>
      <span>{shortText}</span>

      {isLong && (
        <button
          onClick={() => setShowFull(!showFull)}
          style={{
            border: "none",
            background: "transparent",
            color: "#0B5D3B",
            fontWeight: "800",
            cursor: "pointer",
            marginLeft: "4px",
          }}
        >
          
        </button>
      )}

      {showFull && (
        <div style={{
          position: "absolute",
          top: "26px",
          left: "0",
          background: "var(--glass)",
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "10px",
          boxShadow: "0 6px 18px rgba(0,0,0,.12)",
          zIndex: 999,
          width: "280px",
          wordBreak: "break-word",
          color: "var(--text)",
          fontSize: "14px",
        }}>
          {text}
        </div>
      )}
    </span>
  );
}

export default function Categories() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const isAdmin = user?.role === "admin";

  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [viewMode, setViewMode] = useState("cards");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);

  const [newCategory, setNewCategory] = useState({
    title: "",
    description: "",
    priority: "Normal",
  });

  const [projectSearch, setProjectSearch] = useState("");
  const [projectsToAdd, setProjectsToAdd] = useState([]);

  useEffect(() => {
    const savedCategories =
      JSON.parse(localStorage.getItem("categories")) || [];

    const savedProjects =
      JSON.parse(localStorage.getItem("historyProjects")) || [];

    setCategories(savedCategories);
    setProjects(savedProjects);
  }, []);

  const saveCategories = (updated) => {
    setCategories(updated);
    localStorage.setItem("categories", JSON.stringify(updated));
  };

  const getCategoryProjects = (category) => {
    return (category.projectIds || [])
      .map((id) => projects.find((p) => String(p.id) === String(id)))
      .filter((p) => p && !p.deleted);
  };

  const getCategoryByProject = (projectId) => {
    const found = categories.find((cat) =>
      (cat.projectIds || []).map(String).includes(String(projectId))
    );

    return found?.title || "No Category";
  };

  const highlightText = (text) => {
    if (!search || !text) return text;

    const regex = new RegExp(`(${search})`, "gi");

    return String(text)
      .split(regex)
      .map((part, index) =>
        part.toLowerCase() === search.toLowerCase() ? (
          <mark key={index} style={styles.mark}>
            {part}
          </mark>
        ) : (
          part
        )
      );
  };

  const createCategory = () => {
    if (!newCategory.title.trim()) {
      alert("Please enter category title.");
      return;
    }

    const category = {
      id: Date.now(),
      title: newCategory.title.trim(),
      description: newCategory.description.trim() || "No description added.",
      priority: newCategory.priority,
      projectIds: [],
      createdBy: user?.name || "Unknown",
      createdAt: new Date().toLocaleString(),
      flagged: false,
    };

    const updated = [...categories, category];

    saveCategories(updated);

    setNewCategory({
      title: "",
      description: "",
      priority: "Normal",
    });

    setShowCreateModal(false);
  };

  const deleteCategory = (categoryId) => {
    if (!isAdmin) return;

    if (!window.confirm("Delete this category? Projects will not be deleted.")) {
      return;
    }

    const updated = categories.filter((cat) => cat.id !== categoryId);
    saveCategories(updated);
  };

  const toggleFlagCategory = (categoryId) => {
    const updated = categories.map((cat) =>
      cat.id === categoryId ? { ...cat, flagged: !cat.flagged } : cat
    );

    saveCategories(updated);
  };

  const openAddProject = (category) => {
    setActiveCategory(category);
    setProjectsToAdd([]);
    setProjectSearch("");
    setShowAddProjectModal(true);
  };

  const toggleProjectToAdd = (projectId) => {
    if (projectsToAdd.includes(projectId)) {
      setProjectsToAdd(projectsToAdd.filter((id) => id !== projectId));
    } else {
      setProjectsToAdd([...projectsToAdd, projectId]);
    }
  };

  const addProjectsToCategory = () => {
    if (!activeCategory) return;

    const updated = categories.map((cat) => {
      if (cat.id === activeCategory.id) {
        const oldIds = (cat.projectIds || []).map(String);
        const newIds = projectsToAdd.map(String);

        return {
          ...cat,
          projectIds: Array.from(new Set([...oldIds, ...newIds])),
          updatedAt: new Date().toLocaleString(),
        };
      }

      return cat;
    });

    saveCategories(updated);
    setShowAddProjectModal(false);
  };

  const removeProjectFromCategory = (categoryId, projectId) => {
    const updated = categories.map((cat) =>
      cat.id === categoryId
        ? {
            ...cat,
            projectIds: (cat.projectIds || []).filter(
              (id) => String(id) !== String(projectId)
            ),
          }
        : cat
    );

    saveCategories(updated);
  };

  const toggleSelectCategory = (categoryId) => {
    if (selectedCategories.includes(categoryId)) {
      setSelectedCategories(selectedCategories.filter((id) => id !== categoryId));
    } else {
      setSelectedCategories([...selectedCategories, categoryId]);
    }
  };

  const selectAllCategories = () => {
    setSelectedCategories(filteredCategories.map((cat) => cat.id));
  };

  const deselectCategories = () => {
    setSelectedCategories([]);
  };

  const deleteSelectedCategories = () => {
    if (!isAdmin) return;

    if (!window.confirm("Delete selected categories?")) return;

    const updated = categories.filter(
      (cat) => !selectedCategories.includes(cat.id)
    );

    saveCategories(updated);
    setSelectedCategories([]);
  };

  const toggleSelectProject = (categoryId, projectId) => {
    const key = `${categoryId}-${projectId}`;

    if (selectedProjects.includes(key)) {
      setSelectedProjects(selectedProjects.filter((item) => item !== key));
    } else {
      setSelectedProjects([...selectedProjects, key]);
    }
  };

  const removeSelectedProjects = () => {
    if (!window.confirm("Remove selected projects from categories?")) return;

    const updated = categories.map((cat) => ({
      ...cat,
      projectIds: (cat.projectIds || []).filter(
        (projectId) => !selectedProjects.includes(`${cat.id}-${projectId}`)
      ),
    }));

    saveCategories(updated);
    setSelectedProjects([]);
  };

  const openProject = (project) => {
    localStorage.setItem("notificationProjectId", project.id);
    localStorage.setItem("notificationAction", "highlight");

    navigate("/history", {
      state: { refresh: Date.now() },
    });
  };

  const totalProjectsCategorized = categories.reduce(
    (sum, cat) => sum + getCategoryProjects(cat).length,
    0
  );

  const emptyCategories = categories.filter(
    (cat) => getCategoryProjects(cat).length === 0
  ).length;

  const flaggedCategories = categories.filter((cat) => cat.flagged).length;

  const filteredCategories = categories
    .filter((cat) => {
      const categoryProjects = getCategoryProjects(cat);

      const matchesSearch =
        cat.title?.toLowerCase().includes(search.toLowerCase()) ||
        cat.description?.toLowerCase().includes(search.toLowerCase()) ||
        categoryProjects.some((p) =>
          p.projectTitle?.toLowerCase().includes(search.toLowerCase())
        );

      const isEmpty = categoryProjects.length === 0;

      if (activeTab === "empty") return isEmpty && matchesSearch;
      if (activeTab === "flagged") return cat.flagged && matchesSearch;
      if (activeTab === "active") return !isEmpty && matchesSearch;

      return matchesSearch;
    })
    .sort((a, b) => {
      const aProjects = getCategoryProjects(a).length;
      const bProjects = getCategoryProjects(b).length;

      if (sortBy === "quantity") return bProjects - aProjects;
      if (sortBy === "flagged") return Number(b.flagged) - Number(a.flagged);
      if (sortBy === "empty") return Number(aProjects === 0) - Number(bProjects === 0);

      return (a.title || "").localeCompare(b.title || "");
    });

  const availableProjects = projects.filter((project) => {
    if (project.deleted) return false;

    const alreadyInside = (activeCategory?.projectIds || [])
      .map(String)
      .includes(String(project.id));

    const matchesSearch = project.projectTitle
      ?.toLowerCase()
      .includes(projectSearch.toLowerCase());

    return !alreadyInside && matchesSearch;
  });

  return (
    <div style={styles.page}>
      <div style={styles.topRow}>
        <div style={styles.titleRow}>
          <h1 style={styles.title}>Categories</h1>

          {isAdmin && (
            <button
              style={styles.addBtn}
              onClick={() => setShowCreateModal(true)}
            >
              + New Category
            </button>
          )}
        </div>

        <input
          style={styles.search}
          placeholder="Search categories, descriptions, projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <b>Total Categories</b>
          <span>{categories.length}</span>
        </div>

        <div style={styles.statCard}>
          <b>Projects Categorized</b>
          <span>{totalProjectsCategorized}</span>
        </div>

        <div style={styles.statCard}>
          <b>Empty Categories</b>
          <span>{emptyCategories}</span>
        </div>

        <div style={styles.statCard}>
          <b>Flagged</b>
          <span>{flaggedCategories}</span>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          style={activeTab === "all" ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab("all")}
        >
          All ({categories.length})
        </button>

        <button
          style={activeTab === "active" ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab("active")}
        >
          Active ({categories.length - emptyCategories})
        </button>

        <button
          style={activeTab === "empty" ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab("empty")}
        >
          Empty ({emptyCategories})
        </button>

        <button
          style={activeTab === "flagged" ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab("flagged")}
        >
          Flagged ({flaggedCategories})
        </button>
      </div>

      <div style={styles.toolbar}>
        <button
          style={styles.toolBtn}
          onClick={() => setViewMode(viewMode === "cards" ? "table" : "cards")}
        >
          {viewMode === "cards" ? "☰ Table View" : "▦ Cards View"}
        </button>

        <div style={{ position: "relative" }}>
            <button
              style={styles.iconAction}
              onClick={() => setShowSortMenu(!showSortMenu)}
            >
               <ArrowUpDown size={15} /> {
                sortBy === "name" ? "Name" :
                sortBy === "quantity" ? "Quantity" :
                sortBy === "empty" ? "Empty" :
                sortBy === "flagged" ? "Flagged" :
                "Sort"}
            </button>
        
            {showSortMenu && (
              <div style={styles.selectDropdown}>
                <div style={styles.dropdownItem} onClick={() => setSortBy("name")}>
                  Name
                </div>
        
                <div style={styles.dropdownItem} onClick={() => setSortBy("quantity")}>
                  Quantity
                </div>
        
                <div style={styles.dropdownItem} onClick={() => setSortBy("empty")}>
                  Empty
                </div>
        
                <div style={styles.dropdownItem} onClick={() => setSortBy("flagged")}>
                  Flagged
                </div>
              </div>
            )}
          </div>

      

        <button style={styles.toolBtn} onClick={selectAllCategories}>
          Select All
        </button>

        <button style={styles.toolBtn} onClick={deselectCategories}>
          Deselect
        </button>

        {selectedCategories.length > 0 && isAdmin && (
          <button style={styles.dangerBtn} onClick={deleteSelectedCategories}>
            Delete Selected
          </button>
        )}

        {selectedProjects.length > 0 && (
          <button style={styles.dangerBtn} onClick={removeSelectedProjects}>
            Remove Selected Projects
          </button>
        )}
      </div>

      {viewMode === "cards" ? (
        <div style={styles.grid}>
          {filteredCategories.map((category) => {
            const categoryProjects = getCategoryProjects(category);

            return (
              <div key={category.id} style={styles.card} className="glass-card">
                <div style={styles.cardTop}>
                  <Tooltip text="Select" position="top">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.id)}
                    onChange={() => toggleSelectCategory(category.id)}
                  />
                  </Tooltip>
                  <Tooltip text="Flag category" position="top">
                  <button
                    style={styles.iconBtn}
                    onClick={() => toggleFlagCategory(category.id)}
                  >
                    <Flag
                      size={20}
                      strokeWidth={2}
                      color={category.flagged ? "#F4B400" : "#666"}
                      fill={category.flagged ? "#F4B400" : "none"}
                    />
                  </button>
                  </Tooltip>
                  <Tooltip text="Add a project to this category" position="top">
                  <button
                    style={styles.plusBtn}
                    onClick={() => openAddProject(category)}
                  >
                    +
                  </button>
                  </Tooltip>

                  {isAdmin && (
                    <button
                      style={styles.deleteSmall}
                      onClick={() => deleteCategory(category.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>

                <div style={styles.folderIcon}>📁</div>

                <h2 style={styles.cardTitle}>
                  {highlightText(category.title)}
                </h2>

                <p style={styles.description}>
                  {highlightText(category.description || "No description added.")}
                </p>

                <div style={styles.metaRow}>
                  <span>{categoryProjects.length} projects</span>
                  <span>{category.priority || "Normal"}</span>
                </div>

                <div style={styles.projectList}>
                  {categoryProjects.length === 0 ? (
                    <p style={styles.muted}>No projects in this category.</p>
                  ) : (
                    categoryProjects.map((project) => (
                      <div key={project.id} style={styles.projectItem}>
                        <input
                          type="checkbox"
                          checked={selectedProjects.includes(
                            `${category.id}-${project.id}`
                          )}
                          onChange={() =>
                            toggleSelectProject(category.id, project.id)
                          }
                        />

                        <span onClick={() => openProject(project)}>
                          <ShortFileName name={project.projectTitle} max={24} />
                        </span>
                          
                        <button
                          style={styles.removeProjectBtn}
                          onClick={() =>
                            removeProjectFromCategory(category.id, project.id)
                          }
                        >
                          ×
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHead}>
                <th>Actions</th>
                <th>Category</th>
                <th>Description</th>
                <th>Projects</th>
                <th>Quantity</th>
                <th>Flagged</th>
                <th>Priority</th>
                <th>Add Project</th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.map((category) => {
                const categoryProjects = getCategoryProjects(category);

                return (
                  <tr key={category.id}>
                    <td>
                      <div style={styles.tableQuickActions}>
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(category.id)}
                          onChange={() => toggleSelectCategory(category.id)}
                        />

                        <button
                          style={styles.iconBtn}
                          onClick={() => toggleFlagCategory(category.id)}
                        >
                          <Flag
                            size={20}
                            strokeWidth={2}
                            color={category.flagged ? "#F4B400" : "#666"}
                            fill={category.flagged ? "#F4B400" : "none"}
                          />
                        </button>
                      </div>
                    </td>

                    <td style={styles.boldGreen}>
                      {highlightText(category.title)}
                    </td>

                    <td>{highlightText(category.description)}</td>

                    <td>
                      <div style={styles.pillWrap}>
                        {categoryProjects.length === 0 ? (
                          <span style={styles.muted}>No projects</span>
                        ) : (
                          categoryProjects.map((project) => (
                            <button
                              key={project.id}
                              style={styles.projectPill}
                              onClick={() => openProject(project)}
                            >
                              <ShortFileName name={project.projectTitle} max={18} />
                            </button>
                          ))
                        )}
                      </div>
                    </td>

                    <td>{categoryProjects.length}</td>
                    <td>{category.flagged ? "Yes" : "No"}</td>
                    <td>{category.priority || "Normal"}</td>
                    <td> <button
                        style={styles.plusBtn}
                        onClick={() => openAddProject(category)}
                      >
                        +
                      </button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showCreateModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <button
              style={styles.closeBtn}
              onClick={() => setShowCreateModal(false)}
            >
              ×
            </button>

            <h2>Create Category</h2>

            <label>Title</label>
            <input
              style={styles.modalInput}
              value={newCategory.title}
              onChange={(e) =>
                setNewCategory({ ...newCategory, title: e.target.value })
              }
            />

            <label>Description</label>
            <textarea
              style={styles.modalTextarea}
              value={newCategory.description}
              onChange={(e) =>
                setNewCategory({
                  ...newCategory,
                  description: e.target.value,
                })
              }
            />

            <label>Priority</label>
            <select
              style={styles.modalInput}
              value={newCategory.priority}
              onChange={(e) =>
                setNewCategory({ ...newCategory, priority: e.target.value })
              }
            >
              <option>Low</option>
              <option>Normal</option>
              <option>High</option>
            </select>

            <button style={styles.saveBtn} onClick={createCategory}>
              Create Category
            </button>
          </div>
        </div>
      )}

      {showAddProjectModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <button
              style={styles.closeBtn}
              onClick={() => setShowAddProjectModal(false)}
            >
              ×
            </button>

            <h2>Add Projects</h2>
            <p style={styles.muted}>
              Category: {activeCategory?.title}
            </p>

            <input
              style={styles.modalInput}
              placeholder="Search projects..."
              value={projectSearch}
              onChange={(e) => setProjectSearch(e.target.value)}
            />

            <div style={styles.projectPicker}>
              {availableProjects.length === 0 ? (
                <p>No available projects.</p>
              ) : (
                availableProjects.map((project) => (
                  <label key={project.id} style={styles.projectChoice}>
                    <input
                      type="checkbox"
                      checked={projectsToAdd.includes(project.id)}
                      onChange={() => toggleProjectToAdd(project.id)}
                    />
                    {project.projectTitle}
                  </label>
                ))
              )}
            </div>

            <button style={styles.saveBtn} onClick={addProjectsToCategory}>
              Add Selected
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "2000px",
    margin: "auto",
    padding: "45px",
  },

  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "22px",
  },

  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },

  title: {
    fontSize: "52px",
    margin: 0,
  },

  addBtn: {
    background: "#0B5D3B",
    color: "white",
    border: "none",
    padding: "12px 18px",
    borderRadius: "10px",
    fontWeight: "700",
    cursor: "pointer",
  },

  search: {
    width: "380px",
    padding: "14px 18px",
    borderRadius: "12px",
    border: "1px solid #c9cfc9",
    outline: "none",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },

  statCard: {
    background: "var(--glass)",
    borderRadius: "16px",
    padding: "20px",
    boxShadow: "0 6px 18px rgba(0,0,0,.06)",
    display: "flex",
    justifyContent: "space-between",
    fontSize: "18px",
  },

  tabs: {
    display: "flex",
    gap: "22px",
    borderBottom: "2px solid #808780",
    paddingBottom: "12px",
    marginBottom: "25px",
  },

  tab: {
    background: "transparent",
    color:"#808780",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
    opacity: 0.65,
  },

  activeTab: {
    background: "transparent",
    border: "none",
    borderBottom: "3px solid #0B5D3B",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "800",
    color:"#808780"
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },

  toolBtn: {
    background: "var(--glass)",
    color: "#0B5D3B",
    border: "1px solid #0B5D3B",
    padding: "10px 16px",
    borderRadius: "9px",
    fontWeight: "700",
    cursor: "pointer",
  },

  select: {
    background: "var(--glass)",
    color: "#0B5D3B",
    border: "1px solid #0B5D3B",
    padding: "10px 16px",
    borderRadius: "9px",
    fontWeight: "700",
  },

  dangerBtn: {
    background: "#b73333",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "9px",
    fontWeight: "700",
    cursor: "pointer",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
    gap: "28px",
  },

  card: {
    background: "var(--glass)",
    borderRadius: "20px",
    padding: "25px",
    boxShadow: "0 6px 18px rgba(0,0,0,.06)",
  },

  cardTop: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px",
  },

  folderIcon: {
    fontSize: "58px",
    textAlign: "center",
  },

  cardTitle: {
    color: "var(--title)",
    textAlign: "center",
    marginBottom: "10px",
  },

  description: {
    lineHeight: "1.6",
    opacity: 0.8,
    minHeight: "48px",
    textAlign: "center",
  },

  metaRow: {
    display: "flex",
    justifyContent: "space-between",
    background: "#8a963c59",
    color: "var(--title)",
    padding: "10px",
    borderRadius: "10px",
    fontWeight: "700",
    marginTop: "15px",
  },

  projectList: {
    marginTop: "18px",
  },

  projectItem: {
    background: "#43aa3e2e",
    color: "var(--title)",
    padding: "9px 12px",
    borderRadius: "9px",
    marginBottom: "8px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  removeProjectBtn: {
    marginLeft: "auto",
    border: "none",
    background: "#b73333",
    color: "white",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize:"20px",
    padding:"2px"
  },

  iconBtn: {
  background: "transparent",
  border: "none",
  cursor: "pointer",
  padding: "3px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
},

  plusBtn: {
    background: "#0B5D3B",
    color: "white",
    border: "none",
    borderRadius: "8px",
    width: "30px",
    height: "30px",
    cursor: "pointer",
    fontWeight: "800",
  },

  deleteSmall: {
    marginLeft: "auto",
    background: "#b73333",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "7px 12px",
    cursor: "pointer",
  },

  tableWrap: {
    background: "var(--glass)",
    borderRadius: "18px",
    padding: "22px",
    boxShadow: "0 6px 18px rgba(0,0,0,.06)",
    overflowX: "auto",
  },

  table: {
    width: "1800px",
  minWidth: "1600px",
  borderCollapse: "collapse",
  tableLayout: "fixed",
  fontSize: "15px",
  },

  boldGreen: {
    color: "var(--title)",
    fontWeight: "800",
  },

  pillWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },

  projectPill: {
    background: "#eef6ef",
    color: "var(--title)",
    border: "none",
    borderRadius: "9px",
    padding: "7px 10px",
    cursor: "pointer",
    fontWeight: "700",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.35)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },

  modal: {
    background: "var(--glass)",
    width: "520px",
    borderRadius: "20px",
    padding: "28px",
    position: "relative",
    boxShadow: "0 10px 30px rgba(0,0,0,.2)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  closeBtn: {
    position: "absolute",
    top: "15px",
    right: "18px",
    background: "transparent",
    border: "none",
    fontSize: "28px",
    cursor: "pointer",
  },

  modalInput: {
    padding: "13px",
    borderRadius: "9px",
    border: "1px solid #ccc",
  },

  modalTextarea: {
    padding: "13px",
    borderRadius: "9px",
    border: "1px solid #ccc",
    minHeight: "100px",
  },

  saveBtn: {
    background: "#0B5D3B",
    color: "white",
    border: "none",
    padding: "13px 18px",
    borderRadius: "10px",
    fontWeight: "700",
    cursor: "pointer",
    marginTop: "10px",
  },

  projectPicker: {
    maxHeight: "260px",
    overflowY: "auto",
    border: "1px solid #eee",
    borderRadius: "12px",
    padding: "10px",
  },

  projectChoice: {
    display: "flex",
    gap: "10px",
    padding: "10px",
    borderBottom: "1px solid #eee",
  },

  mark: {
    background: "#f5c542",
    padding: "0 3px",
    borderRadius: "4px",
  },

  muted: {
    opacity: 0.6,
  },

  tableHead: {
    fontSize: "20px",
    fontWeight: "900",
    padding: "100px 100px 100px",
    textAlign: "left",
  },

  iconAction:{
  background:"white",
  border:"1px solid #184b34",
  color:"#184b34",
  padding:"9px 14px",
  borderRadius:"9px",
  cursor:"pointer",
  fontWeight:"600",
  display: "flex",
  alignItems: "center",
  gap: "8px",
},

selectDropdown:{
  position:"absolute",
  top:"42px",
  left:"0",
  background:"white",
  border:"1px solid #ddd",
  borderRadius:"10px",
  boxShadow:"0 5px 15px rgba(0,0,0,.1)",
  zIndex:10,
  overflow:"hidden"
},

dropdownItem:{
  padding:"10px 35px 10px 15px",
  cursor:"pointer",
  borderBottom:"1px solid #eee"
},
tableQuickActions: {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  whiteSpace: "nowrap",
},

};