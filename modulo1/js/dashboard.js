import { getAppData } from "./storage.js";

let balanceChart = null;
let categoryChart = null;

function formatAmount(amount) {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

function getTotals(movements) {
  const income = movements
    .filter((movement) => movement.type === "income")
    .reduce((total, movement) => total + Number(movement.amount), 0);
  const expense = movements
    .filter((movement) => movement.type === "expense")
    .reduce((total, movement) => total + Number(movement.amount), 0);
  return { income, expense, balance: income - expense };
}

function updateSummary(movements) {
  const totals = getTotals(movements);
  document.querySelector("#income-total").textContent = `$ ${formatAmount(totals.income)}`;
  document.querySelector("#expense-total").textContent = `$ ${formatAmount(totals.expense)}`;
  document.querySelector("#balance-total").textContent = `$ ${formatAmount(totals.balance)}`;

  const expenses = movements.filter((movement) => movement.type === "expense");
  const largestExpense = expenses.reduce(
    (largest, movement) => Math.max(largest, Number(movement.amount)),
    0
  );
  const savingsRate = totals.income > 0
    ? Math.max(0, (totals.balance / totals.income) * 100)
    : 0;

  document.querySelector("#movement-count").textContent = String(movements.length);
  document.querySelector("#savings-rate").textContent = `${formatAmount(savingsRate)}%`;
  document.querySelector("#largest-expense").textContent =
    `$ ${formatAmount(largestExpense)}`;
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

function updateCharts(movements) {
  if (!globalThis.Chart) {
    return;
  }

  const totals = getTotals(movements);
  const colors = getChartColors();
  const categoryTotals = {};

  movements
    .filter((movement) => movement.type === "expense")
    .forEach((movement) => {
      categoryTotals[movement.category] =
        (categoryTotals[movement.category] ?? 0) + Number(movement.amount);
    });

  const balanceContext = document.querySelector("#balance-chart");
  const categoryContext = document.querySelector("#category-chart");

  if (balanceChart) {
    balanceChart.destroy();
  }
  if (categoryChart) {
    categoryChart.destroy();
  }

  balanceChart = new Chart(balanceContext, {
    type: "doughnut",
    data: {
      labels: ["Ingresos", "Gastos"],
      datasets: [{
        data: [totals.income, totals.expense],
        backgroundColor: [colors.primary, colors.danger],
        borderColor: colors.border,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: colors.text } }
      }
    }
  });

  const categories = Object.keys(categoryTotals);
  const categoryValues = Object.values(categoryTotals);
  const palette = [colors.primary, "#d4a24c", colors.danger, "#6b78b5", "#62a7a1"];

  categoryChart = new Chart(categoryContext, {
    type: "bar",
    data: {
      labels: categories,
      datasets: [{
        label: "Gastos",
        data: categoryValues,
        backgroundColor: categories.map((_, index) => palette[index % palette.length])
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
      plugins: {
        legend: { display: false }
      }
    }
  });
}

export function initializeDashboard() {
  const data = getAppData();
  updateDashboard(data);
  window.addEventListener("storage", () => updateDashboard(getAppData()));
}

export function updateDashboard(data = getAppData()) {
  updateSummary(data.movements);
  updateCharts(data.movements);
}
