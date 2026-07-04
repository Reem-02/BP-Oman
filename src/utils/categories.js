export const getCategories = () => {
  return JSON.parse(localStorage.getItem("categories")) || [];
};

export const saveCategories = (categories) => {
  localStorage.setItem("categories", JSON.stringify(categories));
};

export const addCategory = (title) => {
  const categories = getCategories();

  const newCategory = {
    id: Date.now(),
    title,
    projectIds: [],
  };

  saveCategories([newCategory, ...categories]);
  return newCategory;
};

export const assignProjectToCategory = (categoryId, projectId) => {
  const categories = getCategories();

  const updated = categories.map((cat) =>
    cat.id === categoryId && !cat.projectIds.includes(projectId)
      ? { ...cat, projectIds: [...cat.projectIds, projectId] }
      : cat
  );

  saveCategories(updated);
};