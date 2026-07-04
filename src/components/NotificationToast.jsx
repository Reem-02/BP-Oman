import { getCurrentUser } from "../utils/auth";

export default function NotificationToast({
  notification,
  onClose,
  onOpenAction,
}) {
  const user = getCurrentUser();

  if (!notification) return null;

  const iconMap = {
    success: "✓",
    warning: "!",
    critical: "!",
    info: "i",
  };

  const colorMap = {
    success: "#0b6b43",
    warning: "#f5b400",
    critical: "#c9343a",
    info: "#2f6fbd",
  };

  return (
    <div
      className="glass-card"
      onClick={() => {
        if (!notification?.projectId) return;
        onOpenAction(notification);
        onClose();
      }}
      style={{
        position: "fixed",
        top: "24px",
        right: "24px",
        width: "360px",
        padding: "18px",
        borderRadius: "22px",
        zIndex: 9999,
        cursor: user?.role === "admin" ? "pointer" : "default",
        borderLeft: `6px solid ${colorMap[notification.severity] || colorMap.info}`,
        animation: "pageFadeUp 0.35s ease both",
      }}
    >
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }}
        style={{
          position: "absolute",
          top: "12px",
          right: "12px",
          width: "30px",
          height: "30px",
          borderRadius: "50%",
          background: "var(--glass-strong)",
          border: "1px solid var(--glass-border)",
          color: "var(--text)",
          cursor: "pointer",
          fontWeight: "900",
        }}
      >
        ✕
      </button>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "10px",
        }}
      >
        <div
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            background: colorMap[notification.severity] || colorMap.info,
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "900",
          }}
        >
          {iconMap[notification.severity] || "i"}
        </div>

        <h4 style={{ margin: 0, color: "var(--title)" }}>
          {notification.title}
        </h4>
      </div>

      <p
        style={{
          color: "var(--text-soft)",
          lineHeight: "1.6",
          marginBottom: "8px",
        }}
      >
        {notification.text}
      </p>

      <small style={{ color: "var(--text-soft)" }}>
        {notification.time}
      </small>
    </div>
  );
}