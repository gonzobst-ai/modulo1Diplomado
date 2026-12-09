const STORAGE_KEY = "gastoestudiantil.state";
const INITIAL_DATA_URL = "./data/datos-iniciales.json";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function isValidState(state) {
  return Boolean(
    state &&
    typeof state.version === "number" &&
    Array.isArray(state.categories) &&
    Array.isArray(state.movements) &&
    Array.isArray(state.budgets) &&
    Array.isArray(state.goals) &&
    Array.isArray(state.goalContributions) &&
    state.settings &&
    typeof state.settings.currency === "string" &&
    typeof state.settings.locale === "string"
  );
}

export function emptyState() {
  return {
    version: 1,
    initialState: false,
    settings: {
      currency: "USD",
      locale: "es",
      theme: "light"
    },
    categories: [],
    movements: [],
    budgets: [],
    goals: [],
    goalContributions: []
  };
}

export function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const state = JSON.parse(raw);
    return isValidState(state) ? state : null;
  } catch (error) {
    console.error("No fue posible leer el estado local:", error);
    return null;
  }
}

export function writeState(state) {
  if (!isValidState(state)) {
    throw new Error("El estado no cumple la estructura requerida.");
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return clone(state);
}

export async function loadInitialState() {
  const savedState = readState();
  if (savedState) {
    return savedState;
  }

  const response = await fetch(INITIAL_DATA_URL);
  if (!response.ok) {
    throw new Error("No se pudieron cargar los datos iniciales.");
  }

  const initialState = await response.json();
  if (!isValidState(initialState)) {
    throw new Error("Los datos iniciales no tienen un formato valido.");
  }

  writeState(initialState);
  return clone(initialState);
}

export function resetState(initialState) {
  const nextState = clone(initialState);
  return writeState(nextState);
}

export function exportState(state) {
  const snapshot = isValidState(state) ? state : readState();
  if (!snapshot) {
    throw new Error("No hay datos locales disponibles para respaldar.");
  }

  return {
    filename: `gastoestudiantil-respaldo-${new Date().toISOString().slice(0, 10)}.json`,
    content: JSON.stringify(snapshot, null, 2)
  };
}

export function parseBackup(content) {
  let backup;

  try {
    backup = typeof content === "string" ? JSON.parse(content) : content;
  } catch (error) {
    throw new Error("El respaldo no contiene JSON valido.");
  }

  if (!isValidState(backup)) {
    throw new Error("El respaldo no tiene la estructura de GastoEstudiantil.");
  }

  return clone(backup);
}

export function restoreState(content) {
  const backup = parseBackup(content);
  return writeState(backup);
}
