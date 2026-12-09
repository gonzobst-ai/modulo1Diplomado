export function getStorageValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`No se pudo leer ${key} desde localStorage.`, error);
    return fallback;
  }
}

export function setStorageValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`No se pudo guardar ${key} en localStorage.`, error);
    return false;
  }
}

export function removeStorageValue(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`No se pudo eliminar ${key} de localStorage.`, error);
    return false;
  }
}

export function createId(prefix = "item") {
  if (globalThis.crypto?.randomUUID) {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
