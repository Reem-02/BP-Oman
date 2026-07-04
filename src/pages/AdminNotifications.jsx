import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminNotifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [selected, setSelected] = useState([]);
  const [showSelectMenu, setShowSelectMenu] = useState(false);

  const [filterDate, setFilterDate] = useState("");
  const [filterEngineer, setFilterEngineer] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("");
  const [sortBy, setSortBy] = useState("");

  useEffect(() => {
    const saved =
      JSON.parse(localStorage.getItem("notifications")) || [];

    setNotifications(saved);
  }, []);

  const getSeverityStyle = (severity) => {
  const isDark = document.body.classList.contains("dark");

  switch (severity) {
    case "success":
      return {
        label: "Success",
        background: "#95bca07b",
        border: "#77b58a",
        color: isDark ? "#ffffff" : "#111",
      };

    case "warning":
      return {
        label: "Warning",
        background: "#ffd1483b",
        border: isDark ? "#facc15" : "#d8a900",
        color: isDark ? "#ffffff" : "#111",
      };

    case "critical":
      return {
        label: "Critical",
        background: "#ff656539",
        border: isDark ? "#ef4444" : "#c94a4a",
        color: isDark ? "#ffffff" : "#111",
      };

    default:
      return {
        label: "Info",
        background: isDark ? "#12324A" : "#eef4fb",
        border: isDark ? "#60a5fa" : "#6f9ccf",
        color: isDark ? "#ffffff" : "#111",
      };
  }
};

  const filteredNotifications = notifications
    .filter((note) => {
      const matchesDate =
        !filterDate || note.date === filterDate;

      const matchesEngineer =
        !filterEngineer ||
        note.text
          ?.toLowerCase()
          .includes(filterEngineer.toLowerCase());

      const matchesSeverity =
        !filterSeverity ||
        note.severity === filterSeverity;

      return (
        matchesDate &&
        matchesEngineer &&
        matchesSeverity
      );
    })
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.date) - new Date(a.date);
      }

      if (sortBy === "name") {
        return (a.text || "").localeCompare(b.text || "");
      }

      if (sortBy === "color") {
        return (a.severity || "").localeCompare(
          b.severity || ""
        );
      }

      return 0;
    });

  const allSelected =
    filteredNotifications.length > 0 &&
    selected.length === filteredNotifications.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelected([]);
    } else {
      setSelected(filteredNotifications.map((n) => n.id));
    }
  };

  const selectByType = (type) => {
    if (type === "all") {
      setSelected(filteredNotifications.map((n) => n.id));
    }

    if (type === "none") {
      setSelected([]);
    }

    if (type === "seen") {
      setSelected(
        filteredNotifications
          .filter((n) => n.read)
          .map((n) => n.id)
      );
    }

    if (type === "unseen") {
      setSelected(
        filteredNotifications
          .filter((n) => !n.read)
          .map((n) => n.id)
      );
    }

    setShowSelectMenu(false);
  };

  const toggleSelect = (id) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((item) => item !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const deleteSelected = () => {
    if (!window.confirm("Delete selected notifications?")) return;

    const updated = notifications.filter(
      (n) => !selected.includes(n.id)
    );

    setNotifications(updated);
    localStorage.setItem(
      "notifications",
      JSON.stringify(updated)
    );

    setSelected([]);

    window.dispatchEvent(
      new Event("notificationsUpdated")
    );
  };

  const showNotification = (note) => {
    localStorage.setItem("notificationProjectId", note.projectId);
    localStorage.setItem("notificationAction", note.action);

    navigate("/history", {
      state: { refresh: Date.now() },
    });
  };

  const engineers = [
    ...new Set(
      notifications
        .map((n) => n.engineer)
        .filter(Boolean)
    ),
  ];

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>All Notifications</h1>

      <div style={styles.filters}>
  <input
    type="date"
    value={filterDate}
    onChange={(e) => setFilterDate(e.target.value)}
    style={styles.input}
  />

  <CustomDropdown
    value={filterEngineer}
    label={filterEngineer || "All Engineers"}
    options={[
      { value: "", label: "All Engineers" },
      ...engineers.map((name) => ({ value: name, label: name })),
    ]}
    onChange={setFilterEngineer}
  />

  <CustomDropdown
    value={filterSeverity}
    label={
      filterSeverity
        ? filterSeverity.charAt(0).toUpperCase() + filterSeverity.slice(1)
        : "All Colors"
    }
    options={[
      { value: "", label: "All Colors" },
      { value: "success", label: "Success" },
      { value: "warning", label: "Warning" },
      { value: "critical", label: "Critical" },
      { value: "info", label: "Info" },
    ]}
    onChange={setFilterSeverity}
  />

  <CustomDropdown
    value={sortBy}
    label={sortBy ? sortBy : "Sort By"}
    options={[
      { value: "", label: "Sort By" },
      { value: "date", label: "Date" },
      { value: "name", label: "Name" },
      { value: "color", label: "Color" },
    ]}
    onChange={setSortBy}
  />
</div>

      <div style={styles.actions}>
        <button
          onClick={toggleSelectAll}
          style={styles.squareBtn}
        >
          {allSelected ? "✓" : ""}
        </button>

        <div style={{ position: "relative" }}>
          <button
            onClick={() =>
              setShowSelectMenu(!showSelectMenu)
            }
            style={styles.arrowBtn}
          >
            ▾
          </button>

          {showSelectMenu && (
            <div style={styles.selectMenu}>
              <div onClick={() => selectByType("all")}>
                All
              </div>
              <div onClick={() => selectByType("none")}>
                None
              </div>
              <div onClick={() => selectByType("seen")}>
                Seen
              </div>
              <div onClick={() => selectByType("unseen")}>
                Unseen
              </div>
            </div>
          )}
        </div>

        {selected.length > 0 && (
          <button
            onClick={deleteSelected}
            title="Delete selected"
            style={styles.trashBtn}
          >
            🗑️
          </button>
        )}
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th></th>
            <th>Type</th>
            <th>Title</th>
            <th>Message</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredNotifications.map((note) => {
            const severity = getSeverityStyle(note.severity);

            return (
              <tr
                key={note.id}
                style={{
                    background: severity.background,
                    borderLeft: `6px solid ${severity.border}`,
                    color: severity.color,
                  }}
              >
                <td>
                  <input
                    type="checkbox"
                    checked={selected.includes(note.id)}
                    onChange={() => toggleSelect(note.id)}
                  />
                </td>

                <td>{severity.label}</td>

                <td>{note.title}</td>

                <td>{note.text}</td>

                <td>{note.date}</td>

                <td>
                  <button
                    onClick={() => showNotification(note)}
                    style={styles.showBtn}
                  >
                    Show
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CustomDropdown({ label, options, onChange }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("click", close);

    return () => window.removeEventListener("click", close);
  }, []);

  return (
    <div
      style={styles.dropdownWrap}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        style={styles.dropdownBtn}
        onClick={() => setOpen(!open)}
      >
        {label} <span>⌄</span>
      </button>

      {open && (
        <div style={styles.dropdownMenu}>
          {options.map((option) => (
            <div
              key={option.value}
              style={styles.dropdownItem}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.label === label && "✓ "}
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const glassBase = {
  background: "var(--glass)",
  border: "1px solid var(--glass-border)",
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
  boxShadow: "var(--shadow)",
};

const styles = {
  page: {
    padding: "40px",
    color: "var(--text)",
  },

  title: {
    fontSize: "36px",
    marginBottom: "20px",
    color: "var(--title)",
  },

  filters: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },

  input: {
    ...glassBase,
    padding: "10px 14px",
    borderRadius: "12px",
    color: "var(--text)",
    outline: "none",
    cursor: "pointer",
    fontWeight: "700",
  },

  actions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "16px",
  },

  squareBtn: {
    ...glassBase,
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    color: "var(--text)",
    cursor: "pointer",
    fontWeight: "900",
  },

  arrowBtn: {
    ...glassBase,
    width: "32px",
    height: "32px",
    borderRadius: "10px",
    color: "var(--text)",
    cursor: "pointer",
    fontWeight: "900",
  },

  selectMenu: {
    ...glassBase,
    position: "absolute",
    top: "38px",
    left: "0",
    zIndex: 9999,
    width: "135px",
    padding: "10px",
    borderRadius: "14px",
    cursor: "pointer",
    lineHeight: "30px",
    color: "var(--text)",
    fontWeight: "700",
  },

  trashBtn: {
    ...glassBase,
    width: "36px",
    height: "36px",
    borderRadius: "12px",
    fontSize: "18px",
    cursor: "pointer",
  },

  table: {
    ...glassBase,
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: "0 10px",
    padding: "18px",
    borderRadius: "24px",
    overflow: "hidden",
  },

  showBtn: {
    ...glassBase,
    padding: "7px 16px",
    borderRadius: "10px",
    color: "var(--title)",
    cursor: "pointer",
    fontWeight: "800",
  },

  dropdownWrap: {
  position: "relative",
},

dropdownBtn: {
  ...glassBase,
  padding: "10px 16px",
  borderRadius: "12px",
  color: "var(--text)",
  cursor: "pointer",
  fontWeight: "800",
  minWidth: "145px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
},

dropdownMenu: {
  ...glassBase,
  position: "absolute",
  top: "46px",
  left: 0,
  width: "160px",
  padding: "8px",
  borderRadius: "16px",
  zIndex: 9999,
},

dropdownItem: {
  padding: "10px 12px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: "800",
  color: "var(--text)",
},
};