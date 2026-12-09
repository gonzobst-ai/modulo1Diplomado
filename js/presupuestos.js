import { writeState } from "./storage.js";
import { createId, isValidDate, isValidPositiveAmount, roundMoney, calculateBudgetStatus } from "./finance.js";

let state = null;
let onStateChange = null;

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}

function formatMoney(amount) {
  return new Intl.NumberFormat(state.settings?.locale || "es", {
    style: "currency",
    currency: state.settings?.currency || "USD"
  }).format(amount);
}

function getCategoryName(categoryId) {
  return state.categories.find((category) => category.id === categoryId)?.name || "Sin categoria";
}

function populateCategoryOptions() {
  document.querySelector("#budget-category").innerHTML = state.categories
    .map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`)
    .join("");
}

function calculateConsumed(budget) {
  return roundMoney(state.movements
    .filter((movement) =>
      movement.type === "gasto" &&
      movement.categoryId === budget.categoryId &&
      movement.date >= budget.startDate &&
      movement.date <= budget.endDate
    )
    .reduce((total, movement) => total + Number(movement.amount), 0));
}

function renderBudgets() {
  const container = document.querySelector("#budget-list");

  if (state.budgets.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No hay presupuestos registrados.</p></div>';
    return;
  }

  container.innerHTML = state.budgets.map((budget) => {
    const result = calculateBudgetStatus(calculateConsumed(budget), budget.limit);
    const statusClass =
      result.status === "Presupuesto excedido" ? "exceeded" :
      result.status === "Proximo al limite" ? "near" : "safe";
    const barWidth = Math.min(result.percentage, 100);

    return `
      <article class="budget-card ${statusClass}">
        <div class="budget-card-header">
          <div>
            <p class="eyebrow">${escapeHtml(budget.period)}</p>
            <h3>${escapeHtml(getCategoryName(budget.categoryId))}</h3>
          </div>
          <span class="budget-status">${escapeHtml(result.status)}</span>
        </div>
        <div class="budget-values">
          <div><span>Consumido</span><strong>${escapeHtml(formatMoney(result.consumed))}</strong></div>
          <div><span>Limite</span><strong>${escapeHtml(formatMoney(result.limit))}</strong></div>
          <div><span>Disponible</span><strong>${escapeHtml(formatMoney(result.remaining))}</strong></div>
        </div>
        <div class="budget-progress" role="progressbar"
          aria-label="Ejecucion del presupuesto"
          aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(result.percentage)}">
          <span style="width:${barWidth}%"></span>
        </div>
        <div class="budget-footer">
          <span>${escapeHtml(result.percentage)}% ejecutado · ${escapeHtml(budget.startDate)} a ${escapeHtml(budget.endDate)}</span>
          <div>
            <button class="table-button" type="button" data-edit-budget="${escapeHtml(budget.id)}">Editar</button>
            <button class="table-button" type="button" data-delete-budget="${escapeHtml(budget.id)}">Eliminar</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function setPeriodDates(period) {
  const now = new Date();
  let start;
  let end;

  if (period === "anual") {
    start = new Date(now.getFullYear(), 0, 1);
    end = new Date(now.getFullYear(), 11, 31);
  } else if (period === "mensual") {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  } else {
    const startInput = document.querySelector("#budget-start");
    const endInput = document.querySelector("#budget-end");
    if (startInput.value && endInput.value) {
      return;
    }
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  const format = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  document.querySelector("#budget-start").value = format(start);
  document.querySelector("#budget-end").value = format(end);
}

function openBudgetDialog(budget = null) {
  document.querySelector("#budget-error").textContent = "";
  document.querySelector("#budget-id").value = budget?.id || "";
  document.querySelector("#budget-dialog-title").textContent =
    budget ? "Editar presupuesto" : "Nuevo presupuesto";
  document.querySelector("#budget-category").value = budget?.categoryId || state.categories[0]?.id || "";
  document.querySelector("#budget-period").value = budget?.period || "mensual";
  document.querySelector("#budget-start").value = budget?.startDate || "";
  document.querySelector("#budget-end").value = budget?.endDate || "";
  document.querySelector("#budget-limit").value = budget?.limit || "";

  if (!budget) {
    setPeriodDates("mensual");
  }

  document.querySelector("#budget-dialog").showModal();
  document.querySelector("#budget-category").focus();
}

function closeBudgetDialog() {
  document.querySelector("#budget-dialog").close();
}

function saveBudget(event) {
  event.preventDefault();
  const id = document.querySelector("#budget-id").value;
  const categoryId = document.querySelector("#budget-category").value;
  const period = document.querySelector("#budget-period").value;
  const startDate = document.querySelector("#budget-start").value;
  const endDate = document.querySelector("#budget-end").value;
  const limit = Number(document.querySelector("#budget-limit").value);
  const errorElement = document.querySelector("#budget-error");

  if (!state.categories.some((category) => category.id === categoryId)) {
    errorElement.textContent = "Seleccione una categoria valida.";
    return;
  }
  if (!isValidPositiveAmount(limit)) {
    errorElement.textContent = "El monto maximo debe ser mayor que cero.";
    return;
  }
  if (!isValidDate(startDate) || !isValidDate(endDate) || endDate < startDate) {
    errorElement.textContent = "Ingrese un periodo valido.";
    return;
  }

  const duplicate = state.budgets.some((budget) =>
    budget.id !== id &&
    budget.categoryId === categoryId &&
    budget.startDate === startDate &&
    budget.endDate === endDate
  );
  if (duplicate) {
    errorElement.textContent = "Ya existe un presupuesto para esta categoria y periodo.";
    return;
  }

  const budget = {
    id: id || createId("budget"),
    categoryId,
    period,
    startDate,
    endDate,
    limit: roundMoney(limit),
    createdAt: id
      ? state.budgets.find((item) => item.id === id)?.createdAt || new Date().toISOString()
      : new Date().toISOString()
  };

  if (id) {
    const index = state.budgets.findIndex((item) => item.id === id);
    if (index !== -1) {
      state.budgets[index] = budget;
    }
  } else {
    state.budgets.push(budget);
  }

  state = writeState(state);
  closeBudgetDialog();
  renderBudgets();
  onStateChange?.(state);
}

function deleteBudget(id) {
  const budget = state.budgets.find((item) => item.id === id);
  if (!budget) {
    return;
  }

  if (!window.confirm(`Eliminar el presupuesto de ${getCategoryName(budget.categoryId)}?`)) {
    return;
  }

  state.budgets = state.budgets.filter((item) => item.id !== id);
  state = writeState(state);
  renderBudgets();
  onStateChange?.(state);
}

export function initPresupuestos(initialState, stateChangeCallback) {
  state = initialState;
  onStateChange = stateChangeCallback;
  populateCategoryOptions();
  renderBudgets();

  document.querySelector("#new-budget-button").addEventListener("click", () => openBudgetDialog());
  document.querySelector("#close-budget-dialog").addEventListener("click", closeBudgetDialog);
  document.querySelector("#cancel-budget").addEventListener("click", closeBudgetDialog);
  document.querySelector("#budget-form").addEventListener("submit", saveBudget);
  document.querySelector("#budget-period").addEventListener("change", (event) => {
    setPeriodDates(event.target.value);
  });

  document.querySelector("#budget-list").addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-budget]");
    const deleteButton = event.target.closest("[data-delete-budget]");

    if (editButton) {
      const budget = state.budgets.find((item) => item.id === editButton.dataset.editBudget);
      if (budget) {
        openBudgetDialog(budget);
      }
    }
    if (deleteButton) {
      deleteBudget(deleteButton.dataset.deleteBudget);
    }
  });

  document.querySelector("#budget-dialog").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) {
      closeBudgetDialog();
    }
  });
}

export function syncPresupuestosState(updatedState) {
  state = updatedState;
  populateCategoryOptions();
  renderBudgets();
}
