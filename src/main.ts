import "./style.css";
import { applyTexts, currentLang, onLangChange, setLang, t } from "./i18n";
import { byId } from "./dom";
import { setupHero } from "./chapters/hero";
import { setupPerspective } from "./chapters/perspective";
import { setupNoise } from "./chapters/noise";
import { setupAttack } from "./chapters/attack";
import { setupClock } from "./chapters/clock";

const langButton = byId<HTMLButtonElement>("lang");
const refreshLangButton = (): void => {
  langButton.textContent = t("lang.switch");
  langButton.setAttribute("aria-label", t("lang.label"));
};
langButton.addEventListener("click", () => {
  setLang(currentLang() === "fr" ? "en" : "fr");
});
onLangChange(refreshLangButton);

applyTexts();
refreshLangButton();
setupHero();
setupPerspective();
setupNoise();
setupAttack();
setupClock();
