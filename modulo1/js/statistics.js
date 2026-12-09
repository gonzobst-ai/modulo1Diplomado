import { getAppData } from "./storage.js";

let categoryChart = null;
let comparisonChart = null;
let monthlyChart = null;

function formatAmount(amount) {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

function getFilteredMovements() {
  const data = getAppData();
  const from = document.querySelector("#statistics-from")?.value ?? "";
  const to = document.querySelector("#statistics-to")?.value ?? "";

  return data.movements.filter((movement) => {
    if (from && movement.date < from) {
      return false;
    }
    if (to && movement.date > to) {
      return false;
    }
    return true;
  });
}

function getChartColors() {
  const styles = getComputedStyle(document.body);
  return {
    primary: styles.getPropertyValue("--primary").trim() || "#197864",
    danger: styles.getPropertyValue("--danger").trim() || "#b75b50",
    text: styles.getPropertyValue("--text").trim() || "#18312a",
    border: styles.getPropertyValue("--border").trim() || "#dce8e2"
  };
}

function destroyChart(chart) {
  if (chart) {
    chart.destroy();
  }
}

export function renderStatistics() {
  if (!globalThis.Chart) {
    return;
  }

  const movements = getFilteredMovements();
  const colors = getChartColors();
  const income = movements
    .filter((movement) => movement.type === "income")
    .reduce((total, movement) => total + Number(movement.amount), 0);
  const expense = movements
    .filter((movement) => movement.type === "expense")
    .reduce((total, movement) => total + Number(movement.amount), 0);

  document.querySelector("#statistics-income").textContent = `$ ${formatAmount(income)}`;
  document.querySelector("#statistics-expense").textContent = `$ ${formatAmount(expense)}`;
  document.querySelector("#statistics-balance").textContent =
    `$ ${formatAmount(income - expense)}`;

  const categoryTotals = {};
  const monthlyTotals = {};

  movements.forEach((movement) => {
    const month = String(movement.date).slice(0, 7);
    if (!monthlyTotals[month]) {
      monthlyTotals[month] = { income: 0, expense: 0 };
    }

    if (movement.type === "income") {
      monthlyTotals[month].income += Number(movement.amount);
    } else {
      monthlyTotals[month].expense += Number(movement.amount);
      categoryTotals[movement.category] =
        (categoryTotals[movement.category] ?? 0) + Number(movement.amount);
    }
  });

  destroyChart(categoryChart);
  destroyChart(comparisonChart);
  destroyChart(monthlyChart);

  const palette = [colors.primary, "#d4a24c", colors.danger, "#6b78b5", "#62a7a1"];

  categoryChart = new Chart(document.querySelector("#statistics-category-chart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(categoryTotals),
      datasets: [{
        data: Object.values(categoryTotals),
        backgroundColor: Object.keys(categoryTotals).map((_, index) =>
          palette[index % palette.length]
        )
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: colors.text } } }
    }
  });

  comparisonChart = new Chart(document.querySelector("#statistics-comparison-chart"), {
    type: "bar",
    data: {
      labels: ["Ingresos", "Gastos"],
      datasets: [{
        data: [income, expense],
        backgroundColor: [colors.primary, colors.danger]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: colors.text } },
        y: {
          beginAtZero: true,
          ticks: { color: colors.text },
          grid: { color: colors.border }
        }
      },
      plugins: { legend: { display: false } }
    }
  });

  const months = Object.keys(monthlyTotals).sort();
  monthlyChart = new Chart(document.querySelector("#statistics-monthly-chart"), {
    type: "line",
    data: {
      labels: months,
      datasets: [
        {
          label: "Ingresos",
          data: months.map((month) => monthlyTotals[month].income),
          borderColor: colors.primary,
          backgroundColor: colors.primary,
          tension: 0.25
        },
        {
          label: "Gastos",
          data: months.map((month) => monthlyTotals[month].expense),
          borderColor: colors.danger,
          backgroundColor: colors.danger,
          tension: 0.25
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: colors.text } },
        y: {
          beginAtZero: true,
          ticks: { color: colors.text },
          grid: { color: colors.border }
        }
      },
      plugins: { legend: { labels: { color: colors.text } } }
    }
  });
}

export function initializeStatistics(callback) {
  const from = document.querySelector("#statistics-from");
  const to = document.querySelector("#statistics-to");
  const reset = document.querySelector("#statistics-reset");

  from.addEventListener("change", () => {
    renderStatistics();
    callback?.();
  });
  to.addEventListener("change", () => {
    renderStatistics();
    callback?.();
  });
  reset.addEventListener("click", () => {
    from.value = "";
    to.value = "";
    renderStatistics();
    callback?.();
  });

  renderStatistics();
}
