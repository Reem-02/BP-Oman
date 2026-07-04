export const saveFile = (fileData) => {
  const existing = JSON.parse(localStorage.getItem("files")) || [];
  existing.unshift(fileData); // newest first
  localStorage.setItem("files", JSON.stringify(existing));
};

export const getFiles = () => {
  return JSON.parse(localStorage.getItem("files")) || [];
};