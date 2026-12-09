import { getAppData, saveAppData } from "./storage.js";
import { createId } from "./utils.js";

let editingId = null;
let onChange = null;

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = String(value);
  return element.innerHTML;
}

function formatAmount(amount) {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

function showErrors(form, errors) {
  form.querySelectorAll("[data-budget-error-for]").forEach((element) => {
    element.textContent = "";
  });

  Object.entries(errors).forEach(([field, message]) => {
    const element = form.querySelector(`[data-budget-error-for="${field}"]`);
    if (element) {
      element.textContent = message;
    }
  });
}

function openForm(budget = null) {
  const dialog = document.querySelector("#budget-dialog");
  const form = document.querySelector("#budget-form");
  editingId = budget?.id ?? null;

  document.querySelector("#budget-form-title").textContent =
    budget ? "Editar presupuesto" : "Nuevo presupuesto";
  form.elements.category.value = budget?.category ?? "";
  form.elements.period.value = budget?.period ?? new Date().toISOString().slice(0, 7);
  form.elements.limit.value = budget?.limit ?? "";
  showErrors(form, {});
  dialog.showModal();
}

function validateBudget(values) {
  const errors = {};
  const limit = Number(values.limit);

  if (!values.category.trim()) {
    errors.category = "Ingrese una categoria.";
  }
  if (!/^\d{4}-\d{2}$/.test(values.period)) {
    errors.period = "Seleccione un periodo valido.";
  }
  if (!Number.isFinite(limit) || limit <= 0) {
    errors.limit = "Ingrese un limite mayor que cero.";
  }

  return { errors, limit };
}

function handleSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  const { errors, limit } = validateBudget(values);

  if (Object.keys(errors).length) {
    showErrors(form, errors);
    return;
  }

  const data = getAppData();
  const budget = {
    id: editingId ?? createId("budget"),
    category: values.category.trim(),
    period: values.period,
    limit
  };

  if (editingId) {
    const index = data.budgets.findIndex((item) => item.id === editingId);
    if (index >= 0) {
      data.budgets[index] = budget;
    }
  } else {
    data.budgets.unshift(budget);
  }

  const result = saveAppData(data);
  if (!result.saved) {
    showErrors(form, { category: result.error });
    return;
  }

  document.querySelector("#budget-dialog").close();
  renderBudgets();
  onChange?.(result.data);
}

function deleteBudget(id) {
  const data = getAppData();
  const budget = data.budgets.find((item) => item.id === id);
  if (!budget) {
    return;
  }

  if (!globalThis.confirm(`Eliminar el presupuesto de ${budget.category}?`)) {
    return;
  }

  data.budgets = data.budgets.filter((item) => item.id !== id);
  const result = saveAppData(data);
  if (result.saved) {
    renderBudgets();
    onChange?.(result.data);
  }
}

export function renderBudgets() {
  const list = document.querySelector("#budget-list");
  if (!list) {
    return;
  }

  const data = getAppData();
  if (!data.budgets.length) {
    list.innerHTML = `<p class="budget-empty">No hay presupuestos registrados.</p>`;
    return;
  }

  list.innerHTML = data.budgets.map((budget) => {
    const spent = data.movements
      .filter((movement) =>
        movement.type === "expense"
        && movement.category.toLowerCase() === budget.category.toLowerCase()
        && String(movement.date).slice(0, 7) === budget.period
      )
      .reduce((total, movement) => total + Number(movement.amount), 0);
    const percentage = budget.limit > 0 ? (spent / Number(budget.limit)) * 100 : 0;
    const visualPercentage = Math.min(percentage, 100);
    const state = percentage >= 100 ? "exceeded" : percentage >= 80 ? "warning" : "normal";
    const alertText = state === "exceeded"
      ? "Presupuesto excedido"
      : state === "warning"
        ? "Acercandose al limite"
        : "Dentro del limite";

    return `
      <article class="budget-card">
        <div>
          <h3>${escapeHtml(budget.category)}</h3>
          <p>Periodo ${escapeHtml(budget.period)}</p>
        </div>
        <div>
          <p>$ ${formatAmount(spent)} gastados de $ ${formatAmount(Number(budget.limit))}</p>
          <div class="budget-progress-track" role="progressbar"
            aria-label="Consumo del presupuesto de ${escapeHtml(budget.category)}"
            aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(Math.round(percentage), 100)}">
            <div class="budget-progress ${state}" style="width:${visualPercentage}%"></div>
          </div>
          <span class="budget-alert ${state}">${formatAmount(percentage)}% - ${alertText}</span>
        </div>
        <div>
          <button class="table-action" type="button" data-budget-action="edit" data-id="${escapeHtml(budget.id)}">Editar</button>
          <button class="table-action danger" type="button" data-budget-action="delete" data-id="${escapeHtml(budget.id)}">Eliminar</button>
        </div>
      </article>
    `;
  }).join("");

  list.querySelectorAll("[data-budget-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const budget = data.budgets.find((item) => item.id === button.dataset.id);
      if (button.dataset.budgetAction === "edit" && budget) {
        openForm(budget);
      }
      if (button.dataset.budgetAction === "delete") {
        deleteBudget(button.dataset.id);
      }
    });
  });
}

export function initializeBudgets(callback) {
  onChange = callback;
  const dialog = document.querySelector("#budget-dialog");
  const form = document.querySelector("#budget-form");

  document.querySelector("#open-budget-form").addEventListener("click", () => openForm());
  document.querySelector("#cancel-budget").addEventListener("click", () => dialog.close());
  form.addEventListener("submit", handleSubmit);
  dialog.addEventListener("close", () => {
    editingId = null;
  });

  renderBudgets();
}
