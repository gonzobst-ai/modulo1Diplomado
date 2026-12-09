import { writeState } from "./storage.js";
import { createId, validateMovement } from "./finance.js";

let state = null;
let onStateChange = null;

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat("es", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

function formatAmount(amount, type) {
  const locale = state.settings?.locale || "es";
  const currency = state.settings?.currency || "USD";
  const formatted = new Intl.NumberFormat(locale, {
    style: "currency",
    currency
  }).format(Number(amount));

  return `${type === "gasto" ? "-" : "+"}${formatted}`;
}

function getCategoryName(categoryId) {
  return state.categories.find((category) => category.id === categoryId)?.name || "Sin categoria";
}

function populateCategoryOptions() {
  const categorySelect = document.querySelector("#movement-category");
  const categoryFilter = document.querySelector("#movement-category-filter");
  const options = state.categories
    .map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`)
    .join("");

  categorySelect.innerHTML = `<option value="">Seleccione una categoria</option>${options}`;
  categoryFilter.innerHTML = `<option value="all">Todas</option>${options}`;
}

function getFilteredMovements() {
  const search = document.querySelector("#movement-search").value.trim().toLowerCase();
  const type = document.querySelector("#movement-type-filter").value;
  const categoryId = document.querySelector("#movement-category-filter").value;
  const sort = document.querySelector("#movement-sort").value;
  const dateFrom = document.querySelector("#movement-date-from").value;
  const dateTo = document.querySelector("#movement-date-to").value;

  const filtered = state.movements.filter((movement) => {
    const matchesSearch = movement.description.toLowerCase().includes(search);
    const matchesType = type === "all" || movement.type === type;
    const matchesCategory = categoryId === "all" || movement.categoryId === categoryId;
    const matchesDateFrom = !dateFrom || movement.date >= dateFrom;
    const matchesDateTo = !dateTo || movement.date <= dateTo;
    return matchesSearch && matchesType && matchesCategory && matchesDateFrom && matchesDateTo;
  });

  return [...filtered].sort((a, b) => {
    if (sort === "date-asc") {
      return a.date.localeCompare(b.date);
    }
    if (sort === "amount-desc") {
      return Number(b.amount) - Number(a.amount);
    }
    if (sort === "amount-asc") {
      return Number(a.amount) - Number(b.amount);
    }
    return b.date.localeCompare(a.date);
  });
}

function renderRecentMovements() {
  const container = document.querySelector("#recent-movements");
  const recent = [...state.movements]
    .sort((a, b) =>
      b.date.localeCompare(a.date) ||
      String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
    )
    .slice(0, 5);

  if (recent.length === 0) {
    container.className = "empty-state";
    container.innerHTML = "<p>No hay movimientos registrados.</p>";
    return;
  }

  container.className = "";
  container.innerHTML = recent.map((movement) => `
    <article class="recent-movement">
      <div>
        <strong>${escapeHtml(movement.description)}</strong>
        <span>${escapeHtml(getCategoryName(movement.categoryId))} · ${escapeHtml(formatDate(movement.date))}</span>
      </div>
      <strong class="${movement.type === "ingreso" ? "income-text" : "expense-text"}">
        ${escapeHtml(formatAmount(movement.amount, movement.type))}
      </strong>
    </article>
  `).join("");
}

function renderMovements() {
  const tbody = document.querySelector("#movement-table-body");
  const movements = getFilteredMovements();

  if (movements.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state"><p>No hay movimientos que coincidan con los filtros.</p></div>
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = movements.map((movement) => `
      <tr>
        <td>${escapeHtml(formatDate(movement.date))}</td>
        <td>${escapeHtml(movement.description)}</td>
        <td>${escapeHtml(getCategoryName(movement.categoryId))}</td>
        <td>
          <span class="movement-badge ${movement.type === "ingreso" ? "income" : "expense"}">
            ${escapeHtml(movement.type)}
          </span>
        </td>
        <td>${escapeHtml(formatAmount(movement.amount, movement.type))}</td>
        <td>
          <div class="movement-actions">
            <button class="table-button" type="button" data-edit-movement="${escapeHtml(movement.id)}">Editar</button>
            <button class="table-button" type="button" data-delete-movement="${escapeHtml(movement.id)}">Eliminar</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  renderRecentMovements();
}

function clearErrors() {
  document.querySelectorAll(".field-error").forEach((element) => {
    element.textContent = "";
  });
}

function openMovementDialog(movement = null) {
  clearErrors();
  document.querySelector("#movement-id").value = movement?.id || "";
  document.querySelector("#movement-dialog-title").textContent =
    movement ? "Editar movimiento" : "Nuevo movimiento";
  document.querySelector("#movement-description").value = movement?.description || "";
  document.querySelector("#movement-category").value = movement?.categoryId || "";
  document.querySelector("#movement-date").value =
    movement?.date || new Date().toISOString().slice(0, 10);
  document.querySelector("#movement-amount").value = movement?.amount || "";

  document.querySelectorAll('input[name="type"]').forEach((radio) => {
    radio.checked = radio.value === (movement?.type || "gasto");
  });

  document.querySelector("#movement-dialog").showModal();
  document.querySelector("#movement-description").focus();
}

function closeMovementDialog() {
  document.querySelector("#movement-dialog").close();
}

function saveMovement(event) {
  event.preventDefault();
  clearErrors();

  const id = document.querySelector("#movement-id").value;
  const movement = {
    id,
    description: document.querySelector("#movement-description").value.trim(),
    type: document.querySelector('input[name="type"]:checked')?.value || "",
    categoryId: document.querySelector("#movement-category").value,
    date: document.querySelector("#movement-date").value,
    amount: Number(document.querySelector("#movement-amount").value)
  };

  const validation = validateMovement(movement, state.categories);
  if (!validation.valid) {
    Object.entries(validation.errors).forEach(([field, message]) => {
      const error = document.querySelector(`#${field}-error`);
      if (error) {
        error.textContent = message;
      }
    });
    return;
  }

  if (id) {
    const index = state.movements.findIndex((item) => item.id === id);
    if (index !== -1) {
      state.movements[index] = {
        ...state.movements[index],
        ...movement,
        amount: Number(movement.amount)
      };
    }
  } else {
    state.movements.push({
      ...movement,
      id: createId("movement"),
      amount: Number(movement.amount),
      createdAt: new Date().toISOString()
    });
  }

  state = writeState(state);
  closeMovementDialog();
  renderMovements();
  onStateChange?.(state);
}

function deleteMovement(id) {
  const movement = state.movements.find((item) => item.id === id);
  if (!movement) {
    return;
  }

  if (!window.confirm(`Eliminar el movimiento "${movement.description}"?`)) {
    return;
  }

  state.movements = state.movements.filter((item) => item.id !== id);
  state = writeState(state);
  renderMovements();
  onStateChange?.(state);
}

export function initMovements(initialState, stateChangeCallback) {
  state = initialState;
  onStateChange = stateChangeCallback;
  populateCategoryOptions();
  renderMovements();

  document.querySelector("#new-movement-button").addEventListener("click", () => openMovementDialog());
  document.querySelector("#close-movement-dialog").addEventListener("click", closeMovementDialog);
  document.querySelector("#cancel-movement").addEventListener("click", closeMovementDialog);
  document.querySelector("#movement-form").addEventListener("submit", saveMovement);

  [
    "movement-search",
    "movement-type-filter",
    "movement-category-filter",
    "movement-sort",
    "movement-date-from",
    "movement-date-to"
  ]
    .forEach((id) => {
      document.querySelector(`#${id}`).addEventListener(
        id === "movement-search" ? "input" : "change",
        renderMovements
      );
    });

  document.querySelector("#movement-table-body").addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-movement]");
    const deleteButton = event.target.closest("[data-delete-movement]");

    if (editButton) {
      const movement = state.movements.find((item) => item.id === editButton.dataset.editMovement);
      if (movement) {
        openMovementDialog(movement);
      }
    }

    if (deleteButton) {
      deleteMovement(deleteButton.dataset.deleteMovement);
    }
  });

  document.querySelector("#movement-dialog").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) {
      closeMovementDialog();
    }
  });
}

export function syncMovimientosState(updatedState) {
  state = updatedState;
  populateCategoryOptions();
  renderMovements();
}
