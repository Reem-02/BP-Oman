export const addNotification = (notification) => {
  const existing =
    JSON.parse(localStorage.getItem("notifications")) || [];

  const newNotification = {
    id: Date.now(),
    read: false,
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString(),
    severity: "info",
    ...notification,
  };

  localStorage.setItem(
    "notifications",
    JSON.stringify([newNotification, ...existing])
  );

  window.dispatchEvent(new Event("notificationsUpdated"));
};

export const getNotifications = () => {
  return JSON.parse(localStorage.getItem("notifications")) || [];
};

export const saveNotifications = (notifications) => {
  localStorage.setItem("notifications", JSON.stringify(notifications));
  window.dispatchEvent(new Event("notificationsUpdated"));
};

export const deleteNotification = (id) => {
  const notifications = getNotifications();
  const updated = notifications.filter((note) => note.id !== id);
  saveNotifications(updated);
};

export const clearNotifications = () => {
  localStorage.removeItem("notifications");
  window.dispatchEvent(new Event("notificationsUpdated"));
};

export const markAllNotificationsRead = () => {
  const notifications = getNotifications();

  const updated = notifications.map((note) => ({
    ...note,
    read: true,
  }));

  saveNotifications(updated);
};