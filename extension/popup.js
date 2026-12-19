const api = globalThis.browser ?? globalThis.chrome; // Safari: promise-based browser.*
const $enabled = document.getElementById("enabled");
const $level = document.getElementById("level");
const $status = document.getElementById("status");

const load = () => Promise.resolve().then(() => api.storage.sync.get(MPF.DEFAULTS)).catch(() => api.storage.local.get(MPF.DEFAULTS)).then((s) => ({ ...MPF.DEFAULTS, ...s }));
const save = (v) => Promise.resolve().then(() => api.storage.sync.set(v)).catch(() => api.storage.local.set(v));

function render(s) {
  $enabled.checked = s.enabled;
  $level.toggleAttribute("data-off", !s.enabled);
  for (const b of $level.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.level === s.level));
}

async function showStatus() {
  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    const r = tab?.id != null && (await api.tabs.sendMessage(tab.id, "mpf:status"));
    if (!r) return void ($status.textContent = "Öffne eine Suche auf mobile.de.");
    if (!r.resultPage) return void ($status.textContent = "Keine Ergebnisseite.");
    $status.textContent = `${r.urlFilter ? "Filter aktiv" : "Filter nicht in der URL"} · ${r.shown} angezeigt` + (r.hidden ? ` · ${r.hidden} ausgeblendet` : "");
  } catch (e) {
    $status.textContent = "Öffne eine Suche auf mobile.de.";
  }
}

load().then(render);
api.storage.onChanged.addListener(() => load().then((s) => (render(s), setTimeout(showStatus, 1500))));
$enabled.addEventListener("change", () => save({ enabled: $enabled.checked }));
$level.addEventListener("click", (e) => {
  const level = e.target.closest("button")?.dataset.level;
  if (level) save({ level });
});
showStatus();
