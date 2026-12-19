const $enabled = document.getElementById("enabled");
const $level = document.getElementById("level");
const $status = document.getElementById("status");

function render(s) {
  $enabled.checked = s.enabled;
  $level.toggleAttribute("data-off", !s.enabled);
  for (const b of $level.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.level === s.level));
}

async function showStatus() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  chrome.tabs.sendMessage(tab.id, "mpf:status", (r) => {
    if (chrome.runtime.lastError || !r) return void ($status.textContent = "Öffne eine Suche auf mobile.de.");
    if (!r.resultPage) return void ($status.textContent = "Keine Ergebnisseite.");
    const filter = r.urlFilter ? "Filter aktiv" : "Filter nicht in der URL";
    $status.textContent = `${filter} · ${r.shown} angezeigt` + (r.hidden ? ` · ${r.hidden} ausgeblendet` : "");
  });
}

chrome.storage.sync.get(MPF.DEFAULTS, render);
chrome.storage.onChanged.addListener(() => chrome.storage.sync.get(MPF.DEFAULTS, (s) => (render(s), setTimeout(showStatus, 1500))));
$enabled.addEventListener("change", () => chrome.storage.sync.set({ enabled: $enabled.checked }));
$level.addEventListener("click", (e) => {
  const level = e.target.closest("button")?.dataset.level;
  if (level) chrome.storage.sync.set({ level });
});
showStatus();
