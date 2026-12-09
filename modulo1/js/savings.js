import { getAppData, saveAppData } from "./storage.js";
import { createId } from "./utils.js";

let editingId = null;
let contributionId = null;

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
  form.querySelectorAll("[data-saving-error-for]").forEach((element) => {
    element.textContent = "";
  });

  Object.entries(errors).forEach(([field, message]) => {
    const element = form.querySelector(`[data-saving-error-for="${field}"]`);
    if (element) {
      element.textContent = message;
    }
  });
}

function openSavingForm(goal = null) {
  const dialog = document.querySelector("#saving-dialog");
  const form = document.querySelector("#saving-form");
  editingId = goal?.id ?? null;

  document.querySelector("#saving-form-title").textContent =
    goal ? "Editar meta" : "Nueva meta";
  form.elements.name.value = goal?.name ?? "";
  form.elements.target.value = goal?.target ?? "";
  form.elements.deadline.value = goal?.deadline ?? "";
  showErrors(form, {});
  dialog.showModal();
}

function openContributionForm(goal) {
  contributionId = goal.id;
  const dialog = document.querySelector("#contribution-dialog");
  const form = document.querySelector("#contribution-form");
  document.querySelector("#contribution-title").textContent =
    `Aporte a ${goal.name}`;
  form.elements.amount.value = "";
  showErrors(form, {});
  dialog.showModal();
}

function handleSavingSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  const target = Number(values.target);
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Ingrese el nombre de la meta.";
  }
  if (!Number.isFinite(target) || target <= 0) {
    errors.target = "Ingrese un objetivo mayor que cero.";
  }
  if (!values.deadline) {
    errors.deadline = "Seleccione una fecha objetivo.";
  }

  if (Object.keys(errors).length) {
    showErrors(form, errors);
    return;
  }

  const data = getAppData();
  const goal = {
    id: editingId ?? createId("saving"),
    name: values.name.trim(),
    target,
    deadline: values.deadline,
    saved: editingId
      ? (data.savingsGoals.find((item) => item.id === editingId)?.saved ?? 0)
      : 0
  };

  if (editingId) {
    const index = data.savingsGoals.findIndex((item) => item.id === editingId);
    if (index >= 0) {
      data.savingsGoals[index] = goal;
    }
  } else {
    data.savingsGoals.unshift(goal);
  }

  const result = saveAppData(data);
  if (!result.saved) {
    showErrors(form, { name: result.error });
    return;
  }

  document.querySelector("#saving-dialog").close();
  renderSavings();
}

function handleContributionSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const amount = Number(new FormData(form).get("amount"));

  if (!Number.isFinite(amount) || amount <= 0) {
    showErrors(form, { amount: "Ingrese un aporte mayor que cero." });
    return;
  }

  const data = getAppData();
  const goal = data.savingsGoals.find((item) => item.id === contributionId);
  if (!goal) {
    document.querySelector("#contribution-dialog").close();
    return;
  }

  goal.saved = (Number(goal.saved) || 0) + amount;
  const result = saveAppData(data);
  if (!result.saved) {
    showErrors(form, { amount: result.error });
    return;
  }

  document.querySelector("#contribution-dialog").close();
  renderSavings();
}

function deleteSaving(id) {
  const data = getAppData();
  const goal = data.savingsGoals.find((item) => item.id === id);
  if (!goal || !globalThis.confirm(`Eliminar la meta "${goal.name}"?`)) {
    return;
  }

  data.savingsGoals = data.savingsGoals.filter((item) => item.id !== id);
  if (saveAppData(data).saved) {
    renderSavings();
  }
}

export function renderSavings() {
  const list = document.querySelector("#saving-list");
  if (!list) {
    return;
  }

  const data = getAppData();
  if (!data.savingsGoals.length) {
    list.innerHTML = `<p class="saving-empty">No hay metas de ahorro registradas.</p>`;
    return;
  }

  list.innerHTML = data.savingsGoals.map((goal) => {
    const saved = Number(goal.saved) || 0;
    const target = Number(goal.target) || 0;
    const percentage = target > 0 ? (saved / target) * 100 : 0;
    const completed = saved >= target;
    const visualPercentage = Math.min(percentage, 100);

    return `
      <article class="saving-card">
        <h3>${escapeHtml(goal.name)}</h3>
        <p>Objetivo: $ ${formatAmount(target)} | Fecha: ${escapeHtml(goal.deadline)}</p>
        <div class="saving-progress-track" role="progressbar"
          aria-label="Ahorro acumulado para ${escapeHtml(goal.name)}"
          aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(Math.round(percentage), 100)}">
          <div class="saving-progress" style="width:${visualPercentage}%"></div>
        </div>
        <p>$ ${formatAmount(saved)} ahorrados de $ ${formatAmount(target)} (${formatAmount(percentage)}%)</p>
        <span class="saving-status ${completed ? "completed" : "active"}">
          ${completed ? "Meta cumplida" : "En progreso"}
        </span>
        <div>
          <button class="table-action" type="button" data-saving-action="contribute" data-id="${escapeHtml(goal.id)}">Aportar</button>
          <button class="table-action" type="button" data-saving-action="edit" data-id="${escapeHtml(goal.id)}">Editar</button>
          <button class="table-action danger" type="button" data-saving-action="delete" data-id="${escapeHtml(goal.id)}">Eliminar</button>
        </div>
      </article>
    `;
  }).join("");

  list.querySelectorAll("[data-saving-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const goal = data.savingsGoals.find((item) => item.id === button.dataset.id);
      if (!goal) {
        return;
      }

      if (button.dataset.savingAction === "contribute") {
        openContributionForm(goal);
      } else if (button.dataset.savingAction === "edit") {
        openSavingForm(goal);
      } else if (button.dataset.savingAction === "delete") {
        deleteSaving(goal.id);
      }
    });
  });
}

export function initializeSavings() {
  const savingDialog = document.querySelector("#saving-dialog");
  const contributionDialog = document.querySelector("#contribution-dialog");
  const savingForm = document.querySelector("#saving-form");
  const contributionForm = document.querySelector("#contribution-form");

  document.querySelector("#open-saving-form").addEventListener("click", () => openSavingForm());
  document.querySelector("#cancel-saving").addEventListener("click", () => savingDialog.close());
  document.querySelector("#cancel-contribution").addEventListener("click", () =>
    contributionDialog.close()
  );
  savingForm.addEventListener("submit", handleSavingSubmit);
  contributionForm.addEventListener("submit", handleContributionSubmit);
  savingDialog.addEventListener("close", () => {
    editingId = null;
  });
  contributionDialog.addEventListener("close", () => {
    contributionId = null;
  });

  renderSavings();
}
