import {
  writeState,
  resetState,
  exportState,
  parseBackup,
  restoreState
} from "./storage.js";
import { createId } from "./finance.js";

let state = null;
let onStateChange = null;

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}

function syncSettingsControls() {
  document.querySelector("#settings-currency").value = state.settings.currency;
  document.querySelector("#settings-theme").value = state.settings.theme || "light";
  document.body.dataset.theme = state.settings.theme || "light";
}

function renderCategories() {
  const container = document.querySelector("#category-list");

  if (state.categories.length === 0) {
    container.innerHTML = '<p class="settings-empty">No hay categorias disponibles.</p>';
    return;
  }

  container.innerHTML = state.categories.map((category) => {
    const categoryInUse =
      state.movements.some((movement) => movement.categoryId === category.id) ||
      state.budgets.some((budget) => budget.categoryId === category.id);

    return `
      <article class="category-item">
        <div>
          <strong>${escapeHtml(category.name)}</strong>
          <span>${escapeHtml(category.group || "PERSONALIZADAS")}</span>
        </div>
        ${categoryInUse
          ? '<span class="category-used">En uso</span>'
          : `<button class="table-button" type="button" data-delete-category="${escapeHtml(category.id)}">Eliminar</button>`
        }
      </article>
    `;
  }).join("");
}

function saveSettings() {
  state.settings.currency = document.querySelector("#settings-currency").value;
  state.settings.theme = document.querySelector("#settings-theme").value;
  state = writeState(state);
  syncSettingsControls();
  onStateChange?.(state);
}

function addCategory(event) {
  event.preventDefault();
  const nameInput = document.querySelector("#category-name");
  const groupInput = document.querySelector("#category-group");
  const errorElement = document.querySelector("#category-error");
  const name = nameInput.value.trim();
  const group = groupInput.value.trim() || "PERSONALIZADAS";

  if (!name) {
    errorElement.textContent = "Ingrese un nombre de categoria.";
    return;
  }

  const duplicate = state.categories.some(
    (category) => category.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    errorElement.textContent = "Ya existe una categoria con ese nombre.";
    return;
  }

  state.categories.push({
    id: createId("category"),
    name,
    group
  });

  state = writeState(state);
  nameInput.value = "";
  errorElement.textContent = "";
  renderCategories();
  onStateChange?.(state);
}

function deleteCategory(categoryId) {
  const category = state.categories.find((item) => item.id === categoryId);
  if (!category) {
    return;
  }

  const categoryInUse =
    state.movements.some((movement) => movement.categoryId === categoryId) ||
    state.budgets.some((budget) => budget.categoryId === categoryId);

  if (categoryInUse) {
    document.querySelector("#category-error").textContent =
      "No se puede eliminar una categoria que esta siendo utilizada.";
    return;
  }

  if (!window.confirm(`Eliminar la categoria "${category.name}"?`)) {
    return;
  }

  state.categories = state.categories.filter((item) => item.id !== categoryId);
  state = writeState(state);
  document.querySelector("#category-error").textContent = "";
  renderCategories();
  onStateChange?.(state);
}

function exportData() {
  try {
    const backup = exportState(state);
    const blob = new Blob([backup.content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = backup.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    document.querySelector("#backup-error").textContent = "";
  } catch (error) {
    document.querySelector("#backup-error").textContent = error.message;
  }
}

async function importData(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  try {
    const content = await file.text();
    const backup = parseBackup(content);

    if (!window.confirm(
      "Restaurar este respaldo reemplazara los datos actuales. Desea continuar?"
    )) {
      event.target.value = "";
      return;
    }

    state = restoreState(backup);
    syncSettingsControls();
    renderCategories();
    document.querySelector("#backup-error").textContent = "";
    onStateChange?.(state);
  } catch (error) {
    document.querySelector("#backup-error").textContent = error.message;
  } finally {
    event.target.value = "";
  }
}

async function resetData() {
  if (!window.confirm(
    "Restablecer eliminara movimientos, presupuestos y metas locales. Desea continuar?"
  )) {
    return;
  }

  if (!window.confirm("Confirme nuevamente el restablecimiento de todos los datos.")) {
    return;
  }

  try {
    const response = await fetch("./data/datos-iniciales.json");
    if (!response.ok) {
      throw new Error("No fue posible cargar los datos iniciales.");
    }

    const initialState = await response.json();
    state = resetState(initialState);
    syncSettingsControls();
    renderCategories();
    document.querySelector("#backup-error").textContent = "";
    onStateChange?.(state);
  } catch (error) {
    document.querySelector("#backup-error").textContent = error.message;
  }
}

export function initConfiguracion(initialState, stateChangeCallback) {
  state = initialState;
  onStateChange = stateChangeCallback;
  syncSettingsControls();
  renderCategories();

  document.querySelector("#settings-currency").addEventListener("change", saveSettings);
  document.querySelector("#settings-theme").addEventListener("change", saveSettings);
  document.querySelector("#category-form").addEventListener("submit", addCategory);
  document.querySelector("#export-data-button").addEventListener("click", exportData);
  document.querySelector("#import-data-input").addEventListener("change", importData);
  document.querySelector("#reset-data-button").addEventListener("click", resetData);

  document.querySelector("#category-list").addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-delete-category]");
    if (deleteButton) {
      deleteCategory(deleteButton.dataset.deleteCategory);
    }
  });
}

export function syncConfiguracionState(updatedState) {
  state = updatedState;
  syncSettingsControls();
  renderCategories();
}
