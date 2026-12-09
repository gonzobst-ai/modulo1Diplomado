import { getStorageValue, setStorageValue } from "./utils.js";
import { getAppData, saveAppData, exportAppData, importAppData } from "./storage.js";

const THEME_KEY = "gastoestudiantil-theme";

export function initializeTheme(select) {
  const savedTheme = getStorageValue(THEME_KEY, "default");
  const supportedThemes = ["default", "sunset", "night"];
  const theme = supportedThemes.includes(savedTheme) ? savedTheme : "default";

  document.body.dataset.theme = theme;
  select.value = theme;

  select.addEventListener("change", () => {
    const nextTheme = select.value;
    document.body.dataset.theme = nextTheme;
    setStorageValue(THEME_KEY, nextTheme);

    const data = getAppData();
    data.preferences.theme = nextTheme;
    saveAppData(data);
  });
}

export function initializeSettings(onImported) {
  const topSelect = document.querySelector("#theme-select");
  const settingsSelect = document.querySelector("#settings-theme-select");
  const exportButton = document.querySelector("#export-data");
  const importInput = document.querySelector("#import-data");
  const status = document.querySelector("#backup-status");

  if (settingsSelect) {
    settingsSelect.value = topSelect.value;
    topSelect.addEventListener("change", () => {
      settingsSelect.value = topSelect.value;
    });
    settingsSelect.addEventListener("change", () => {
      topSelect.value = settingsSelect.value;
      topSelect.dispatchEvent(new Event("change"));
      status.textContent = "Tema actualizado.";
      status.className = "backup-status success";
    });
  }

  exportButton.addEventListener("click", () => {
    exportAppData();
    status.textContent = "Respaldo exportado correctamente.";
    status.className = "backup-status success";
  });

  importInput.addEventListener("change", async () => {
    const file = importInput.files?.[0];
    if (!file) {
      return;
    }

    if (!globalThis.confirm("Importar este respaldo reemplazara los datos actuales. Desea continuar?")) {
      importInput.value = "";
      return;
    }

    const result = await importAppData(file);
    status.textContent = result.imported
      ? "Respaldo importado correctamente."
      : result.error;
    status.className = `backup-status ${result.imported ? "success" : "error"}`;
    importInput.value = "";

    if (result.imported) {
      const importedTheme = result.data.preferences?.theme;
      if (["default", "sunset", "night"].includes(importedTheme)) {
        topSelect.value = importedTheme;
        topSelect.dispatchEvent(new Event("change"));
        if (settingsSelect) {
          settingsSelect.value = importedTheme;
        }
      }
      onImported?.(result.data);
    }
  });
}
