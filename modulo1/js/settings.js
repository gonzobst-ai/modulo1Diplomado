import { getStorageValue, setStorageValue } from "./utils.js";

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
  });
}
