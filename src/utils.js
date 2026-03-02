function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getProductKey(name) {
  return name.trim().toLowerCase();
}

function normalizeForSearch(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export { createId, getProductKey, normalizeForSearch };
