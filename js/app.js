import { loadInitialState } from "./storage.js";
import { calculateTotals, filterMovementsByPeriod } from "./finance.js";
import { initMovements, syncMovimientosState } from "./movimientos.js";
import { initPresupuestos, syncPresupuestosState } from "./presupuestos.js";
import { initEstadisticas, syncEstadisticasState } from "./estadisticas.js";
import { initMetas, syncMetasState } from "./metas.js";
import { initConfiguracion, syncConfiguracionState } from "./configuracion.js";

const viewTitles = {
  dashboard: "Dashboard",
  movimientos: "Movimientos",
  presupuestos: "Presupuestos",
  estadisticas: "Estadisticas",
  metas: "Metas de ahorro",
  configuracion: "Configuracion"
};

let appState = null;
let incomeExpenseChart = null;
let categoryChart = null;

function formatCurrency(amount) {
  const currency = appState?.settings?.currency || "USD";
  const locale = appState?.settings?.locale || "es";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency
  }).format(amount);
}

function showStatus(message) {
  const status = document.querySelector("#app-status");
  status.textContent = message;
  status.classList.add("visible");

  window.clearTimeout(showStatus.timeoutId);
  showStatus.timeoutId = window.setTimeout(() => {
    status.classList.remove("visible");
  }, 3000);
}

function getMovementsForSelectedPeriod() {
  const period = document.querySelector("#dashboard-period")?.value || "all";
  return filterMovementsByPeriod(appState?.movements || [], period);
}

function updateDashboard() {
  const movements = getMovementsForSelectedPeriod();
  const totals = calculateTotals(appState?.movements || []);
  const periodTotals = calculateTotals(movements);
  document.querySelector("#balance-total").textContent = formatCurrency(totals.balance);
  document.querySelector("#income-total").textContent = formatCurrency(periodTotals.income);
  document.querySelector("#expense-total").textContent = formatCurrency(periodTotals.expense);

  const budgets = appState?.budgets || [];
  const goals = appState?.goals || [];
  document.querySelector("#active-budgets").textContent = String(budgets.length);
  document.querySelector("#active-goals").textContent = String(goals.length);
  document.querySelector("#budget-status").textContent =
    budgets.length === 0 ? "Sin presupuestos registrados" :
    `${budgets.length} presupuesto${budgets.length === 1 ? "" : "s"} configurado${budgets.length === 1 ? "" : "s"}`;
  document.querySelector("#goal-status").textContent =
    goals.length === 0 ? "Sin metas registradas" :
    `${goals.length} meta${goals.length === 1 ? "" : "s"} configurada${goals.length === 1 ? "" : "s"}`;

  if (typeof window.Chart === "undefined") {
    showStatus("Los graficos no estan disponibles porque Chart.js no pudo cargarse.");
    return;
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: "bottom"
      }
    }
  };

  if (incomeExpenseChart) {
    incomeExpenseChart.destroy();
  }

  incomeExpenseChart = new window.Chart(
    document.querySelector("#income-expense-chart"),
    {
      type: "bar",
      data: {
        labels: ["Ingresos", "Gastos"],
        datasets: [{
          label: "Monto",
          data: [periodTotals.income, periodTotals.expense],
          backgroundColor: ["#23836b", "#b84a48"]
        }]
      },
      options: chartOptions
    }
  );

  if (categoryChart) {
    categoryChart.destroy();
  }

  const categoryTotals = new Map();
  movements
    .filter((movement) => movement.type === "gasto")
    .forEach((movement) => {
      const categoryName = appState.categories.find(
        (category) => category.id === movement.categoryId
      )?.name || "Sin categoria";
      categoryTotals.set(
        categoryName,
        (categoryTotals.get(categoryName) || 0) + Number(movement.amount)
      );
    });

  const categoryLabels = [...categoryTotals.keys()];
  const categoryValues = [...categoryTotals.values()];
  const categoryColors = ["#2e5f8a", "#23836b", "#b84a48", "#8a6db1", "#d19a2a", "#78909c"];

  categoryChart = new window.Chart(
    document.querySelector("#category-chart"),
    {
      type: "doughnut",
      data: {
        labels: categoryLabels.length ? categoryLabels : ["Sin gastos"],
        datasets: [{
          data: categoryValues.length ? categoryValues : [1],
          backgroundColor: categoryValues.length ? categoryColors : ["#dfe5ea"]
        }]
      },
      options: chartOptions
    }
  );
}

function activateView(viewName) {
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active", view.id === `${viewName}-view`);
  });

  document.querySelectorAll(".nav-item").forEach((item) => {
    const active = item.dataset.view === viewName;
    item.classList.toggle("active", active);
    if (active) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  });

  document.querySelector("#view-title").textContent = viewTitles[viewName] || "GastoEstudiantil";
  document.querySelector("#main-content").focus();
  document.querySelector("#sidebar").classList.remove("open");
  document.querySelector("#menu-button").setAttribute("aria-expanded", "false");
  document.querySelector("#sidebar-overlay").classList.remove("visible");
}

function bindNavigation() {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", () => activateView(item.dataset.view));
  });

  document.querySelectorAll("[data-go-to]").forEach((button) => {
    button.addEventListener("click", () => activateView(button.dataset.goTo));
  });

  document.querySelector("#menu-button").addEventListener("click", () => {
    const sidebar = document.querySelector("#sidebar");
    const open = sidebar.classList.toggle("open");
    document.querySelector("#menu-button").setAttribute("aria-expanded", String(open));
    document.querySelector("#sidebar-overlay").classList.toggle("visible", open);
  });

  document.querySelector("#sidebar-overlay").addEventListener("click", () => {
    document.querySelector("#sidebar").classList.remove("open");
    document.querySelector("#sidebar-overlay").classList.remove("visible");
    document.querySelector("#menu-button").setAttribute("aria-expanded", "false");
  });

  document.querySelector("#dashboard-period").addEventListener("change", updateDashboard);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelector("#sidebar").classList.remove("open");
      document.querySelector("#sidebar-overlay").classList.remove("visible");
      document.querySelector("#menu-button").setAttribute("aria-expanded", "false");
    }
  });
}

async function initialize() {
  bindNavigation();

  try {
    appState = await loadInitialState();
    initMovements(appState, (updatedState) => {
      appState = updatedState;
      syncPresupuestosState(updatedState);
      syncEstadisticasState(updatedState);
      syncMetasState(updatedState);
      syncConfiguracionState(updatedState);
      updateDashboard();
    });
    initPresupuestos(appState, (updatedState) => {
      appState = updatedState;
      syncMovimientosState(updatedState);
      syncEstadisticasState(updatedState);
      syncMetasState(updatedState);
      syncConfiguracionState(updatedState);
      updateDashboard();
    });
    initEstadisticas(appState);
    initMetas(appState, (updatedState) => {
      appState = updatedState;
      syncMovimientosState(updatedState);
      syncPresupuestosState(updatedState);
      syncEstadisticasState(updatedState);
      syncConfiguracionState(updatedState);
      updateDashboard();
    });
    initConfiguracion(appState, (updatedState) => {
      appState = updatedState;
      syncMovimientosState(updatedState);
      syncPresupuestosState(updatedState);
      syncEstadisticasState(updatedState);
      syncMetasState(updatedState);
      updateDashboard();
    });
    updateDashboard();
  } catch (error) {
    console.error(error);
    showStatus("No fue posible inicializar los datos locales.");
  }
}

initialize();
