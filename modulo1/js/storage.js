import { getStorageValue, setStorageValue } from "./utils.js";

export const STORAGE_KEYS = {
  appData: "gastoestudiantil-data",
  backupVersion: "gastoestudiantil-backup-version"
};

const EMPTY_DATA = {
  schemaVersion: 1,
  demoData: false,
  movements: [],
  budgets: [],
  savingsGoals: [],
  preferences: {
    theme: "default"
  }
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function validateData(data) {
  if (!isPlainObject(data)) {
    return { valid: false, error: "El archivo debe contener un objeto JSON valido." };
  }

  const requiredCollections = ["movements", "budgets", "savingsGoals"];
  for (const collection of requiredCollections) {
    if (!Array.isArray(data[collection])) {
      return { valid: false, error: `Falta la coleccion "${collection}" o no es una lista.` };
    }
  }

  if (data.preferences !== undefined && !isPlainObject(data.preferences)) {
    return { valid: false, error: "La seccion preferences debe ser un objeto." };
  }

  if (typeof data.schemaVersion !== "number") {
    return { valid: false, error: "Falta una version de esquema valida." };
  }

  for (const movement of data.movements) {
    if (!isPlainObject(movement)
      || typeof movement.id !== "string"
      || !["income", "expense"].includes(movement.type)
      || typeof movement.description !== "string"
      || typeof movement.category !== "string"
      || !/^\d{4}-\d{2}-\d{2}$/.test(movement.date)
      || !Number.isFinite(Number(movement.amount))
      || Number(movement.amount) <= 0) {
      return { valid: false, error: "El respaldo contiene un movimiento invalido." };
    }
  }

  for (const budget of data.budgets) {
    if (!isPlainObject(budget)
      || typeof budget.id !== "string"
      || typeof budget.category !== "string"
      || !/^\d{4}-\d{2}$/.test(budget.period)
      || !Number.isFinite(Number(budget.limit))
      || Number(budget.limit) <= 0) {
      return { valid: false, error: "El respaldo contiene un presupuesto invalido." };
    }
  }

  for (const goal of data.savingsGoals) {
    if (!isPlainObject(goal)
      || typeof goal.id !== "string"
      || typeof goal.name !== "string"
      || !Number.isFinite(Number(goal.target))
      || Number(goal.target) <= 0
      || !/^\d{4}-\d{2}-\d{2}$/.test(goal.deadline)
      || !Number.isFinite(Number(goal.saved))
      || Number(goal.saved) < 0) {
      return { valid: false, error: "El respaldo contiene una meta de ahorro invalida." };
    }
  }

  return { valid: true, error: "" };
}

function normalizeData(data) {
  return {
    ...EMPTY_DATA,
    ...data,
    movements: Array.isArray(data.movements) ? data.movements : [],
    budgets: Array.isArray(data.budgets) ? data.budgets : [],
    savingsGoals: Array.isArray(data.savingsGoals) ? data.savingsGoals : [],
    preferences: isPlainObject(data.preferences)
      ? { ...EMPTY_DATA.preferences, ...data.preferences }
      : { ...EMPTY_DATA.preferences }
  };
}

export function getAppData() {
  const stored = getStorageValue(STORAGE_KEYS.appData, null);

  if (stored) {
    const validation = validateData(stored);
    if (validation.valid) {
      return normalizeData(stored);
    }
    console.error("Los datos guardados no son validos:", validation.error);
  }

  return { ...EMPTY_DATA };
}

export function saveAppData(data) {
  const validation = validateData(data);
  if (!validation.valid) {
    return { saved: false, error: validation.error };
  }

  const normalized = normalizeData(data);
  const saved = setStorageValue(STORAGE_KEYS.appData, normalized);
  return saved
    ? { saved: true, error: "", data: normalized }
    : { saved: false, error: "No se pudo escribir en localStorage.", data: null };
}

export async function initializeStorage() {
  const existing = getStorageValue(STORAGE_KEYS.appData, null);
  if (existing) {
    const validation = validateData(existing);
    if (validation.valid) {
      return { initialized: false, recovered: false, data: normalizeData(existing) };
    }
  }

  try {
    const response = await fetch("./data/initial-data.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const initialData = await response.json();
    const validation = validateData(initialData);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const result = saveAppData(initialData);
    if (!result.saved) {
      throw new Error(result.error);
    }

    return {
      initialized: true,
      recovered: Boolean(existing),
      data: result.data
    };
  } catch (error) {
    console.error("No se pudieron cargar los datos iniciales.", error);
    const emptyResult = saveAppData(EMPTY_DATA);
    return {
      initialized: true,
      recovered: false,
      data: emptyResult.saved ? EMPTY_DATA : null,
      error: error.message
    };
  }
}

export function exportAppData() {
  const data = getAppData();
  const payload = JSON.stringify(
    { exportedAt: new Date().toISOString(), ...data },
    null,
    2
  );

  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  document.body.append(link);
  link.href = url;
  link.download = "gastoestudiantil-respaldo.json";
  link.click();
  link.remove();
  globalThis.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function importAppData(file) {
  if (!file) {
    return { imported: false, error: "No se selecciono ningun archivo." };
  }

  if (file.type && file.type !== "application/json") {
    return { imported: false, error: "El archivo debe tener formato JSON." };
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const validation = validateData(parsed);
    if (!validation.valid) {
      return { imported: false, error: validation.error };
    }

    const result = saveAppData(parsed);
    return result.saved
      ? { imported: true, error: "", data: result.data }
      : { imported: false, error: result.error };
  } catch (error) {
    return { imported: false, error: "El contenido no es un JSON valido." };
  }
}
