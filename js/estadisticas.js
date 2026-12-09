import { roundMoney } from "./finance.js";

let state = null;
const charts = {};

function formatMonth(monthIndex) {
  return new Intl.DateTimeFormat("es", { month: "short" }).format(
    new Date(2024, monthIndex, 1)
  );
}

function getPeriodMovements() {
  const periodType = document.querySelector("#report-period-type").value;
  const periodValue = document.querySelector("#report-period-value").value;
  const dateFrom = document.querySelector("#report-date-from").value;
  const dateTo = document.querySelector("#report-date-to").value;
  const categoryId = document.querySelector("#report-category").value;

  return state.movements.filter((movement) => {
    let matchesPeriod = true;

    if (periodType === "month" && periodValue) {
      matchesPeriod = movement.date.startsWith(periodValue);
    } else if (periodType === "year" && periodValue) {
      matchesPeriod = movement.date.startsWith(periodValue);
    } else if (periodType === "custom") {
      matchesPeriod =
        (!dateFrom || movement.date >= dateFrom) &&
        (!dateTo || movement.date <= dateTo);
    }

    const matchesCategory =
      categoryId === "all" || movement.categoryId === categoryId;

    return matchesPeriod && matchesCategory;
  });
}

function destroyChart(name) {
  if (charts[name]) {
    charts[name].destroy();
  }
}

function createChart(name, canvasId, config) {
  if (typeof window.Chart === "undefined") {
    return;
  }

  destroyChart(name);
  charts[name] = new window.Chart(document.querySelector(canvasId), config);
}

function calculateCategoryExpenses(movements) {
  const totals = new Map();

  movements
    .filter((movement) => movement.type === "gasto")
    .forEach((movement) => {
      const categoryName =
        state.categories.find((category) => category.id === movement.categoryId)?.name ||
        "Sin categoria";
      totals.set(categoryName, roundMoney((totals.get(categoryName) || 0) + Number(movement.amount)));
    });

  return {
    labels: [...totals.keys()],
    values: [...totals.values()]
  };
}

function calculateMonthlyExpenses(movements) {
  const totals = Array(12).fill(0);

  movements
    .filter((movement) => movement.type === "gasto")
    .forEach((movement) => {
      const month = Number(movement.date.slice(5, 7)) - 1;
      if (month >= 0 && month < 12) {
        totals[month] = roundMoney(totals[month] + Number(movement.amount));
      }
    });

  return {
    labels: totals.map((_, index) => formatMonth(index)),
    values: totals
  };
}

function renderReports() {
  if (!state || typeof window.Chart === "undefined") {
    return;
  }

  const movements = getPeriodMovements();
  const income = movements
    .filter((movement) => movement.type === "ingreso")
    .reduce((total, movement) => total + Number(movement.amount), 0);
  const expense = movements
    .filter((movement) => movement.type === "gasto")
    .reduce((total, movement) => total + Number(movement.amount), 0);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { position: "bottom" }
    }
  };

  createChart("incomeExpense", "#report-income-expense-chart", {
    type: "bar",
    data: {
      labels: ["Ingresos", "Gastos"],
      datasets: [{
        label: "Monto",
        data: [roundMoney(income), roundMoney(expense)],
        backgroundColor: ["#23836b", "#b84a48"]
      }]
    },
    options: chartOptions
  });

  const categoryData = calculateCategoryExpenses(movements);
  createChart("category", "#report-category-chart", {
    type: "doughnut",
    data: {
      labels: categoryData.labels.length ? categoryData.labels : ["Sin gastos"],
      datasets: [{
        data: categoryData.values.length ? categoryData.values : [1],
        backgroundColor: ["#2e5f8a", "#23836b", "#b84a48", "#8a6db1", "#d19a2a", "#78909c"]
      }]
    },
    options: chartOptions
  });

  const monthlyData = calculateMonthlyExpenses(movements);
  createChart("monthly", "#report-monthly-chart", {
    type: "line",
    data: {
      labels: monthlyData.labels,
      datasets: [{
        label: "Gastos",
        data: monthlyData.values,
        borderColor: "#2e5f8a",
        backgroundColor: "rgba(46, 95, 138, 0.12)",
        fill: true,
        tension: 0.25
      }]
    },
    options: chartOptions
  });

  const budgetLabels = [];
  const budgetLimits = [];
  const budgetConsumed = [];

  state.budgets.forEach((budget) => {
    const consumed = movements
      .filter((movement) =>
        movement.type === "gasto" &&
        movement.categoryId === budget.categoryId &&
        movement.date >= budget.startDate &&
        movement.date <= budget.endDate
      )
      .reduce((total, movement) => total + Number(movement.amount), 0);

    const categoryName =
      state.categories.find((category) => category.id === budget.categoryId)?.name ||
      "Presupuesto";
    budgetLabels.push(categoryName);
    budgetLimits.push(roundMoney(budget.limit));
    budgetConsumed.push(roundMoney(consumed));
  });

  createChart("budget", "#report-budget-chart", {
    type: "bar",
    data: {
      labels: budgetLabels.length ? budgetLabels : ["Sin presupuestos"],
      datasets: [
        { label: "Limite", data: budgetLimits.length ? budgetLimits : [0], backgroundColor: "#78909c" },
        { label: "Consumido", data: budgetConsumed.length ? budgetConsumed : [0], backgroundColor: "#2e5f8a" }
      ]
    },
    options: {
      ...chartOptions,
      indexAxis: "y"
    }
  });
}

function populateCategoryFilter() {
  const categorySelect = document.querySelector("#report-category");
  categorySelect.innerHTML =
    '<option value="all">Todas</option>' +
    state.categories
      .map((category) => `<option value="${category.id}">${category.name}</option>`)
      .join("");
}

function updatePeriodControls() {
  const type = document.querySelector("#report-period-type").value;
  const periodLabel = document.querySelector("#report-period-label");
  const periodValue = document.querySelector("#report-period-value");
  const dateFrom = document.querySelector("#report-date-from");
  const dateTo = document.querySelector("#report-date-to");

  if (type === "month") {
    periodLabel.textContent = "Mes";
    periodValue.type = "month";
    periodValue.disabled = false;
    periodValue.value = periodValue.value || new Date().toISOString().slice(0, 7);
    dateFrom.disabled = true;
    dateTo.disabled = true;
  } else if (type === "year") {
    periodLabel.textContent = "Ano";
    periodValue.type = "number";
    periodValue.disabled = false;
    periodValue.min = "2000";
    periodValue.max = "2100";
    periodValue.value = periodValue.value || String(new Date().getFullYear());
    dateFrom.disabled = true;
    dateTo.disabled = true;
  } else {
    periodLabel.textContent = "Modo";
    periodValue.disabled = true;
    dateFrom.disabled = false;
    dateTo.disabled = false;
  }

  renderReports();
}

export function initEstadisticas(initialState) {
  state = initialState;
  populateCategoryFilter();
  updatePeriodControls();

  document.querySelector("#report-period-type").addEventListener("change", updatePeriodControls);
  document.querySelector("#report-period-value").addEventListener("change", renderReports);
  document.querySelector("#report-date-from").addEventListener("change", renderReports);
  document.querySelector("#report-date-to").addEventListener("change", renderReports);
  document.querySelector("#report-category").addEventListener("change", renderReports);
}

export function syncEstadisticasState(updatedState) {
  state = updatedState;
  populateCategoryFilter();
  renderReports();
}
