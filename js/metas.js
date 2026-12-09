import { writeState } from "./storage.js";
import {
  createId,
  isValidDate,
  isValidPositiveAmount,
  roundMoney,
  calculateGoalProgress
} from "./finance.js";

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

function formatDate(dateString) {
  if (!isValidDate(dateString)) {
    return dateString;
  }

  return new Intl.DateTimeFormat("es", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(`${dateString}T00:00:00`));
}

function renderGoals() {
  const container = document.querySelector("#goal-list");

  if (state.goals.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No hay metas de ahorro registradas.</p></div>';
    return;
  }

  container.innerHTML = state.goals.map((goal) => {
    const progress = calculateGoalProgress(goal, state.goalContributions);
    const status = progress.achieved ? "Alcanzada" : "Pendiente";
    const statusClass = progress.achieved ? "achieved" : "pending";

    return `
      <article class="goal-card ${statusClass}">
        <div class="goal-card-header">
          <div>
            <p class="eyebrow">${escapeHtml(formatDate(goal.startDate))} - ${escapeHtml(formatDate(goal.targetDate))}</p>
            <h3>${escapeHtml(goal.name)}</h3>
          </div>
          <span class="goal-status">${status}</span>
        </div>
        ${goal.description ? `<p class="goal-description">${escapeHtml(goal.description)}</p>` : ""}
        <div class="goal-values">
          <div><span>Ahorrado</span><strong>${escapeHtml(formatMoney(progress.saved))}</strong></div>
          <div><span>Objetivo</span><strong>${escapeHtml(formatMoney(progress.target))}</strong></div>
          <div><span>Restante</span><strong>${escapeHtml(formatMoney(progress.remaining))}</strong></div>
        </div>
        <div class="goal-progress" role="progressbar"
          aria-label="Progreso de ${escapeHtml(goal.name)}"
          aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percentage}">
          <span style="width:${progress.percentage}%"></span>
        </div>
        <div class="goal-footer">
          <strong>${progress.percentage}%</strong>
          <div>
            ${progress.achieved ? "" : `<button class="primary-button" type="button" data-contribute-goal="${escapeHtml(goal.id)}">Aportar</button>`}
            <button class="table-button" type="button" data-edit-goal="${escapeHtml(goal.id)}">Editar</button>
            <button class="table-button" type="button" data-delete-goal="${escapeHtml(goal.id)}">Eliminar</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function openGoalDialog(goal = null) {
  document.querySelector("#goal-error").textContent = "";
  document.querySelector("#goal-id").value = goal?.id || "";
  document.querySelector("#goal-dialog-title").textContent =
    goal ? "Editar meta" : "Nueva meta";
  document.querySelector("#goal-name").value = goal?.name || "";
  document.querySelector("#goal-description").value = goal?.description || "";
  document.querySelector("#goal-target").value = goal?.targetAmount || "";
  document.querySelector("#goal-start").value =
    goal?.startDate || new Date().toISOString().slice(0, 10);
  document.querySelector("#goal-end").value = goal?.targetDate || "";
  document.querySelector("#goal-dialog").showModal();
  document.querySelector("#goal-name").focus();
}

function closeGoalDialog() {
  document.querySelector("#goal-dialog").close();
}

function saveGoal(event) {
  event.preventDefault();
  const id = document.querySelector("#goal-id").value;
  const name = document.querySelector("#goal-name").value.trim();
  const description = document.querySelector("#goal-description").value.trim();
  const targetAmount = Number(document.querySelector("#goal-target").value);
  const startDate = document.querySelector("#goal-start").value;
  const targetDate = document.querySelector("#goal-end").value;
  const errorElement = document.querySelector("#goal-error");

  if (!name) {
    errorElement.textContent = "Ingrese un nombre para la meta.";
    return;
  }
  if (!isValidPositiveAmount(targetAmount)) {
    errorElement.textContent = "El monto objetivo debe ser mayor que cero.";
    return;
  }
  if (!isValidDate(startDate) || !isValidDate(targetDate) || targetDate < startDate) {
    errorElement.textContent = "Ingrese fechas validas y una fecha objetivo posterior.";
    return;
  }

  const duplicate = state.goals.some((goal) =>
    goal.id !== id && goal.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    errorElement.textContent = "Ya existe una meta con ese nombre.";
    return;
  }

  if (id) {
    const index = state.goals.findIndex((goal) => goal.id === id);
    if (index !== -1) {
      state.goals[index] = {
        ...state.goals[index],
        name,
        description,
        targetAmount: roundMoney(targetAmount),
        startDate,
        targetDate
      };
    }
  } else {
    state.goals.push({
      id: createId("goal"),
      name,
      description,
      targetAmount: roundMoney(targetAmount),
      startDate,
      targetDate,
      state: "pending",
      createdAt: new Date().toISOString()
    });
  }

  state = writeState(state);
  closeGoalDialog();
  renderGoals();
  onStateChange?.(state);
}

function deleteGoal(id) {
  const goal = state.goals.find((item) => item.id === id);
  if (!goal) {
    return;
  }

  if (!window.confirm(`Eliminar la meta "${goal.name}" y sus aportes?`)) {
    return;
  }

  state.goals = state.goals.filter((item) => item.id !== id);
  state.goalContributions = state.goalContributions.filter(
    (contribution) => contribution.goalId !== id
  );
  state = writeState(state);
  renderGoals();
  onStateChange?.(state);
}

function openContributionDialog(goalId) {
  const goal = state.goals.find((item) => item.id === goalId);
  if (!goal) {
    return;
  }

  document.querySelector("#contribution-error").textContent = "";
  document.querySelector("#contribution-goal-id").value = goalId;
  document.querySelector("#contribution-title").textContent = `Aporte a ${goal.name}`;
  document.querySelector("#contribution-date").value = new Date().toISOString().slice(0, 10);
  document.querySelector("#contribution-amount").value = "";
  document.querySelector("#contribution-dialog").showModal();
  document.querySelector("#contribution-amount").focus();
}

function closeContributionDialog() {
  document.querySelector("#contribution-dialog").close();
}

function saveContribution(event) {
  event.preventDefault();
  const goalId = document.querySelector("#contribution-goal-id").value;
  const date = document.querySelector("#contribution-date").value;
  const amount = Number(document.querySelector("#contribution-amount").value);
  const errorElement = document.querySelector("#contribution-error");
  const goal = state.goals.find((item) => item.id === goalId);

  if (!goal) {
    errorElement.textContent = "La meta seleccionada ya no existe.";
    return;
  }
  if (!isValidDate(date)) {
    errorElement.textContent = "Ingrese una fecha valida.";
    return;
  }
  if (!isValidPositiveAmount(amount)) {
    errorElement.textContent = "El aporte debe ser mayor que cero.";
    return;
  }

  const progress = calculateGoalProgress(goal, state.goalContributions);
  if (progress.remaining <= 0) {
    errorElement.textContent = "La meta ya fue alcanzada.";
    return;
  }
  if (roundMoney(amount) > progress.remaining) {
    errorElement.textContent =
      `El aporte no puede superar ${formatMoney(progress.remaining)}.`;
    return;
  }

  state.goalContributions.push({
    id: createId("contribution"),
    goalId,
    date,
    amount: roundMoney(amount),
    createdAt: new Date().toISOString()
  });

  state = writeState(state);
  closeContributionDialog();
  renderGoals();
  onStateChange?.(state);
}

export function initMetas(initialState, stateChangeCallback) {
  state = initialState;
  onStateChange = stateChangeCallback;
  renderGoals();

  document.querySelector("#new-goal-button").addEventListener("click", () => openGoalDialog());
  document.querySelector("#close-goal-dialog").addEventListener("click", closeGoalDialog);
  document.querySelector("#cancel-goal").addEventListener("click", closeGoalDialog);
  document.querySelector("#goal-form").addEventListener("submit", saveGoal);

  document.querySelector("#close-contribution-dialog").addEventListener("click", closeContributionDialog);
  document.querySelector("#cancel-contribution").addEventListener("click", closeContributionDialog);
  document.querySelector("#contribution-form").addEventListener("submit", saveContribution);

  document.querySelector("#goal-list").addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-goal]");
    const deleteButton = event.target.closest("[data-delete-goal]");
    const contributeButton = event.target.closest("[data-contribute-goal]");

    if (editButton) {
      const goal = state.goals.find((item) => item.id === editButton.dataset.editGoal);
      if (goal) {
        openGoalDialog(goal);
      }
    }
    if (deleteButton) {
      deleteGoal(deleteButton.dataset.deleteGoal);
    }
    if (contributeButton) {
      openContributionDialog(contributeButton.dataset.contributeGoal);
    }
  });

  document.querySelector("#goal-dialog").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) {
      closeGoalDialog();
    }
  });

  document.querySelector("#contribution-dialog").addEventListener("click", (event) => {
    if (event.target === event.currentTarget) {
      closeContributionDialog();
    }
  });
}

export function syncMetasState(updatedState) {
  state = updatedState;
  renderGoals();
}
