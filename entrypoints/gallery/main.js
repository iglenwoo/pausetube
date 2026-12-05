// Colors the parts that the content script colors from JavaScript: the
// snooze stat on the gate and the toolbar badge ramp.
import { PauseTubeConfig as CONFIG } from "@/utils/config";

document.querySelectorAll("[data-snoozes]").forEach((el) => {
  el.style.background = CONFIG.snoozeBadgeColors(Number(el.dataset.snoozes)).background;
});

const ramp = document.getElementById("ramp");
for (let count = 1; count <= 10; count++) {
  const { background, text } = CONFIG.snoozeBadgeColors(count);
  const swatch = document.createElement("span");
  swatch.className = "ramp-swatch";
  swatch.style.background = background;
  swatch.style.color = text;
  swatch.textContent = count;
  ramp.appendChild(swatch);
}

// Links in the gallery go nowhere.
document.addEventListener("click", (e) => {
  if (e.target.closest('a[href="#"]')) e.preventDefault();
});
