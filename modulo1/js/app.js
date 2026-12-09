import { initializeTheme, initializeSettings } from "./settings.js";
import { initializeStorage } from "./storage.js";
import { initializeMovements, renderMovements } from "./movements.js";
import { initializeDashboard, updateDashboard } from "./dashboard.js";
import { initializeBudgets, renderBudgets } from "./budgets.js";
import { initializeStatistics, renderStatistics } from "./statistics.js";
import { initializeSavings, renderSavings } from "./savings.js";

const themeSelect = document.querySelector("#theme-select");
const menuButton = document.querySelector(".menu-button");
const sidebar = document.querySelector(".sidebar");
const navItems = document.querySelectorAll(".nav-item");

initializeTheme(themeSelect);
initializeSettings((data) => {
  updateDashboard(data);
  renderBudgets();
  renderStatistics();
  renderSavings();
});
initializeStorage().then(({ data, initialized, recovered, error }) => {
  if (error) {
    console.warn("La aplicacion inicio con almacenamiento seguro:", error);
  }

  if (initialized && data?.demoData) {
    document.body.dataset.demo = "true";
  }

  if (recovered) {
    console.info("Se recuperaron datos invalidos mediante el archivo inicial.");
  }

  if (data) {
    updateDashboard(data);
    renderBudgets();
    renderStatistics();
    renderSavings();
  }
});

initializeMovements((data) => {
  updateDashboard(data);
  renderBudgets();
  renderStatistics();
  renderSavings();
});
initializeBudgets(updateDashboard);
initializeDashboard();
initializeStatistics();
initializeSavings();

menuButton.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    navItems.forEach((navItem) => navItem.classList.remove("active"));
    item.classList.add("active");
    document.querySelector("#page-title").textContent =
      item.querySelector("span:last-child").textContent;
    sidebar.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});
