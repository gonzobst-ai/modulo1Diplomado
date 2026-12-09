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

function validateMovement(values) {
  const errors = {};
  const amount = Number(values.amount);

  if (!["income", "expense"].includes(values.type)) {
    errors.type = "Seleccione el tipo de movimiento.";
  }
  if (!values.description.trim()) {
    errors.description = "Ingrese una descripcion.";
  }
  if (!values.category.trim()) {
    errors.category = "Ingrese una categoria.";
  }
  if (!values.date) {
    errors.date = "Seleccione una fecha.";
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Ingrese un monto mayor que cero.";
  }

  return { errors, amount };
}

function showErrors(form, errors) {
  form.querySelectorAll("[data-error-for]").forEach((element) => {
    element.textContent = "";
  });

  Object.entries(errors).forEach(([field, message]) => {
    const element = form.querySelector(`[data-error-for="${field}"]`);
    if (element) {
      element.textContent = message;
    }
  });
}

export function initializeMovements(callback) {
  onChange = callback;

  const dialog = document.querySelector("#movement-dialog");
  const form = document.querySelector("#movement-form");
  const openButton = document.querySelector("#open-movement-form");
  const cancelButton = document.querySelector("#cancel-movement");
  const searchInput = document.querySelector("#movement-search");
  const typeFilter = document.querySelector("#movement-type-filter");

  openButton.addEventListener("click", () => openForm());
  cancelButton.addEventListener("click", () => dialog.close());
  searchInput.addEventListener("input", renderMovements);
  typeFilter.addEventListener("change", renderMovements);

  form.addEventListener("submit", handleSubmit);
  renderMovements();

  dialog.addEventListener("close", () => {
    editingId = null;
  });
}

function openForm(movement = null) {
  const dialog = document.querySelector("#movement-dialog");
  const form = document.querySelector("#movement-form");

  editingId = movement?.id ?? null;
  document.querySelector("#movement-form-title").textContent =
    movement ? "Editar movimiento" : "Nuevo movimiento";

  form.elements.type.value = movement?.type ?? "";
  form.elements.description.value = movement?.description ?? "";
  form.elements.category.value = movement?.category ?? "";
  form.elements.date.value = movement?.date ?? new Date().toISOString().slice(0, 10);
  form.elements.amount.value = movement?.amount ?? "";
  showErrors(form, {});
  dialog.showModal();
}

function handleSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  const { errors, amount } = validateMovement(values);

  if (Object.keys(errors).length) {
    showErrors(form, errors);
    return;
  }

  const data = getAppData();
  const movement = {
    id: editingId ?? createId("movement"),
    type: values.type,
    description: values.description.trim(),
    category: values.category.trim(),
    date: values.date,
    amount
  };

  if (editingId) {
    const index = data.movements.findIndex((item) => item.id === editingId);
    if (index >= 0) {
      data.movements[index] = movement;
    }
  } else {
    data.movements.unshift(movement);
  }

  const result = saveAppData(data);
  if (!result.saved) {
    showErrors(form, { description: result.error });
    return;
  }

  document.querySelector("#movement-dialog").close();
  renderMovements();
  onChange?.(result.data);
}

function deleteMovement(id) {
  const data = getAppData();
  const movement = data.movements.find((item) => item.id === id);
  if (!movement) {
    return;
  }

  if (!globalThis.confirm(`Eliminar "${movement.description}"?`)) {
    return;
  }

  data.movements = data.movements.filter((item) => item.id !== id);
  const result = saveAppData(data);
  if (result.saved) {
    renderMovements();
    onChange?.(result.data);
  }
}

export function renderMovements() {
  const body = document.querySelector("#movement-table-body");
  if (!body) {
    return;
  }

  const data = getAppData();
  const search = document.querySelector("#movement-search")?.value.trim().toLowerCase() ?? "";
  const type = document.querySelector("#movement-type-filter")?.value ?? "all";

  const filtered = data.movements.filter((movement) => {
    const matchesSearch = `${movement.description} ${movement.category}`
      .toLowerCase()
      .includes(search);
    const matchesType = type === "all" || movement.type === type;
    return matchesSearch && matchesType;
  });

  if (!filtered.length) {
    body.innerHTML = `<tr><td colspan="5">No hay movimientos que coincidan.</td></tr>`;
    return;
  }

  body.innerHTML = filtered.map((movement) => {
    const isIncome = movement.type === "income";
    const prefix = isIncome ? "+" : "-";
    return `
      <tr>
        <td>${escapeHtml(movement.description)}</td>
        <td>${escapeHtml(movement.category)}</td>
        <td><span class="badge ${isIncome ? "income" : "expense"}">${isIncome ? "Ingreso" : "Gasto"}</span></td>
        <td>${prefix}$ ${formatAmount(Number(movement.amount))}</td>
        <td>
          <button class="table-action" type="button" data-action="edit" data-id="${escapeHtml(movement.id)}">Editar</button>
          <button class="table-action danger" type="button" data-action="delete" data-id="${escapeHtml(movement.id)}">Eliminar</button>
        </td>
      </tr>
    `;
  }).join("");

  body.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const movement = data.movements.find((item) => item.id === button.dataset.id);
      if (button.dataset.action === "edit" && movement) {
        openForm(movement);
      }
      if (button.dataset.action === "delete") {
        deleteMovement(button.dataset.id);
      }
    });
  });
}
